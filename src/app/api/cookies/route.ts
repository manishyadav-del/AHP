import pool from "@/lib/db";
import { NextResponse } from "next/server";
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const consent = body.consent === true ? 'accept' : 'reject';
    const visitorId = body.cookie_id || uuidv4();

   
    const forwardedFor = request.headers.get('x-forwarded-for');
    let userIp = forwardedFor ? forwardedFor.split(',')[0].trim() : request.headers.get('x-real-ip');
    if (!userIp) userIp = 'unknown';

    const userAgent = request.headers.get('user-agent') || 'unknown';
    const consentSource = body.consent_source || 'unknown';
    const consentVersion = body.consent_version || '1.0';

    await pool.query(
      `INSERT INTO cookie_table 
        (user_ip, consent_status, user_agent, visitor_id, consent_source, consent_version) 
        VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userIp,
        consent,
        userAgent,
        visitorId,
        consentSource,
        consentVersion,
      ]
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
