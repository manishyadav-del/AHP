import { RowDataPacket } from "mysql2";
import db from "../../../../../../lib/db";
import { NextResponse } from "next/server";

interface Blog {
  blog_id: number;
  blog_title: string;
  blog_slug: string;
  blog_tag: string;
  blog_category_id: number;
  blog_description: string;
  blog_content: string;
  blog_feature_image: string;
  blog_date: string | null;       // MySQL DATE comes as "YYYY-MM-DD"
  blog_timestamp: string | null;  // MySQL DATETIME/TIMESTAMP
  status: number;
  blog_author?: string;           // Optional
}

async function getBlogBySlug(slug: string): Promise<Blog | null> {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT * FROM blogs WHERE blog_slug = ? LIMIT 1`,
      [slug]
    );

    if (rows.length === 0) return null;

    const blog = rows[0] as Blog;

    return {
      ...blog,
      // ✅ DATE: keep MySQL string as-is (already "YYYY-MM-DD")
      blog_date: blog.blog_date,

      // ✅ TIMESTAMP: convert safely to ISO
      blog_timestamp: blog.blog_timestamp
        ? new Date(blog.blog_timestamp).toISOString()
        : null,
    };
  } catch (err) {
    console.error("Database error:", err);
    throw err;
  }
}

interface Params {
  slug?: string;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<Params> }   // mark as Promise
) {
  try {
    const { slug } = await params;

    if (!slug) {
      return NextResponse.json(
        { message: "Missing slug parameter" },
        { status: 400 }
      );
    }

    const blog = await getBlogBySlug(slug);

    if (!blog) {
      return NextResponse.json(
        { message: "Blog not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(blog, { status: 200 });
  } catch (error) {
    console.error("GET /blog/:slug error:", error);
    return NextResponse.json(
      {
        message: "Error fetching blog",
        error: error instanceof Error ? error.message : error,
      },
      { status: 500 }
    );
  }
}
