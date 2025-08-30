import { NextResponse } from 'next/server';
import  db  from '@/lib/db';
import { RowDataPacket } from 'mysql2/promise';

export async function POST(req: Request) {
    const {
        blog_title,
        blog_description,
        blog_content,
        blog_author,
        blog_tag,
        blog_category_id,
        status,
        blog_feature_image,
        blog_date
    } = await req.json();

    if (!blog_title || !blog_description || !blog_content || !blog_author || !blog_tag || !blog_category_id || !status || !blog_feature_image || !blog_date) {
        return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    try {
        const blog_slug = blog_title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');

        // Create a new Date object from the blog_date and get the current time
        const dateObj = new Date(blog_date);
        const fullDateTime = `${dateObj.toISOString().split('T')[0]} ${new Date().toTimeString().split(' ')[0]}`;

        // SQL query to insert a new blog post
        const query = `
            INSERT INTO blogs (
                blog_title,
                blog_slug,
                blog_description,
                blog_tag,
                blog_category_id,
                status,
                blog_feature_image,
                blog_content,
                blog_author,
                blog_date_time
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        // Execute the query
        const [result] = await db.query<RowDataPacket[]>(query, [
            blog_title,
            blog_slug,
            blog_description,
            blog_tag,
            blog_category_id,
            status,
            blog_feature_image,
            blog_content,
            blog_author,
            fullDateTime // Using the new full date and time variable
        ]);

        return NextResponse.json({ message: "Blog post created successfully!" }, { status: 201 });
    } catch (error) {
        console.error("Failed to create blog post:", error);
        return NextResponse.json({ message: "Failed to create blog post" }, { status: 500 });
    }
}
