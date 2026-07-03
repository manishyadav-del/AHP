import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { handleApiError, apiSuccess } from "@/core/errors";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const siteId = searchParams.get("siteId") || process.env.NEXT_PUBLIC_SITE_ID || "ahealthplace";
    const categoryId = searchParams.get("categoryId") || undefined;
    const search = searchParams.get("search") || undefined;
    const pageVal = searchParams.get("page");
    const limitVal = searchParams.get("limit");

    const where = {
      siteId,
      status: "PUBLISHED",
      deletedAt: null,
      publishedAt: { lte: new Date() },
      ...(categoryId ? { categories: { some: { id: categoryId } } } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search } },
              { excerpt: { contains: search } },
              { contentJson: { contains: search } },
            ],
          }
        : {}),
    };

    const page = parseInt(pageVal || "1", 10);
    const limit = parseInt(limitVal || "20", 10); // default 20 posts max
    const skip = (page - 1) * limit;

    const [totalPosts, posts] = await Promise.all([
      prisma.post.count({ where }),
      prisma.post.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        take: limit,
        skip,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          publishedAt: true,
          createdAt: true,
          contentJson: true,
          categories: { select: { id: true, name: true, slug: true } },
          tags: { select: { id: true, name: true, slug: true } },
          author: { select: { id: true, email: true, name: true } },
          featuredImage: { select: { id: true, url: true, altText: true } },
        },
      }),
    ]);

    const pagination = {
      page,
      limit,
      totalPosts,
      totalPages: Math.ceil(totalPosts / limit),
    };

    const response = NextResponse.json(apiSuccess({ posts, pagination }));
    // Cache for 60 seconds to avoid repeated DB hits on each page load
    response.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=120");
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
