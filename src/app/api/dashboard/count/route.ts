import { NextResponse } from 'next/server';
import db from '@/lib/db';

interface Count {
  total_blogs: number;
  total_magazines: number;
}

interface DbRow {
  total_blogs?: number;
  total_magazines?: number;
}

export async function GET(): Promise<NextResponse> {
  try {
    const [totalBlogs]: DbRow[] = await db.query(`
      SELECT COUNT(*) AS total_blogs
      FROM blogs
      WHERE status = '1'
    `);

    const [totalMagazines]: DbRow[] = await db.query(`
      SELECT COUNT(*) AS total_magazines
      FROM magazines
      WHERE status = '1'
    `);

    const totalBlogsCount = totalBlogs?.total_blogs || 0;
    const totalMagazinesCount = totalMagazines?.total_magazines || 0;

    const counts: Count = {
      total_blogs: totalBlogsCount,
      total_magazines: totalMagazinesCount,
    };

    return NextResponse.json(counts);
  } catch (error: any) {
    console.error('Error fetching counts:', error);
    return NextResponse.json(
      {
        message: 'Failed to fetch counts',
        error: error.message,
      },
      { status: 500 }
    );
  }
}