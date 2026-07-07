import { NextResponse } from "next/server";
import { analyticsService } from "@/services/analytics.service";
import { handleApiError, apiSuccess } from "@/core/errors";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    let body = {};
    try {
      const text = await req.text();
      if (text) {
        body = JSON.parse(text);
      }
    } catch (e) {
      console.warn("Failed to parse visitor track payload JSON:", e.message);
    }
    const { projectId, sessionId, page, device, browser, source, country } = body;

    const siteId = process.env.NEXT_PUBLIC_SITE_ID || "ahealthplace";
    const visitorId = sessionId || ("anon_" + Math.random().toString(36).substring(2, 15));
    const pageViewed = page || "/";
    const location = country || "Unknown";
    const deviceInfo = `${device || "Unknown"} (${browser || "Unknown"})`;
    const trafficSource = source || "Direct";

    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
      || req.headers.get("x-real-ip")
      || req.ip
      || "127.0.0.1";

    const result = await analyticsService.recordPing(siteId, {
      visitorId,
      pageViewed,
      ipAddress,
      location,
      deviceInfo,
      trafficSource,
    });

    return NextResponse.json(apiSuccess({ ...result }));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req) {
  // DELETE request from beforeunload handler is a no-op / success
  return NextResponse.json(apiSuccess({ success: true }));
}
