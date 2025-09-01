// app/api/magazine/route.ts
import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      magazine_id,
      magazine_title,
      magazine_description,
      magazine_tags,
      magazine_cover_image,
      magazine_link,
      MagCloudLink,
      magazine_date,
      magazine_category,
    } = body;

    // Basic validation
    if (!magazine_id || !magazine_title) {
      return NextResponse.json(
        { error: 'magazine_id and magazine_title are required.' },
        { status: 400 }
      );
    }

    // Insert into DB
    const query = `
      INSERT INTO magazines 
        (magazine_id, magazine_title, magazine_description, magazine_tags, magazine_cover_image, magazine_link, MagCloudLink, magazine_date, magazine_category)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      magazine_id,
      magazine_title,
      magazine_description,
      magazine_tags,
      magazine_cover_image,
      magazine_link,
      MagCloudLink,
      magazine_date,
      magazine_category,
    ];

    await pool.execute(query, values);

    return NextResponse.json({ success: true, message: 'Magazine saved successfully.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


export async function GET(){
    try{
        const [rows] = await pool.query('SELECT * FROM magazines ORDER BY magazine_date DESC')
        return NextResponse.json(rows);
    } catch (error: any){
        return NextResponse.json({error: error.message}, {status:500});
    }
}