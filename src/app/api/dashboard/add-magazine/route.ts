import { NextResponse } from "next/server";
import db from "@/lib/db";
import { existsSync, mkdirSync, rename } from "fs";
import path from "path";
import formidable from "formidable";
import { Readable } from "stream";

export const dynamic = "force-dynamic"; // ensure runs on server

// 🔄 Convert Web ReadableStream (req.body) → Node.js Readable
function toNodeReadable(webStream: ReadableStream<Uint8Array>): Readable {
  const reader = webStream.getReader();
  return new Readable({
    async read() {
      const { done, value } = await reader.read();
      if (done) return this.push(null);
      this.push(value);
    },
  });
}

async function parseFormData(req: Request) {
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  if (!existsSync(uploadDir)) mkdirSync(uploadDir, { recursive: true });

  const form = formidable({
    multiples: false,
    uploadDir,
    keepExtensions: true,
  });

  return new Promise<[formidable.Fields, formidable.Files]>((resolve, reject) => {
    const nodeReq = toNodeReadable(req.body as ReadableStream<Uint8Array>);

    form.parse(nodeReq as any, (err, fields, files) => {
      if (err) reject(err);
      else resolve([fields, files]);
    });
  });
}

export async function POST(req: Request) {
  try {
    const [fields, files] = await parseFormData(req);

    const magazineData = {
      magazine_id: fields.magazine_id?.[0] || null,
      magazine_title: fields.magazine_title?.[0] || null,
      magazine_description: fields.magazine_description?.[0] || null,
      magazine_tags: fields.magazine_tags?.[0] || null,
      magazine_link: fields.magazine_link?.[0] || null,
      magazine_date: fields.magazine_date?.[0] || null,
      magazine_category: fields.magazine_category?.[0] || null,
      MagCloudLink: fields.MagCloudLink?.[0] || null,
      magazine_slug: fields.magazine_slug?.[0] || null,
    };

    const coverImageFile = files.magazine_cover_image?.[0];

    // ✅ Validation
    if (Object.values(magazineData).some(f => !f) || !coverImageFile) {
      return NextResponse.json(
        { message: "All fields are required." },
        { status: 400 }
      );
    }

    // ✅ Move uploaded file
    const newFileName = `${Date.now()}-${coverImageFile.originalFilename}`;
    const newFilePath = path.join(process.cwd(), "public", "uploads", newFileName);

    await new Promise<void>((resolve, reject) => {
      rename(coverImageFile.filepath, newFilePath, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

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
