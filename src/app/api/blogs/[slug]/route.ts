// Path: app/api/blogs/[slug]/route.ts

import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { RowDataPacket } from 'mysql2/promise';

interface Blog {
  blog_id: number;
  blog_title: string;
  blog_content: string;
  blog_description: string;
  blog_feature_image: string;
  blog_slug: string;
  formatted_blog_date: string;
  status: 'active' | 'deleted';
  category_name: string;
  comments_count: number;
}

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;

  if (!slug) {
    return NextResponse.json({ message: 'Slug is required' }, { status: 400 });
  }

  try {
    const [blogs] = await db.query<RowDataPacket[]>(
      `SELECT
        b.blog_id,
        b.blog_title,
        b.blog_content,
        b.blog_description,
        b.blog_feature_image,
        b.blog_slug,
        DATE_FORMAT(b.blog_date, '%M %e, %Y') AS formatted_blog_date,
        b.status,
        c.category_name,
        (SELECT COUNT(*) FROM comments WHERE blog_id = b.blog_id) as comments_count
      FROM blogs b
      JOIN blog_category c ON b.category_id = c.category_id
      WHERE b.blog_slug = ? AND b.status = 'active'`,
      [slug]
    );

    const blog = blogs[0] as Blog;

    if (!blog) {
      return NextResponse.json({ message: 'Blog post not found' }, { status: 404 });
    }

    return NextResponse.json(blog);
  } catch (error) {
    console.error('Database query error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
