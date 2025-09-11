

import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import nodemailer from 'nodemailer';



export async function POST(request: Request) {
  const { email } = await request.json();

  if (!email || !email.includes('@')) {
    return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
  }

  try {
    // Ensure table exists (optional in dev)
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS subscribers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert email
    await pool.execute('INSERT INTO subscribers (email) VALUES (?)', [email]);


     // Configure Nodemailer transporter
    const transporter = nodemailer.createTransport({
      service: 'Gmail',
      auth: {
        user: process.env.EMAIL_USER,    // your sending email address
        pass: process.env.EMAIL_PASS,    // your sending email password (app password recommended)
      },
    });

    // Send thank you email to subscriber
    await transporter.sendMail({
      from: `"A Health Place" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Thank you for subscribing!',
      html: `<p>Thank you for subscribing to A Health Place.</p>`,
    });

    // Send notification email to owner
    await transporter.sendMail({
      from: `"A Health Place Bot" <${process.env.EMAIL_USER}>`,
      to: 'ahealthplace@gmail.com',  // Owner email
      subject: 'New subscriber alert!',
      html: `<p>New subscriber: <strong>${email}</strong></p>`,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 500 });
  }
}
