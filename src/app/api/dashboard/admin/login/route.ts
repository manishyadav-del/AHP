import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import db from '../../../../../lib/db';
import bcrypt from 'bcryptjs';
import { signToken } from '@/lib/jwt';

interface Admin {
  id: number;
  email: string;
  password: string;
  // Add other fields as necessary
}

export async function POST(request: NextRequest) {
  try {
    const { email, password }: { email: string; password: string } = await request.json();

    // Query DB
    const [rows] = await db.query('SELECT * FROM `admin` WHERE `email` = ?', [email]);
    const admin = (rows as Admin[])[0];

    // Invalid credentials
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Create JWT
    const token = await signToken({ id: admin.id, email: admin.email, role: 'dashboard' });
    console.log('Generated token:', token);

    const response = NextResponse.json({
      message: 'Login successful',
      user: {
        id: admin.id,
        email: admin.email,
        route: '/dashboard',
      },
    }, { status: 200 });

    response.cookies.set('admin_auth_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 3,
      // secure: process.env.NODE_ENV === 'production', // uncomment later
    });

    console.log('Cookie set with token');
    return response;


  } catch (error) {
    console.error('Login Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
