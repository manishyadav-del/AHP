// Path: app/api/dashboard/blogs/recent/route.ts
import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { RowDataPacket } from 'mysql2/promise';

export async function GET() {
  try {
    const [blogs] = await db.query<RowDataPacket[]>(
      `SELECT blog_id, blog_title, blog_feature_image, blog_slug, formatted_blog_date, status
       FROM blogs
       WHERE status = 'active'
       ORDER BY created_at DESC`
    );

    const [[totalBlogs]] = await db.query<RowDataPacket[]>(`SELECT COUNT(*) as count FROM blogs WHERE status = 'active'`);
    const [[totalMagazines]] = await db.query<RowDataPacket[]>(`SELECT COUNT(*) as count FROM magazines`);

    return NextResponse.json({
      blogs,
      total_blogs: (totalBlogs as { count: number }).count,
      total_magazines: (totalMagazines as { count: number }).count,
    }, { status: 200 });
  } catch (error) {
    console.error('Database query error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
