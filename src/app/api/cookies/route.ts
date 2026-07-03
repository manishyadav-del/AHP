import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const data = await request.json();

    if (!data.name || !data.value) {
      return NextResponse.json({ error: 'Name and value are required' }, { status: 400 });
    }

    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'cmr4ov7l60002uqkwt9s29udq';
    
    // Log the cookie consent inside Prisma
    try {
      await prisma.cookieConsentLog.create({
        data: {
          siteId,
          visitorId: data.domain || 'unknown',
          accepted: data.consent === true || data.value === 'accepted',
          analytics: true,
          marketing: true,
        }
      });
    } catch (logErr) {
      console.error('[CookieConsentLog Warning] Failed to log consent in database:', logErr);
    }

    // Build cookie string for Set-Cookie header
    const expiresDate = data.expires ? new Date(data.expires) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
    let cookieStr = `${data.name}=${data.value}; Path=/; SameSite=Lax; Expires=${expiresDate.toUTCString()};`;
    if (data.domain && !data.domain.includes('localhost') && !data.domain.includes('127.0.0.1')) {
      cookieStr += ` Domain=${data.domain};`;
    }

    const response = NextResponse.json({ success: true });
    response.headers.set('Set-Cookie', cookieStr);
    return response;
  } catch (error) {
    console.error('Consent error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}