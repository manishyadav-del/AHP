import { NextResponse } from "next/server";
import db from "../../../../lib/db";
import type { NextRequest } from "next/server";

// Define a type for magazine rows (adjust fields based on your DB schema)
interface Magazine {
  idMagazines: number;
  magazine_slug: string;
  magazine_title: string;
  magazine_description: string;
  magazine_tags: string;
  magazine_cover_image: string;
  magazine_link: string;
  magazine_date: string; // ISO string
  magazine_category: string;
  magazine_timestamp: string; // ISO string
  MagCloudLink: string;
  status: number;
}

export async function GET(_req: NextRequest) {
  try {
    const sql = `SELECT * FROM magazines WHERE status = 1 ORDER BY magazine_date DESC`;
    const [rows] = (await db.query(sql)) as [Magazine[], unknown];

    return NextResponse.json(rows);
  } catch (error) {
    console.error("Error in GET /api/dashboard/magazine:", error);
    return NextResponse.json(
      { error: "Error fetching magazines" },
      { status: 500 }
    );
  }
}
