// Path: app/api/auth/route.ts
import { NextResponse } from 'next/server';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { cookies } from 'next/headers';

interface DecodedUser extends JwtPayload {
  userId: string;
  name: string;
  role: string;
}

export async function GET(): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token');

  if (!token) {
    return NextResponse.json({ isAuthenticated: false, user: null });
  }

  if (!process.env.JWT_SECRET_KEY) {
    console.error('JWT_SECRET_KEY is not set in environment variables');
    return NextResponse.json({ isAuthenticated: false, user: null });
  }

  try {
    const decoded = jwt.verify(
      token.value,
      process.env.JWT_SECRET_KEY
    ) as DecodedUser;

    const user = {
      id: decoded.userId,
      name: decoded.name,
      role: decoded.role,
    };

    return NextResponse.json({ isAuthenticated: true, user });
  } catch (error) {
    console.error('JWT verification error:', error);
    return NextResponse.json({ isAuthenticated: false, user: null });
  }
}
export interface Magazine {
  magazine_id: number;
  magazine_title: string;
  magazine_description: string;
  magazine_pdf_url: string;
  magazine_cover_image: string;
  created_at: string;
  MagCloudLink: string;
}
