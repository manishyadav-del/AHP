import { NextResponse } from 'next/server';
import db from '@/lib/db';

interface Count {
  total_blogs: number;
  total_magazines: number;
}

// Define the exact shape of the object returned by the database
interface CountQueryResult {
  total_blogs?: number;
  total_magazines?: number;
}

export async function GET(): Promise<NextResponse> {
  try {
    const [blogRows] = await db.query(
      `SELECT COUNT(*) AS total_blogs FROM blogs WHERE status = '1'`
    );

    const [magazineRows] = await db.query(
      `SELECT COUNT(*) AS total_magazines FROM magazines WHERE status = '1'`
    );

    // Explicitly cast the first element to the expected type
    const totalBlogsCount = (blogRows as CountQueryResult[])[0]?.total_blogs || 0;
    const totalMagazinesCount = (magazineRows as CountQueryResult[])[0]?.total_magazines || 0;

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