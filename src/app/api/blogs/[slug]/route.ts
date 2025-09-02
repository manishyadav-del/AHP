import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(
  request: Request,
  context: { params: { slug: string } }
) {
  const { slug } = await context.params;


  try {
    console.log(`Fetching blog with slug: ${slug}`);

    const [rows]: any = await pool.query(
      'SELECT * FROM blogs WHERE blog_slug = ?',
      [slug]
    );

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: 'Blog not found' }, { status: 404 });
    }

    return NextResponse.json(rows[0]);
  } catch (error: any) {
    console.error('Error fetching blog:', error);
    return NextResponse.json(
      { error: 'Failed to fetch blog', message: error.message },
      { status: 500 }
    );
  }
};
