import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { apiSuccess } from "@/core/errors";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const siteId = searchParams.get("siteId") || process.env.NEXT_PUBLIC_SITE_ID || "ahealthplace";

    const settings = await prisma.globalSettings.findUnique({
      where: { siteId },
      select: { footer: true }
    });

    return NextResponse.json(apiSuccess({ footer: settings?.footer || null }));
  } catch (err) {
    return NextResponse.json({ error: "Internal Server Error", message: err.message }, { status: 500 });
  }
}
