// Path: app/api/blogs/route.ts
// This file handles fetching only the live blog posts.

import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { RowDataPacket } from 'mysql2/promise';

interface Blog {
    blog_id: number;
    blog_title: string;
    blog_feature_image: string;
    blog_slug: string;
    formatted_blog_date: string;
    status: number;
    category_name: string;
    comments_count: number;
}
    
export async function GET() {
    try {
        const [blogs] = await db.query<RowDataPacket[]>(
            `SELECT
                b.blog_id,
                b.blog_title,
                b.blog_feature_image,
                b.blog_slug,
                DATE_FORMAT(b.blog_date, '%M %e, %Y') AS formatted_blog_date,
                b.status,
                c.category_name,
                (SELECT COUNT(*) FROM comments WHERE blog_id = b.blog_id) as comments_count
            FROM blogs b
            JOIN blog_category c ON b.blog_category_id = c.category_id
            WHERE b.status = 1
            ORDER BY b.blog_date DESC`
        );
        console.log('Database Connected Successfully')

        return NextResponse.json(blogs);
    } catch (error) {
        console.error('Database query error:', error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
 