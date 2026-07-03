import { createConnector } from "@global/backend-sdk";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";

interface SyncBlog {
  slug: string;
  category?: string;
  publishedAt?: string;
  createdAt?: string;
  status?: string;
  title?: string;
  excerpt?: string;
  featuredImage?: string;
  content?: string;
  author?: string;
}

interface SyncBody {
  moduleKey?: string;
  data?: {
    blogs?: SyncBlog[];
  };
}

const connector = createConnector({
  secret: process.env.GLOBAL_BACKEND_SYNC_SECRET || "your-super-secret-key",
  onPull: async (type: string, queryParams: any) => {
    console.log(`[Sync Connector] onPull request for type: ${type}`, queryParams);
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'cmr4ov7l60002uqkwt9s29udq';
    try {
      if (type === 'blogs') {
        const posts = await prisma.post.findMany({
          where: { siteId, deletedAt: null },
          include: { categories: true, featuredImage: true, author: true }
        });
        return posts.map(post => {
          const primaryCategory = post.categories[0];
          return {
            blog_id: post.id,
            blog_slug: post.slug,
            blog_title: post.title,
            blog_description: post.excerpt || '',
            blog_tag: '',
            blog_category_id: primaryCategory?.id || '',
            category_name: primaryCategory?.name || 'Uncategorized',
            blog_feature_image: post.featuredImage?.secureUrl || post.featuredImage?.url || '',
            blog_content: post.contentJson || '',
            blog_author: post.author?.name || post.author?.email || 'Admin',
            blog_date: post.publishedAt || post.createdAt,
            status: post.status === 'PUBLISHED' ? '1' : '0',
          };
        });
      }
      if (type === 'forms' || type === 'contact') {
        const submissions = await prisma.contactFormSubmission.findMany({
          where: { siteId, deletedAt: null },
          orderBy: { createdAt: 'desc' }
        });
        return submissions.map(s => ({
          id: s.id,
          name: s.name,
          email: s.email,
          phone: s.phone,
          message: s.message,
          created_at: s.createdAt,
          status: s.status
        }));
      }
      if (type === 'subscribers') {
        const subs = await prisma.subscriber.findMany({
          where: { siteId },
          orderBy: { createdAt: 'desc' }
        });
        return subs.map(s => ({
          id: s.id,
          email: s.email,
          name: s.name,
          status: s.status,
          created_at: s.createdAt
        }));
      }
    } catch (error) {
      console.error(`[Sync Connector] Error in onPull for type ${type}:`, error);
      throw error;
    }
    return [];
  },
  onSync: async (body: SyncBody) => {
    console.log("[Sync Connector] Raw body received:", body);
    const { moduleKey, data } = body;

    // Handle content module synchronization (blogs, categories)
    if (moduleKey === 'content' && data?.blogs && Array.isArray(data.blogs)) {
      console.log(`[Sync Connector] Syncing ${data.blogs.length} blogs from CMS...`);
      const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'cmr4ov7l60002uqkwt9s29udq';

      for (const blog of data.blogs) {
        try {
          // 1. Resolve or create Category ID in the local database
          const categoryName = blog.category || 'General';
          const categorySlug = categoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

          let category = await prisma.category.findFirst({
            where: { siteId, name: categoryName }
          });

          if (!category) {
            category = await prisma.category.create({
              data: { siteId, name: categoryName, slug: categorySlug }
            });
          }

          // 2. Handle featured image
          let featuredImageId: string | undefined;
          if (blog.featuredImage) {
            let media = await prisma.media.findFirst({
              where: { siteId, url: blog.featuredImage }
            });
            if (!media) {
              media = await prisma.media.create({
                data: {
                  siteId,
                  fileName: `${blog.slug}-feature-image`,
                  publicId: `${blog.slug}-feature-image`,
                  url: blog.featuredImage,
                  secureUrl: blog.featuredImage,
                  isImage: true,
                }
              });
            }
            featuredImageId = media.id;
          }

          // 3. Upsert Post
          const existing = await prisma.post.findUnique({
            where: {
              siteId_slug: { siteId, slug: blog.slug }
            }
          });

          const publishedDate = blog.publishedAt || blog.createdAt || new Date();
          const isPublished = blog.status === 'published' || blog.status === '1';

          if (existing) {
            await prisma.post.update({
              where: { id: existing.id },
              data: {
                title: blog.title || 'Untitled Post',
                excerpt: blog.excerpt || '',
                contentJson: blog.content || '',
                publishedAt: new Date(publishedDate),
                status: isPublished ? 'PUBLISHED' : 'DRAFT',
                featuredImageId,
                categories: {
                  set: [{ id: category.id }]
                }
              }
            });
          } else {
            await prisma.post.create({
              data: {
                siteId,
                slug: blog.slug,
                title: blog.title || 'Untitled Post',
                excerpt: blog.excerpt || '',
                contentJson: blog.content || '',
                publishedAt: new Date(publishedDate),
                status: isPublished ? 'PUBLISHED' : 'DRAFT',
                featuredImageId,
                categories: {
                  connect: [{ id: category.id }]
                }
              }
            });
          }

          console.log(`[Sync Connector] Successfully synced blog: ${blog.title} (${blog.slug})`);
        } catch (error: any) {
          console.error(`[Sync Connector] Error syncing blog (${blog?.slug}):`, error);
        }
      }
    }
  },
  onPageUpdate: async (action: string, page: { slug?: string }) => {
    console.log(`[Sync Connector] Received page update [${action}]:`, page?.slug);
    if (page?.slug) {
      try {
        revalidatePath(page.slug);
        console.log(`[Sync Connector] Successfully invalidated Next.js cache for: ${page.slug}`);
      } catch (error) {
        console.error(`[Sync Connector] Error revalidating route path:`, error);
      }
    }
  },
  onRouteUpdate: async (action: string, route: unknown) => {
    console.log(`[Sync Connector] Route config synced [${action}]:`, route);
  }
});

export { 
  connector as GET, 
  connector as POST, 
  connector as PUT, 
  connector as DELETE 
};
