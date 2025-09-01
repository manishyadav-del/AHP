import { NextResponse } from 'next/server';
import pool from '@/lib/db'; // make sure your DB connection is correctly exported here

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, message } = body;

    // Validate input
    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    // Insert into DB
    await pool.query(
      'INSERT INTO contact (name, email, message) VALUES (?, ?, ?)',
      [name, email, message]
    );

    return NextResponse.json({ success: true, message: 'Submission saved successfully.' });
  } catch (error: any) {
    console.error('Error saving contact form:', error);
    return NextResponse.json({ error: 'Server error', details: error.message }, { status: 500 });
  }
}
