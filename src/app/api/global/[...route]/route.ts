import { createConnector } from "@global/backend-sdk";
import { revalidatePath } from "next/cache";
import pool from "@/lib/db";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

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
    try {
      if (type === 'blogs') {
        const [rows] = await pool.query(`
          SELECT b.*, c.category_name 
          FROM blogs b 
          LEFT JOIN blog_category c ON b.blog_category_id = c.category_id
        `);
        return rows;
      }
      if (type === 'forms' || type === 'contact') {
        const [rows] = await pool.query("SELECT * FROM contact ORDER BY created_at DESC");
        return rows;
      }
      if (type === 'subscribers') {
        const [rows] = await pool.query("SELECT * FROM subscribers ORDER BY id DESC");
        return rows;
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
      for (const blog of data.blogs) {
        try {
          // 1. Resolve or create Category ID in the local database
          let categoryId = 1;
          const categoryName = blog.category || 'General';
          const categorySlug = categoryName
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-');
          
          const [catRows] = (await pool.query(
            "SELECT category_id FROM blog_category WHERE category_name = ? LIMIT 1",
            [categoryName]
          )) as [RowDataPacket[], unknown];

          if (catRows && catRows.length > 0) {
            categoryId = catRows[0].category_id;
          } else {
            const [insertResult] = (await pool.query(
              "INSERT INTO blog_category (category_name, category_slug) VALUES (?, ?)",
              [categoryName, categorySlug]
            )) as [ResultSetHeader, unknown];
            categoryId = insertResult.insertId;
          }

          // 2. Map fields and perform upsert (ON DUPLICATE KEY UPDATE)
          const blogDate = blog.publishedAt || blog.createdAt || new Date();
          const dbStatus = blog.status === 'published' ? '1' : '0';

          const upsertQuery = `
            INSERT INTO blogs (
              blog_slug, blog_title, blog_description, blog_tag, 
              blog_category_id, blog_feature_image, blog_content, 
              blog_author, blog_date, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
              blog_title = VALUES(blog_title),
              blog_description = VALUES(blog_description),
              blog_tag = VALUES(blog_tag),
              blog_category_id = VALUES(blog_category_id),
              blog_feature_image = VALUES(blog_feature_image),
              blog_content = VALUES(blog_content),
              blog_author = VALUES(blog_author),
              blog_date = VALUES(blog_date),
              status = VALUES(status)
          `;

          await pool.execute(upsertQuery, [
            blog.slug,
            blog.title || 'Untitled Post',
            blog.excerpt || blog.title || '',
            blog.category || '',
            categoryId,
            blog.featuredImage || '',
            blog.content || '',
            blog.author || 'Admin',
            new Date(blogDate).toISOString().slice(0, 19).replace('T', ' '),
            dbStatus
          ]);

          console.log(`[Sync Connector] Successfully synced blog: ${blog.title} (${blog.slug})`);
        } catch (error) {
          console.error(`[Sync Connector] Error syncing blog (${blog.slug}):`, error);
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
