/**
 * Lightweight email sender using the Resend REST API (no extra SDK required).
 * Configure RESEND_API_KEY, EMAIL_FROM, and ADMISSIONS_NOTIFY_EMAIL in .env.local.
 * Gracefully no-ops when RESEND_API_KEY is not set so local preview never breaks.
 */

type SendEmailParams = {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
};

export async function sendEmail({ to, subject, html, replyTo }: SendEmailParams): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const from = process.env.EMAIL_FROM ?? "Admissions <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(to) ? to : [to],
        subject,
        html,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function sendAdmissionEmails(data: {
  referenceNo: string;
  studentFullName: string;
  classApplyingFor: string;
  guardianFullName: string;
  email: string;
  phone: string;
}) {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const adminEmail = process.env.ADMISSIONS_NOTIFY_EMAIL ?? "thelivingspringschool2@gmail.com";

  // 1. Confirmation email to parent/guardian
  const parentPromise = sendEmail({
    to: data.email,
    subject: `Application Received — ${data.referenceNo}`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#1B2E26;">
        <div style="background:#0B4F35;color:#ffffff;padding:24px;border-radius:12px 12px 0 0;">
          <h1 style="margin:0;font-size:22px;">Application Received</h1>
          <p style="margin:6px 0 0;color:#F4C430;font-weight:600;">Reference: ${data.referenceNo}</p>
        </div>
        <div style="padding:24px;border:1px solid #DCE7E0;border-top:none;border-radius:0 0 12px 12px;">
          <p>Dear ${data.guardianFullName},</p>
          <p>Thank you for submitting an online admission application for <strong>${data.studentFullName}</strong> (${data.classApplyingFor}).</p>
          <p>Please keep your reference number <strong>${data.referenceNo}</strong> safe for all future correspondence. Our admissions office will review your application and contact you regarding next steps.</p>
          <p style="margin-top:24px;font-size:13px;color:#556B62;">This is an automated confirmation email.</p>
        </div>
      </div>
    `,
  });

  // 2. Notification email to school admissions office
  const adminPromise = adminEmail
    ? sendEmail({
        to: adminEmail,
        replyTo: data.email,
        subject: `New Admission Application: ${data.studentFullName} (${data.referenceNo})`,
        html: `
          <div style="font-family:Inter,Arial,sans-serif;max-width:600px;color:#1B2E26;">
            <h2 style="color:#0B4F35;">New Online Admission Application</h2>
            <ul>
              <li><strong>Reference:</strong> ${data.referenceNo}</li>
              <li><strong>Student:</strong> ${data.studentFullName}</li>
              <li><strong>Class Applying For:</strong> ${data.classApplyingFor}</li>
              <li><strong>Parent / Guardian:</strong> ${data.guardianFullName}</li>
              <li><strong>Phone:</strong> ${data.phone}</li>
              <li><strong>Email:</strong> ${data.email}</li>
            </ul>
            <p><a href="${siteUrl}/admin/admissions" style="display:inline-block;background:#F4C430;color:#0B4F35;padding:10px 18px;border-radius:999px;text-decoration:none;font-weight:700;">Review in Admin Dashboard</a></p>
          </div>
        `,
      })
    : Promise.resolve(false);

  await Promise.allSettled([parentPromise, adminPromise]);
}

export async function sendContactNotification(data: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}) {
  const adminEmail = process.env.ADMISSIONS_NOTIFY_EMAIL ?? "thelivingspringschool2@gmail.com";
  if (!adminEmail) return;

  await sendEmail({
    to: adminEmail,
    replyTo: data.email,
    subject: `Website Enquiry: ${data.subject}`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:600px;color:#1B2E26;">
        <h2 style="color:#0B4F35;">New Contact Form Message</h2>
        <p><strong>From:</strong> ${data.name} (${data.email}${data.phone ? ` • ${data.phone}` : ""})</p>
        <p><strong>Subject:</strong> ${data.subject}</p>
        <p style="white-space:pre-line;background:#F6FAF7;padding:16px;border-radius:8px;">${data.message}</p>
      </div>
    `,
  });
}
