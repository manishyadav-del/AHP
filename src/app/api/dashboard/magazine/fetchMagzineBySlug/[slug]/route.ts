import { NextResponse } from "next/server";
import db from "../../../../../../lib/db";
import { RowDataPacket } from "mysql2/promise";

//-------------------------GET Magazine by Slug-------------------------------
export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  if (!slug) {
    return NextResponse.json(
      { message: "Missing slug parameter" },
      { status: 400 }
    );
  }

  try {
    const sql = `
      SELECT *, DATE_FORMAT(Magazine_date, '%e %M %Y') AS formatted_date
      FROM Magazines
      WHERE Magazine_slug = ?
    `;

    const [rows] = await db.query<RowDataPacket[]>(sql, [slug]);
    const magazine = rows[0] || null;

    if (!magazine) {
      return NextResponse.json(
        { message: "Magazine not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(magazine, { status: 200 });
  } catch (error) {
    console.error("Error fetching magazine:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { message: "Error fetching magazine", error: errorMessage },
      { status: 500 }
    );
  }
}
