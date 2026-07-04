import type { VercelRequest, VercelResponse } from '@vercel/node';
import nodemailer from 'nodemailer';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, otp, id } = req.body || {};

  if (!email || !otp) {
    return res.status(400).json({ error: 'Missing email or otp' });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '465', 10),
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      return res.status(400).json({
        error: 'SMTP_NOT_CONFIGURED',
        message: 'Email service not configured.',
        otp,
      });
    }

    await transporter.sendMail({
      from: `"PEC Placement Portal" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Verification Code - PEC Placement Cell',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 20px;">
          <h2 style="color: #2563eb;">Campus Authentication</h2>
          <p>Hi ${id || 'Student'},</p>
          <p>Your one-time verification code to access the PEC Placement Portal is:</p>
          <div style="font-size: 32px; font-weight: bold; letter-spacing: 0.2em; text-align: center; color: #1e293b; background: #f8fafc; padding: 20px; border-radius: 12px; margin: 20px 0;">
            ${otp}
          </div>
          <p style="color: #64748b; font-size: 12px;">This code will expire in 5 minutes. If you did not request this, please ignore this email.</p>
        </div>
      `,
    });

    return res.json({ success: true, message: 'Email sent' });
  } catch (error) {
    console.error('OTP email error:', error);
    return res.status(500).json({ error: 'FAILED_TO_SEND', details: error instanceof Error ? error.message : 'Undefined' });
  }
}
