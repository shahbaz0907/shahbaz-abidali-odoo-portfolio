import type { APIRoute } from 'astro';
import { getCfEnv } from '../../lib/env';
import { getSiteSettings } from '../../lib/db';
import { getThemePreset, type ThemePreset } from '../../lib/themes';

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildAdminEmailHtml(d: {
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
  theme: ThemePreset;
}): string {
  const safeMsg = esc(d.message).replace(/\n/g, '<br/>');
  return `
  <div style="margin:0;padding:24px;background-color:${d.theme.pageBg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background:${d.theme.headerBg};padding:24px 28px;border-bottom:3px solid ${d.theme.accent};">
          <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${d.theme.accentSoft};">New Portfolio Inquiry</p>
          <h1 style="margin:6px 0 0;font-size:20px;font-weight:700;color:#ffffff;">${esc(d.subject || `Message from ${d.name}`)}</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px 28px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:20px;">
            <tr><td style="padding:10px 14px;font-size:13px;border-bottom:1px solid #e2e8f0;"><strong>Name:</strong> ${esc(d.name)}</td></tr>
            <tr><td style="padding:10px 14px;font-size:13px;border-bottom:1px solid #e2e8f0;"><strong>Email:</strong> <a href="mailto:${esc(d.email)}" style="color:${d.theme.accent};text-decoration:none;">${esc(d.email)}</a></td></tr>
            <tr><td style="padding:10px 14px;font-size:13px;"><strong>Company:</strong> ${esc(d.company || 'Not specified')}</td></tr>
          </table>
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#64748b;">Message</p>
          <div style="font-size:14px;line-height:1.7;color:#1e293b;background:#ffffff;border-left:3px solid ${d.theme.accent};padding:8px 14px;">
            ${safeMsg}
          </div>
        </td>
      </tr>
      <tr>
        <td style="background:#f1f5f9;padding:14px 28px;font-size:11px;color:#64748b;text-align:center;">
          Sent via Shahbaz Abidali Portfolio · Hit Reply to respond directly to ${esc(d.email)}
        </td>
      </tr>
    </table>
  </div>`;
}

function buildThankYouEmailHtml(d: { name: string; subject: string; theme: ThemePreset }): string {
  return `
  <div style="margin:0;padding:24px;background-color:${d.theme.pageBg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background:${d.theme.headerBg};padding:28px;border-bottom:3px solid ${d.theme.accent};">
          <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${d.theme.accentSoft};">Shahbaz Abidali · Senior Odoo Developer</p>
          <h1 style="margin:8px 0 0;font-size:22px;font-weight:700;color:#ffffff;">Thank you for reaching out!</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;font-size:14px;line-height:1.75;color:#334155;">
          <p style="margin:0 0 14px;">Hi <strong>${esc(d.name)}</strong>,</p>
          <p style="margin:0 0 14px;">
            Thank you for contacting me${d.subject ? ` regarding <strong>"${esc(d.subject)}"</strong>` : ''}. I have received your message and will review the details shortly.
          </p>
          <p style="margin:0 0 20px;">
            I typically respond within 24 hours. In the meantime, feel free to explore my recent Odoo case studies or download my resume below.
          </p>
          <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 22px;">
            <tr>
              <td style="border-radius:8px;background:${d.theme.accent};">
                <a href="https://shahbaz-abidali-odoo-portfolio.shahbazmomin70.workers.dev/projects" style="display:inline-block;padding:11px 20px;font-size:13px;font-weight:600;color:#ffffff;text-decoration:none;">View Case Studies</a>
              </td>
              <td style="width:12px;"></td>
              <td style="border-radius:8px;border:1px solid #cbd5e1;background:#ffffff;">
                <a href="https://shahbaz-abidali-odoo-portfolio.shahbazmomin70.workers.dev/api/resume" style="display:inline-block;padding:11px 20px;font-size:13px;font-weight:600;color:#0f172a;text-decoration:none;">Download CV</a>
              </td>
            </tr>
          </table>
          <p style="margin:0;color:#0f172a;font-weight:600;">Best regards,<br/>Shahbaz Abidali</p>
          <p style="margin:4px 0 0;font-size:12px;color:#64748b;">Senior Odoo Developer | ERP Technical Lead | Python Developer</p>
        </td>
      </tr>
      <tr>
        <td style="background:#f1f5f9;padding:14px 28px;font-size:11px;color:#64748b;text-align:center;">
          This is an automated confirmation from Shahbaz Abidali's Portfolio.
        </td>
      </tr>
    </table>
  </div>`;
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      company?: string;
      subject?: string;
      message?: string;
    };

    const name = (body.name || '').trim().slice(0, 120);
    const email = (body.email || '').trim().slice(0, 160);
    const company = (body.company || '').trim().slice(0, 120);
    const subject = (body.subject || '').trim().slice(0, 200);
    const message = (body.message || '').trim().slice(0, 4000);

    if (!name || !email || !message) {
      return new Response(JSON.stringify({ error: 'Name, email, and message are required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(JSON.stringify({ error: 'Please provide a valid email address.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const cfEnv = getCfEnv();
    const db = cfEnv.DB;

    if (db) {
      await db
        .prepare(
          'INSERT INTO contact_messages (name, email, company, subject, message, created_at, is_read) VALUES (?, ?, ?, ?, ?, datetime("now"), 0)'
        )
        .bind(name, email, company, subject, message)
        .run();
    }

    if (cfEnv.GMAIL_WEBHOOK_URL) {
      try {
        const settings = await getSiteSettings(db);
        const theme = getThemePreset(settings.theme_preset);
        await fetch(cfEnv.GMAIL_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            company,
            subject,
            message,
            adminHtml: buildAdminEmailHtml({ name, email, company, subject, message, theme }),
            thankYouHtml: buildThankYouEmailHtml({ name, subject, theme }),
          }),
        });
      } catch {
        // Keep D1 submission successful even if webhook notification fails
      }
    }

    return new Response(
      JSON.stringify({
        ok: true,
        message: 'Thank you for reaching out! Your message has been saved and a confirmation email is on its way.',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch {
    return new Response(JSON.stringify({ error: 'Failed to process contact submission.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
