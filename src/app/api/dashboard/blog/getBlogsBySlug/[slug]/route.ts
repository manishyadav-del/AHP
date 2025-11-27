import { RowDataPacket } from 'mysql2';
import db from '../../../../../../lib/db';
import { NextResponse } from 'next/server';

interface Blog {
  blog_id: number;
  blog_title: string;
  blog_slug: string;
  blog_tag: string;
  blog_category_id: number;
  blog_description: string;
  blog_content: string;
  blog_feature_image: string;
  blog_date: string;       // DATE column
  blog_date_time: string;  // DATETIME column
  blog_timestamp: string;  // DATETIME or TIMESTAMP column
  status: number;
  blog_author?: string;    // Optional if used
}

async function getBlogBySlug(slug: string): Promise<Blog | null> {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT * FROM blogs WHERE blog_slug = ? AND status = 1 LIMIT 1`,
      [slug]
    );

    if (rows.length === 0) return null;
    return rows[0] as Blog;
  } catch (err) {
    console.error('Database error:', err);
    throw err;
  }
}

interface Params {
  slug?: string;
}

export async function GET(
  request: Request,
  { params }: { params: Params }
) {
  try {
    const { slug } = params;

    if (!slug) {
      return NextResponse.json({ message: 'Missing slug parameter' }, { status: 400 });
    }

    const blog = await getBlogBySlug(slug);

    if (!blog) {
      return NextResponse.json({ message: 'Blog not found' }, { status: 404 });
    }

    return NextResponse.json(blog, { status: 200 });
  } catch (error) {
    console.error('GET /blog/:slug error:', error);
    return NextResponse.json(
      { message: 'Error fetching blog', error: error instanceof Error ? error.message : error },
      { status: 500 }
    );
  }
}
