import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { handleApiError, apiSuccess } from "@/core/errors";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const siteId = searchParams.get("siteId") || process.env.NEXT_PUBLIC_SITE_ID || "ahealthplace";
    const search = searchParams.get("search") || undefined;

    const services = await prisma.service.findMany({
      where: {
        siteId,
        status: "ACTIVE",
        deletedAt: null,
        ...(search ? { title: { contains: search } } : {}),
      },
      orderBy: { sortOrder: "asc" },
      include: { featuredImage: true },
    });
    return NextResponse.json(apiSuccess({ services }));
  } catch (err) {
    return handleApiError(err);
  }
}
