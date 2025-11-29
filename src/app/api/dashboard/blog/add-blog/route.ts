import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { writeFile } from 'fs/promises';
import path from 'path';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const blog_title = formData.get('title') as string;
    const blog_tag = formData.get('tag') as string;
    const blog_feature_image = formData.get('image') as File | null;
    const blog_date = formData.get('date') as string;
    const blog_time = formData.get('time') as string;
    const blog_author = formData.get('author') as string; // ✅ Get author from form data
    const blog_category_id = formData.get('category') as string;
    const blog_description = formData.get('description') as string;
    const blog_content = formData.get('content') as string;
    const blog_slug = formData.get('slug') as string;
    const status = formData.get('status') as string;

    // 1. Validate required fields (including the new blog_author field)
    if (!blog_title || !blog_feature_image || !blog_date || !blog_category_id || !blog_description || !blog_content || !blog_slug || !status || !blog_author) {
      return NextResponse.json({ message: "Missing required fields." }, { status: 400 });
    }

    // 2. Handle image upload
    let imageUrl = '';
    if (blog_feature_image) {
      const byteData = await blog_feature_image.arrayBuffer();
      const buffer = Buffer.from(byteData);
      const filename = `${Date.now()}-${blog_feature_image.name}`;
      const filePath = path.join(process.cwd(), 'public/uploads', filename);

      await writeFile(filePath, buffer);
      imageUrl = `/uploads/${filename}`;
    }

    // 3. Prepare data for database
    const fullDateTime = `${blog_date} ${blog_time}:00`;

    // SQL query to insert a new blog post
    const query = `
      INSERT INTO blogs
      (blog_title, blog_slug, blog_description, blog_tag, blog_category_id, status, blog_feature_image, blog_content, blog_author, blog_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    // Execute the query
    await db.query(query, [
      blog_title,
      blog_slug,
      blog_description,
      blog_tag,
      blog_category_id,
      status,
      imageUrl,
      blog_content,
      blog_author, // ✅ Added to the values array
      fullDateTime
    ]);

    return NextResponse.json({ message: "Blog post created successfully!" }, { status: 201 });
  } catch (error) {
    console.error("Failed to create blog post:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ message: "Failed to create blog post", error: errorMessage }, { status: 500 });
  }
}