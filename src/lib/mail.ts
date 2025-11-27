import nodemailer from 'nodemailer';

// Environment variables (ensure these are defined in .env.local or your server environment)
const EMAIL_USER = process.env.EMAIL_USER!;
const EMAIL_PASSWORD = process.env.EMAIL_PASS!;
const EMAIL_FROM = process.env.EMAIL_FROM ?? EMAIL_USER; // fallback to login email if FROM not set

// Validate that the required env vars are present
if (!EMAIL_USER || !EMAIL_PASSWORD) {
  throw new Error('❌ EMAIL_USER and EMAIL_PASSWORD must be set in environment variables.');
}

// Setup Nodemailer transporter
const transporter = nodemailer.createTransport({
  host: 'smtp.ionos.com',
  port: 587,
  secure: false,
  requireTLS: true,
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASSWORD,
  },
});

// Type for sendMail input
interface SendMailOptions {
  to: string;
  subject: string;
  body: string; // HTML content
}

// Function to send email
export async function sendMail({ to, subject, body }: SendMailOptions): Promise<void> {
  try {
    await transporter.sendMail({
      from: `"A Health Place" <${EMAIL_FROM}>`, // ✅ Correct string interpolation
      to,
      subject,
      html: body,
    });

    console.log(`✅ Email sent successfully to ${to}`);
  } catch (error) {
    console.error('❌ Nodemailer Error:', error);
    throw new Error('Failed to send email. Please check mail server credentials.');
  }
}
