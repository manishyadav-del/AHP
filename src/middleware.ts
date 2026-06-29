import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  console.log('[WEBSITE MIDDLEWARE] Path:', pathname);

  // Redirect /admin and all /admin/* sub-routes to backend panel
  if (pathname.toLowerCase() === '/admin' || pathname.toLowerCase().startsWith('/admin/')) {
    const rawBackendUrl = process.env.NEXT_PUBLIC_GLOBAL_BACKEND_URL || 'http://localhost:3000';
    const targetUrl = `${rawBackendUrl}${pathname}${request.nextUrl.search}`;
    console.log('[WEBSITE MIDDLEWARE] Redirecting /admin path to:', targetUrl);
    return NextResponse.redirect(new URL(targetUrl));
  }

  // 1. Process redirects from the backend (with strict timeout to prevent hangs)
  try {
    const rawBackendUrl = process.env.NEXT_PUBLIC_GLOBAL_BACKEND_URL || 'http://localhost:3000';
    // Resolve localhost to 127.0.0.1 to avoid Windows IPv6 resolution delay
    const backendUrl = rawBackendUrl.replace('localhost', '127.0.0.1');
    const apiKey = process.env.NEXT_PUBLIC_GLOBAL_BACKEND_API_KEY || 'gbl_api_key_main_2024_v2';
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1200); // 1.2 seconds strict timeout

    const res = await fetch(`${backendUrl}/api/redirects/public`, {
      headers: { 'x-api-key': apiKey },
      signal: controller.signal,
      next: { revalidate: 30 } // Cache results for 30 seconds
    });
    
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      const redirects = data.redirects || [];
      const matched = redirects.find((r: any) => {
        let from = r.fromPath.toLowerCase().trim();
        let current = pathname.toLowerCase().trim();
        
        // Normalize leading slashes
        if (!from.startsWith('/')) from = '/' + from;
        if (!current.startsWith('/')) current = '/' + current;
        
        // Normalize trailing slashes (except for exact '/')
        if (from.endsWith('/') && from !== '/') from = from.slice(0, -1);
        if (current.endsWith('/') && current !== '/') current = current.slice(0, -1);
        
        return from === current;
      });

      if (matched && matched.toPath) {
        const redirectUrl = new URL(matched.toPath, request.url);
        return NextResponse.redirect(redirectUrl, matched.type === '302' ? 302 : 301);
      }
    }
  } catch (err) {
    console.warn('[Redirects Middleware] Skipped check (timeout or backend offline):', (err as Error).message);
  }

  // 2. Admin dashboard auth check
  if (pathname.startsWith('/dashboard')) {
    if (pathname === '/dashboard/login') {
      return NextResponse.next();
    }

    const authToken = request.cookies.get('admin_auth_token')?.value;

    if (!authToken) {
      const loginUrl = new URL('/dashboard/login', request.url);
      return NextResponse.redirect(loginUrl);
    }

    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET_KEY || '');
      await jwtVerify(authToken, secret);
      return NextResponse.next();
    } catch (error) {
      console.error('JWT verification failed:', (error as Error).message);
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

  return NextResponse.next();
}

// Intercept all paths except static assets and files with extensions
export const config = {
  matcher: [
    '/((?!api|_next|favicon.ico|.*\\.(?:css|js|gif|svg|png|jpg|jpeg|webp|ico|woff|woff2|txt)$).*)',
  ],
};
