// app/api/blogs/route.ts
import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export const dynamic = 'force-dynamic';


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
    status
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
  } catch (error) {
    console.error('Error saving blogs_slug:', error);
    return NextResponse.json({ error: 'Failed to save blogs' }, { status: 500 });
  }
}


export async function GET(request: Request) {
  const {searchParams} = new URL(request.url);
  const title = searchParams.get('title');
  const category = searchParams.get('category');
  try {
    let query =`
      SELECT
        b.*,
        c.category_name
      FROM blogs b
      JOIN blog_category c ON b.blog_category_id = c.category_id
      WHERE b.status = '1'
    `;
    const params = [];

    if (title) {
      query += ` AND b.blog_title LIKE ?`;
      params.push(`%${title}%`);
    }
    if (category) {
      query += ` AND c.category_name = ?`;
      params.push(category);
    }
    const [rows] = await pool.query(query, params);
    return NextResponse.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('Error fetching blogs:', error);
    return NextResponse.json([], { status: 500 });
  }
}
