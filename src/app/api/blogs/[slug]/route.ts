import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  try {
    console.log(`Fetching blog with slug: ${slug}`);

    const [rows] = await pool.query(
      `
      SELECT
        b.*,
        c.category_name
      FROM blogs b
      LEFT JOIN blog_category c
        ON b.blog_category_id = c.category_id
      WHERE b.blog_slug = ?
      `,
      [slug]
    );

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: 'Blog not found' }, { status: 404 });
    }

    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error('Error fetching blog:', error);
    return NextResponse.json(
      { error: 'Failed to fetch blog'},
      { status: 500 }
    );
  }
}
