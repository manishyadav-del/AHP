import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt, { JwtPayload } from 'jsonwebtoken';

interface DecodedUser extends JwtPayload {
  id: number;
  email: string;
}

export async function GET() {
  const cookieStore = cookies();
  const token = (await cookieStore).get('admin_auth_token');

  if (!token) {
    return NextResponse.json({ isAuthenticated: false, user: null });
  }

  const secret = process.env.JWT_SECRET_KEY;

  if (!secret) {
    console.error('JWT_SECRET_KEY is not defined');
    return NextResponse.json({ isAuthenticated: false, user: null });
  }

  try {
    const decoded = jwt.verify(token.value, secret) as DecodedUser;

    const user = {
      id: decoded.id,
      email: decoded.email,
    };

    return NextResponse.json({ isAuthenticated: true, user });
  } catch (error) {
    console.error('JWT verification failed:', error);
    return NextResponse.json({ isAuthenticated: false, user: null });
  }
}
