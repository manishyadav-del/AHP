import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { apiSuccess } from "@/core/errors";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const siteId = searchParams.get("siteId") || process.env.NEXT_PUBLIC_SITE_ID || "cmr4ov7l60002uqkwt9s29udq";
    const location = searchParams.get("location") || "header"; // "header" or "footer"
    const lookupKey = (location === "header" || location === "main") ? "main" : location;

    const settings = await prisma.globalSettings.findUnique({
      where: { siteId },
      select: { navigation: true }
    });

    const navigation = settings?.navigation || {};
    const items = navigation[lookupKey] || navigation[location] || [];

    return NextResponse.json(apiSuccess({ items }));
  } catch (err) {
    return NextResponse.json({ error: "Internal Server Error", message: err.message }, { status: 500 });
  }
}
