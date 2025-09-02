// Path: src/app/api/admin/login/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import db from '../../../../../lib/db';
import bcrypt from 'bcryptjs';
import { signToken } from '@/lib/jwt';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const { email, password }: { email: string; password: string } = await request.json();

    // Query DB
    const [rows] = await db.query<any[]>(
      'SELECT * FROM `admin` WHERE `email` = ?',
      [email]
    );

    const admin = rows[0];

    // Invalid credentials
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Create JWT
    const token = await signToken({ id: admin.id, email: admin.email });

    // Set cookie
    (await
          // Set cookie
          cookies()).set('auth_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 3, // 3 hours
      // secure: process.env.NODE_ENV === 'production',
    });

    return NextResponse.json({ message: 'Login successful' }, { status: 200 });
  } catch (error) {
    console.error('Login Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
