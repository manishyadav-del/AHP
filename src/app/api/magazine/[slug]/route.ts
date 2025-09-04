import pool from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(request: Request,
    context: {params: {slug: string}}
) {
    const {slug} = context.params;

    try{
        console.log(`fetching blog with slug: ${slug}`);

        const [rows]: any = await pool.query(
            
            `
            SELECT * from magazines WHERE magazine_title = ?
            `,
            [slug]
        );

        if(!Array.isArray(rows) || rows.length === 0){
            return NextResponse.json({error: 'blog not found'}, {status: 404});
        }

        return NextResponse.json(rows[0]);
    } catch (error: any){
        console.error('Error fetching blog:', error);
        return NextResponse.json(
            {error: 'failed to fetch blog', message: error.message},
            {status: 500}
        );
    }
    
}