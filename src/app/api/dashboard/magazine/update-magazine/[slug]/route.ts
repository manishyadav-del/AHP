import { NextResponse } from "next/server";
import db from "../../../../../../lib/db";
import { uploadToS3 } from "@/utils/s3Utility";
import { ResultSetHeader } from "mysql2";

//-------------------------UPDATE Magazine-------------------------------
export async function PUT(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  if (!slug) {
    return NextResponse.json(
      { message: "Missing slug parameter" },
      { status: 400 }
    );
  }

  try {
    const formData = await request.formData();

    // Extract all DB columns from formData
    const magazine_id = formData.get("magazine_id") as string | null;
    const magazine_title = formData.get("magazine_title") as string | null;
    const magazine_description = formData.get("magazine_description") as string | null;
    const magazine_tags = formData.get("magazine_tags") as string | null;
    const magazine_category = formData.get("magazine_category") as string | null;
    const magazine_cover_image = formData.get("magazine_cover_image") as File | string | null;
    const magazine_link = formData.get("magazine_link") as string | null;
    const magazine_date = formData.get("magazine_date") as string | null;
    const MagCloudLink = formData.get("MagCloudLink") as string | null;
    const magazine_slug = formData.get("magazine_slug") as string | null;

    // Handle image upload
    let imageUrl: string | File | null = magazine_cover_image;

    if (
      magazine_cover_image &&
      typeof magazine_cover_image !== "string" &&
      "arrayBuffer" in magazine_cover_image
    ) {
      try {
        const buffer = Buffer.from(await magazine_cover_image.arrayBuffer());
        const ext = magazine_cover_image.name.split(".").pop()?.toLowerCase();
        const allowedTypes = ["jpg", "jpeg", "png", "gif", "webp"];

        if (!ext || !allowedTypes.includes(ext)) {
          return NextResponse.json(
            { error: "Invalid file type. Allowed types: jpg, jpeg, png, gif, webp" },
            { status: 400 }
          );
        }

        imageUrl = await uploadToS3("magazines", {
          originalname: magazine_cover_image.name,
          buffer,
          mimetype: magazine_cover_image.type,
        });
      } catch (uploadError) {
        console.error("Error uploading image:", uploadError);
        return NextResponse.json(
          { error: "Failed to upload image" },
          { status: 500 }
        );
      }
    }

    const sql = `
      UPDATE magazines SET
        magazine_id = ?,
        magazine_title = ?,
        magazine_description = ?,
        magazine_tags = ?,
        magazine_category = ?,
        magazine_cover_image = ?,
        magazine_link = ?,
        magazine_date = ?,
        MagCloudLink = ?,
        magazine_slug = ?
      WHERE magazine_slug = ?
    `;

    const [result] = await db.query<ResultSetHeader>(sql, [
      magazine_id,
      magazine_title,
      magazine_description,
      magazine_tags,
      magazine_category,
      imageUrl,
      magazine_link,
      magazine_date,
      MagCloudLink,
      magazine_slug,
      slug,
    ]);

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { message: "Failed to update magazine" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Magazine updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating magazine:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { message: "Error updating magazine", error: errorMessage },
      { status: 500 }
    );
  }
}
