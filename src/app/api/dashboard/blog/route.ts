// File: /app/api/dashboard/blog/fetchblog/route.js

import { NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import db from '@/lib/db';

export async function GET(request: { url: string | URL; }) {
    try {
        // Parse search parameters
        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '10000', 10);

        // --- FIX 1: Access the rows explicitly ---
        // 1. Get total active blogs count
        // Query returns [rows, fields]; cast to a typed rows tuple so TS knows the shape.
        const [countRowsResult] = await db.query('SELECT COUNT(*) as total_blogs FROM blogs WHERE status = 1') as unknown as [RowDataPacket[], any];
        
        // Ensure countRowsResult is an array and access the first object (the row)
        const countRow = Array.isArray(countRowsResult) && countRowsResult.length > 0
            ? (countRowsResult[0] as RowDataPacket & { total_blogs: number })
            : null;
        
        // Access the total count safely
        const total_blogs = countRow ? countRow.total_blogs : 0;


        // 2. Fetch all blogs with NULL handling
        const sql = `
            SELECT 
                blog_id, 
                blog_slug, 
                blog_title, 
                blog_feature_image,
                IFNULL(DATE_FORMAT(blog_timestamp, '%d/%m/%Y'), '') as formatted_blog_date 
            FROM blogs 
            WHERE status = 1 
            ORDER BY blog_timestamp DESC 
            LIMIT ?
        `;
        
        const [blogsRows] = await db.query(sql, [limit]);

        return NextResponse.json({
            blogs: Array.isArray(blogsRows) ? blogsRows : [],
            total_blogs: total_blogs,
        });

    } catch (error) {
        console.error('Error in GET /api/dashboard/blog/fetchblog:', error);
        return NextResponse.json({ error: 'Error fetching all blogs' }, { status: 500 });
    }
}