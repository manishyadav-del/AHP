import db from '@/lib/db';
import { verifyToken } from '@/lib/jwt';
import { cookies } from 'next/headers';

// ================= GET PROFILE =================
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) {
      return new Response(JSON.stringify({ error: 'Authentication token missing' }), { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload || !payload.id) {
      return new Response(JSON.stringify({ error: 'Invalid or expired token' }), { status: 401 });
    }

    const [rows]: any = await db.query(
      `SELECT id, name, email, image, number, bio 
       FROM admin WHERE id = ?`,
      [payload.id]
    );

    if (!rows || rows.length === 0) {
      return new Response(JSON.stringify({ error: 'User not found' }), { status: 404 });
    }

    return new Response(JSON.stringify(rows[0]), { status: 200 });
  } catch (err) {
    console.error('Error fetching user profile:', err);
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
  }
}

// ================= UPDATE PROFILE =================
export async function PUT(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) {
      return new Response(JSON.stringify({ error: 'Authentication token missing' }), { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload || !payload.id) {
      return new Response(JSON.stringify({ error: 'Invalid or expired token' }), { status: 401 });
    }

    const body = await request.json();
    const { fullName, email, phone, bio, image } = body;

    await db.query(
      `UPDATE admin 
       SET name = ?, email = ?, number = ?, bio = ?, image = ? 
       WHERE id = ?`,
      [fullName, email, phone, bio, image || null, payload.id]
    );

    return new Response(JSON.stringify({ message: 'Profile updated successfully' }), { status: 200 });
  } catch (err) {
    console.error('Error updating user profile:', err);
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
  }
}
