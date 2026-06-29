import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { blogs } = body;

    if (!Array.isArray(blogs)) {
      return NextResponse.json({ error: 'Invalid blogs array' }, { status: 400 });
    }

    console.log(`[Database Sync] Synchronizing ${blogs.length} blogs from CMS...`);

    const cmsSlugs: string[] = [];

    for (const blog of blogs) {
      const slug = blog.slug;
      if (!slug) continue;
      cmsSlugs.push(slug);

      const categoryName = blog.category || 'General';

      // 1. Find or create category in blog_category
      let categoryId: number = 1; // default fallback
      const [catRows] = await pool.query(
        'SELECT category_id FROM blog_category WHERE category_name = ?',
        [categoryName]
      ) as [RowDataPacket[], unknown];

      if (catRows.length > 0) {
        categoryId = catRows[0].category_id;
      } else {
        const [insertCatResult] = await pool.execute(
          'INSERT INTO blog_category (category_name) VALUES (?)',
          [categoryName]
        ) as [ResultSetHeader, unknown];
        categoryId = insertCatResult.insertId;
      }

      // 2. Check if blog already exists locally
      const [blogRows] = await pool.query(
        'SELECT blog_id FROM blogs WHERE blog_slug = ?',
        [slug]
      ) as [RowDataPacket[], unknown];

      const blogDate = blog.publishedAt || blog.createdAt || new Date().toISOString();
      const dbDate = new Date(blogDate).toISOString().slice(0, 19).replace('T', ' ');

      if (blogRows.length > 0) {
        // Update existing blog
        await pool.execute(
          `UPDATE blogs SET 
            blog_title = ?, 
            blog_description = ?, 
            blog_feature_image = ?, 
            blog_content = ?, 
            blog_author = ?, 
            blog_date = ?, 
            blog_category_id = ?, 
            status = '1'
          WHERE blog_slug = ?`,
          [
            blog.title,
            blog.excerpt || '',
            blog.featuredImage || '',
            blog.content || '',
            blog.author || 'Admin',
            dbDate,
            categoryId,
            slug
          ]
        );
      } else {
        // Insert new blog
        await pool.execute(
          `INSERT INTO blogs (
            blog_slug, blog_title, blog_description, blog_tag, blog_category_id, 
            blog_feature_image, blog_content, blog_author, blog_date, status
          ) VALUES (?, ?, ?, '', ?, ?, ?, ?, ?, '1')`,
          [
            slug,
            blog.title,
            blog.excerpt || '',
            categoryId,
            blog.featuredImage || '',
            blog.content || '',
            blog.author || 'Admin',
            dbDate
          ]
        );
      }
    }

    // 3. Mark any local blogs deleted/inactive if they are NOT in the CMS blogs list
    if (cmsSlugs.length > 0) {
      const placeholders = cmsSlugs.map(() => '?').join(',');
      await pool.execute(
        `UPDATE blogs SET status = '0' WHERE status = '1' AND blog_slug NOT IN (${placeholders})`,
        cmsSlugs
      );
    } else {
      await pool.execute("UPDATE blogs SET status = '0' WHERE status = '1'");
    }

    console.log('[Database Sync] Completed successfully.');
    return NextResponse.json({ success: true, message: 'Database sync completed successfully.' });
  } catch (error: any) {
    console.error('[Database Sync] Error:', error);
    return NextResponse.json({ error: error.message || 'Database sync failed.' }, { status: 500 });
  }
}
