import db from '@/lib/db';
import { verifyToken } from '@/lib/jwt';
import { cookies } from 'next/headers';
import type { RowDataPacket, FieldPacket } from 'mysql2';

interface AdminRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  image: string | null;
  number: string | null;
  bio: string | null;
  created_at: string;
}

// ================= GET PROFILE =================
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_auth_token')?.value;

    if (!token) {
      return new Response(
        JSON.stringify({ error: 'Authentication token missing' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const payload = await verifyToken(token);
    if (!payload || !payload.id) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const [rows]: [AdminRow[], FieldPacket[]] = await db.query(
      `SELECT id, name, email, image, number, bio, created_at 
       FROM admin WHERE id = ?`,
      [payload.id]
    );

    if (!rows.length) {
      return new Response(
        JSON.stringify({ error: 'User not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Return user data (excluding password)
    return new Response(
      JSON.stringify(rows[0]),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('Error fetching user profile:', err);
    return new Response(
      JSON.stringify({ error: 'Internal Server Error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

// ================= UPDATE PROFILE =================
export async function PUT(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_auth_token')?.value;

    if (!token) {
      return new Response(
        JSON.stringify({ error: 'Authentication token missing' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const payload = await verifyToken(token);
    if (!payload || !payload.id) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const body = await request.json();
    const { fullName, email, phone, bio, image } = body;

    await db.query(
      `UPDATE admin 
       SET name = ?, email = ?, number = ?, bio = ?, image = ? 
       WHERE id = ?`,
      [fullName, email, phone, bio, image || null, payload.id]
    );

    return new Response(
      JSON.stringify({ message: 'Profile updated successfully' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('Error updating user profile:', err);
    return new Response(
      JSON.stringify({ error: 'Internal Server Error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
