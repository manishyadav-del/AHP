import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { blogs } = body;

    if (!Array.isArray(blogs)) {
      return NextResponse.json({ error: 'Invalid blogs array' }, { status: 400 });
    }

    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'cmr4ov7l60002uqkwt9s29udq';
    console.log(`[Database Sync] Synchronizing ${blogs.length} blogs from CMS using Prisma...`);

    const cmsSlugs: string[] = [];

    for (const blog of blogs) {
      const slug = blog.slug;
      if (!slug) continue;
      cmsSlugs.push(slug);

      const categoryName = blog.category || 'General';
      const categorySlug = categoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

      // 1. Find or create category in DB
      let category = await prisma.category.findFirst({
        where: { siteId, name: categoryName }
      });

      if (!category) {
        category = await prisma.category.create({
          data: {
            siteId,
            name: categoryName,
            slug: categorySlug
          }
        });
      }

      // 2. Handle featured image media if URL is provided
      let featuredImageId: string | undefined;
      if (blog.featuredImage) {
        let media = await prisma.media.findFirst({
          where: { siteId, url: blog.featuredImage }
        });
        if (!media) {
          media = await prisma.media.create({
            data: {
              siteId,
              fileName: `${slug}-feature-image`,
              publicId: `${slug}-feature-image`,
              url: blog.featuredImage,
              secureUrl: blog.featuredImage,
              isImage: true,
            }
          });
        }
        featuredImageId = media.id;
      }

      // 3. Check if blog already exists locally
      const existing = await prisma.post.findUnique({
        where: {
          siteId_slug: { siteId, slug }
        }
      });

      const publishedAtDate = blog.publishedAt || blog.createdAt || new Date();

      if (existing) {
        // Update existing post
        await prisma.post.update({
          where: { id: existing.id },
          data: {
            title: blog.title,
            excerpt: blog.excerpt || '',
            contentJson: blog.content || '',
            publishedAt: new Date(publishedAtDate),
            featuredImageId,
            status: 'PUBLISHED',
            deletedAt: null,
            categories: {
              set: [{ id: category.id }]
            }
          }
        });
      } else {
        // Insert new post
        await prisma.post.create({
          data: {
            siteId,
            slug,
            title: blog.title,
            excerpt: blog.excerpt || '',
            contentJson: blog.content || '',
            publishedAt: new Date(publishedAtDate),
            featuredImageId,
            status: 'PUBLISHED',
            categories: {
              connect: [{ id: category.id }]
            }
          }
        });
      }
    }

    // 4. Mark local posts as DRAFT if they are not in the CMS sync list
    if (cmsSlugs.length > 0) {
      await prisma.post.updateMany({
        where: {
          siteId,
          status: 'PUBLISHED',
          slug: { notIn: cmsSlugs }
        },
        data: {
          status: 'DRAFT'
        }
      });
    } else {
      await prisma.post.updateMany({
        where: {
          siteId,
          status: 'PUBLISHED'
        },
        data: {
          status: 'DRAFT'
        }
      });
    }

    console.log('[Database Sync] Completed successfully.');
    return NextResponse.json({ success: true, message: 'Database sync completed successfully.' });
  } catch (error: any) {
    console.error('[Database Sync] Error:', error);
    return NextResponse.json({ error: error.message || 'Database sync failed.' }, { status: 500 });
  }
}
