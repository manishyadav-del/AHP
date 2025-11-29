// Path: app/api/logout/route.ts
import { NextResponse } from 'next/server';
import { destroyCookie } from 'nookies';

export async function POST(): Promise<NextResponse> {
  const res = NextResponse.json(
    { message: 'Logged out' },
    { status: 200 }
  );

  // Destroy the cookie
  destroyCookie({ res }, 'admin_auth_token', { path: '/dashboard/login' });

  return res;
}
