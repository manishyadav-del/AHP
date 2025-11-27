import { NextResponse } from "next/server";
import db from "../../../../../../lib/db";
import { RowDataPacket } from "mysql2/promise";

// Define the params type
interface Params {
  slug: string;
}

//-------------------------GET Magazine by Slug-------------------------------
export async function GET(
  request: Request,
  context: { params: Params }
) {
  const { slug } = context.params;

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
  } catch (error: any) {
    console.error("Error fetching magazine:", error);
    return NextResponse.json(
      { message: "Error fetching magazine", error: error.message },
      { status: 500 }
    );
  }
}
