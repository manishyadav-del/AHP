// app/api/blogs/route.ts
import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(request: Request) {
  const {
    blog_slug,
    blog_title,
    blog_description,
    blog_tag,
    blog_category_id,
    blog_feature_image,
    blog_content,
    blog_author,
    blog_date,
    status,
    category_name
  } = await request.json();

  // Simple validation
  if (!blog_slug || !blog_title || !blog_content) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  try {
    // Insert blog into the database
    await pool.execute(
      `INSERT INTO blogs (
        blog_slug, blog_title, blog_description, blog_tag, blog_category_id, blog_feature_image, 
        blog_content, blog_author, blog_date, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        blog_slug,
        blog_title,
        blog_description,
        blog_tag,
        blog_category_id,
        blog_feature_image,
        blog_content,
        blog_author,
        blog_date,
        status
      ]
    );

    return NextResponse.json({ message: 'Blog saved successfully' });
  } catch (error: any) {
    console.error('Error saving blogs_slug:', error);
    return NextResponse.json({ error: 'Failed to save blogs', message: error.message }, { status: 500 });
  }
}


export async function GET() {
  try {
    const [rows] = await pool.query(`
      SELECT 
        b.*, 
        c.category_name 
      FROM blogs b
      JOIN blog_category c ON b.blog_category_id = c.category_id
      WHERE status = '1'
    `);

    return NextResponse.json(rows);
  } catch (error: any) {
    console.error('Error fetching blogs:', error);
    return NextResponse.json({ error: 'Failed to fetch blogs', message: error.message }, { status: 500 });
  }
}
