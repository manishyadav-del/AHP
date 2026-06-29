import { NextResponse } from 'next/server';
import db from '@/lib/db';
import bcrypt from 'bcryptjs';

const SYNC_SECRET = process.env.GLOBAL_BACKEND_SYNC_SECRET || 'your-super-secret-key';

function verifySecret(request: Request) {
  const secret = request.headers.get('x-sync-secret');
  return secret === SYNC_SECRET;
}

export async function GET(request: Request) {
  if (!verifySecret(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const [rows] = await db.query('SELECT id, name, email, image, number, bio, created_at FROM admin');
    return NextResponse.json({ users: rows });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!verifySecret(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { name, email, password } = await request.json();
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO admin (name, email, password, number, bio, image) VALUES (?, ?, ?, null, null, null)',
      [name, email, hashedPassword]
    );
    return NextResponse.json({ success: true, insertId: (result as any).insertId });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!verifySecret(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { id, name, email, password } = await request.json();
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await db.query(
        'UPDATE admin SET name = ?, email = ?, password = ? WHERE id = ?',
        [name, email, hashedPassword, id]
      );
    } else {
      await db.query(
        'UPDATE admin SET name = ?, email = ? WHERE id = ?',
        [name, email, id]
      );
    }
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!verifySecret(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    await db.query('DELETE FROM admin WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
