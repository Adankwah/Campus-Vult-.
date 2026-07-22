import nodemailer from 'nodemailer';

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
}

export async function sendMail(to: string, subject: string, html: string) {
  // In development without SMTP configured, log instead of throwing so the
  // rest of the flow (e.g. password reset) still works during local testing.
  if (!process.env.SMTP_HOST) {
    console.log(`[mail:dev] To: ${to} | Subject: ${subject}\n${html}`);
    return;
  }
  const transporter = getTransporter();
  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'Campus Vault <no-reply@campusvault.edu>',
    to,
    subject,
    html,
  });
}

export function resetPasswordEmail(link: string) {
  return `
  <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: auto;">
    <h2 style="color:#2563eb;">Campus Vault - Password Reset</h2>
    <p>We received a request to reset your password. Click the button below to choose a new one. This link expires in 1 hour.</p>
    <a href="${link}" style="display:inline-block;background:#2563eb;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;margin-top:12px;">Reset Password</a>
    <p style="margin-top:16px;color:#666;font-size:13px;">If you did not request this, you can safely ignore this email.</p>
  </div>`;
}

export function fileSharedEmail(fileName: string, sharedBy: string, link: string) {
  return `
  <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: auto;">
    <h2 style="color:#2563eb;">A file was shared with you</h2>
    <p><strong>${sharedBy}</strong> shared "<strong>${fileName}</strong>" with you on Campus Vault.</p>
    <a href="${link}" style="display:inline-block;background:#2563eb;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;margin-top:12px;">View File</a>
  </div>`;
}
