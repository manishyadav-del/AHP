// src/app/api/dashboard/add-magazine/route.ts

import { NextResponse } from "next/server";
import db from "@/lib/db";
import { existsSync, mkdirSync, rename } from "fs";
import path from "path";
import { writeFile } from "fs/promises";
// ❌ REMOVE formidable and Readable
// import formidable from "formidable";
// import { Readable } from "stream";

export const dynamic = "force-dynamic";

// ❌ REMOVE the config object since we are not using formidable
// export const config = {
//   api: {
//     bodyParser: false,
//   },
// };

// ❌ REMOVE toNodeReadable and parseFormData functions

export async function POST(req: Request) {
  try {
    // ✅ Use the native formData() method to parse the request body
    const formData = await req.formData();

    const magazineData = {
      magazine_id: formData.get("magazine_id"),
      magazine_title: formData.get("magazine_title"),
      magazine_description: formData.get("magazine_description"),
      magazine_tags: formData.get("magazine_tags"),
      magazine_link: formData.get("magazine_link"),
      magazine_date: formData.get("magazine_date"),
      magazine_category: formData.get("magazine_category"),
      MagCloudLink: formData.get("MagCloudLink"),
      magazine_slug: formData.get("magazine_slug"),
    };

    const coverImageFile = formData.get("magazine_cover_image") as File;

    // ✅ Validation
    if (!magazineData.magazine_id || !magazineData.magazine_title || !coverImageFile) {
      return NextResponse.json(
        { message: "All required fields are needed (id, title, and image)." },
        { status: 400 }
      );
    }
    
    // ✅ Read the file buffer
    const bytes = await coverImageFile.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // ✅ Save the file to the public/uploads directory
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    if (!existsSync(uploadDir)) {
      mkdirSync(uploadDir, { recursive: true });
    }
    const newFileName = `${Date.now()}-${coverImageFile.name}`;
    const newFilePath = path.join(uploadDir, newFileName);
    await writeFile(newFilePath, buffer);

    const imageUrl = `/uploads/${newFileName}`;

    // ✅ Save to DB
    await db.execute(
      `INSERT INTO magazines (
        magazine_id, magazine_title, magazine_description, magazine_tags, 
        magazine_cover_image, magazine_link, magazine_date, magazine_category, 
        MagCloudLink, magazine_slug
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        magazineData.magazine_id,
        magazineData.magazine_title,
        magazineData.magazine_description,
        magazineData.magazine_tags,
        imageUrl,
        magazineData.magazine_link,
        magazineData.magazine_date,
        magazineData.magazine_category,
        magazineData.MagCloudLink,
        magazineData.magazine_slug,
      ]
    );

    return NextResponse.json(
      { message: "Magazine post saved successfully!" },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error submitting form:", err);
    return NextResponse.json(
      { message: "Failed to submit data." },
      { status: 500 }
    );
  }
}