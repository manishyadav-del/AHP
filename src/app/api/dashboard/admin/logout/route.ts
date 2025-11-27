// Path: app/api/logout/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { destroyCookie } from 'nookies';

export async function POST(req: NextRequest): Promise<NextResponse> {
  const res = NextResponse.json(
    { message: 'Logged out' },
    { status: 200 }
  );

  // Destroy the cookie
  destroyCookie({ res }, 'admin_auth_token', { path: '/dashboard/login' });

  return res;
}
