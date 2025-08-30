// Path: app/api/dashboard/blogs/delete/route.ts
import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { RowDataPacket } from 'mysql2/promise';

export async function PUT(req: Request) {
  try {
    const { blogId } = await req.json();

    const [result] = await db.query<RowDataPacket[]>(
      `UPDATE blogs SET status = 'deleted' WHERE blog_id = ?`,
      [blogId]
    );

    if ((result as any).affectedRows === 0) {
      return NextResponse.json({ message: 'Blog not found.' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Blog deleted successfully.' }, { status: 200 });
  } catch (error) {
    console.error('Database query error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
