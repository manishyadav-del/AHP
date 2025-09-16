import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { sendMail } from '@/lib/mail';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, message } = body;

    // ✅ Validate input
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'All fields (name, email, message) are required.' },
        { status: 400 }
      );
    }

    // ✅ Save to DB
    await pool.query(
      'INSERT INTO contact (name, email, message) VALUES (?, ?, ?)',
      [name, email, message]
    );

    // -----------------------------
    // ✅ Confirmation Email to User
    // -----------------------------
    const userEmailBody = `
      <div style="font-family: 'Helvetica', Arial, sans-serif; max-width: 600px; margin: auto; color: #333;">
        <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px;">
          <h2 style="color: #0070f3; margin-bottom: 10px;">Hello ${name},</h2>
          <p style="font-size: 16px;">Thank you for contacting <strong>A Health Place</strong>. We have received your message and will respond as soon as possible.</p>
          
          <hr style="border: 0; border-top: 1px solid #ddd; margin: 20px 0;">

          <p style="font-weight: bold; margin-bottom: 5px;">Your Message:</p>
          <p style="background: #eaf2ff; padding: 15px; border-radius: 5px; color: #555;">${message}</p>

          <p style="margin-top: 20px;">We appreciate you reaching out to us!</p>
          <p style="font-size: 14px; color: #999;">— The A Health Place Team</p>
        </div>
      </div>
    `;

    await sendMail({
      to: email,
      subject: `Thank you for contacting A Health Place, ${name}!`,
      body: userEmailBody,
    });

    // -----------------------------
    // ✅ Notification Email to Admin
    // -----------------------------
    const adminEmailBody = `
      <div style="font-family: 'Helvetica', Arial, sans-serif; max-width: 600px; margin: auto; color: #333;">
        <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px;">
          <h2 style="color: #d32f2f; margin-bottom: 10px;">New Contact Form Submission</h2>

          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Message:</strong></p>
          <p style="background: #ffeaea; padding: 15px; border-radius: 5px; color: #555;">${message}</p>

          <p style="font-size: 12px; color: #999; margin-top: 20px;">This message was sent from your website contact form.</p>
        </div>
      </div>
    `;

    await sendMail({
      to: process.env.ADMIN_EMAIL!,
      subject: `New Contact Form Submission from ${name}`,
      body: adminEmailBody,
    });

    return NextResponse.json({
      success: true,
      message: 'Message saved and emails sent successfully.',
    });

  } catch (error: any) {
    console.error('❌ Error in contact POST handler:', error);
    return NextResponse.json(
      { error: 'Server error', details: error.message },
      { status: 500 }
    );
  }
}
