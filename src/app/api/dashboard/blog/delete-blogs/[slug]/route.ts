// Path: app/api/dashboard/blog/delete-blog/[slug]/route.ts

import { NextResponse } from "next/server";
import db from "@/lib/db";
import { RowDataPacket } from "mysql2/promise";

interface Params {
  slug: string;
}

export async function DELETE(
  req: Request,
  context: { params: Params }
) {
  const { slug } = context.params;

  if (!slug) {
    return NextResponse.json({ message: "Slug is required" }, { status: 400 });
  }

  try {
    const [result] = await db.query<RowDataPacket[]>(
      `UPDATE blogs SET status = 'deleted' WHERE blog_slug = ?`,
      [slug]
    );

    // result will be an array, but affectedRows is in a different field depending on driver
    const ok = (result as { affectedRows?: number }).affectedRows ?? 0;

    if (ok === 0) {
      return NextResponse.json({ message: "Blog not found." }, { status: 404 });
    }

    return NextResponse.json({ message: "Blog deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Database delete error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
