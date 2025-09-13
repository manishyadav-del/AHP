import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow open access to login page
  if (pathname === '/dashboard/login') {
    return NextResponse.next();
  }

  const authToken = request.cookies.get('admin_auth_token')?.value;

  // If no token, redirect to login
  if (!authToken) {
    console.log('No token found, redirecting to login.');
    const loginUrl = new URL('/dashboard/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET_KEY || '');
    await jwtVerify(authToken, secret);

    // Valid token, proceed
    return NextResponse.next();
  } catch (error) {
    console.error('JWT verification failed:', (error as Error).message);

    // Invalid token, redirect and clear cookie
    const loginUrl = new URL('/dashboard/login', request.url);
    const response = NextResponse.redirect(loginUrl);

    response.cookies.set('admin_auth_token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: new Date(0),
    });

    return response;
  }
}

// Protect everything under /dashboard, except /dashboard/login
export const config = {
  matcher: ['/dashboard/:path*'],
};
