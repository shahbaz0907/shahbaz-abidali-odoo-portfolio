import type { APIRoute } from 'astro';
import { getCfEnv } from '../../lib/env';
import { ensureEnhancementTables, getSiteSettings } from '../../lib/db';
import { getThemePreset, type ThemePreset } from '../../lib/themes';

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildRatingEmailHtml(d: {
  authorName: string;
  authorRole: string;
  rating: number;
  comment: string;
  theme: ThemePreset;
}): string {
  const stars = '★'.repeat(d.rating) + '☆'.repeat(5 - d.rating);
  const safeComment = esc(d.comment).replace(/\n/g, '<br/>');
  return `
  <div style="margin:0;padding:24px;background-color:${d.theme.pageBg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background:${d.theme.headerBg};padding:24px 28px;border-bottom:3px solid ${d.theme.accent};">
          <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${d.theme.accentSoft};">New Profile Rating &amp; Review</p>
          <h1 style="margin:6px 0 0;font-size:20px;font-weight:700;color:#ffffff;">${esc(d.authorName)} rated your profile ${d.rating}/5</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px 28px;">
          <div style="margin-bottom:18px;font-size:22px;letter-spacing:3px;color:#f59e0b;">${stars}</div>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:20px;">
            <tr><td style="padding:10px 14px;font-size:13px;border-bottom:1px solid #e2e8f0;"><strong>Reviewer:</strong> ${esc(d.authorName)}</td></tr>
            <tr><td style="padding:10px 14px;font-size:13px;border-bottom:1px solid #e2e8f0;"><strong>Role / Company:</strong> ${esc(d.authorRole || 'Not specified')}</td></tr>
            <tr><td style="padding:10px 14px;font-size:13px;"><strong>Rating:</strong> ${d.rating} out of 5 stars</td></tr>
          </table>
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#64748b;">Comment</p>
          <div style="font-size:14px;line-height:1.7;color:#1e293b;background:#ffffff;border-left:3px solid ${d.theme.accent};padding:8px 14px;margin-bottom:22px;">
            ${safeComment}
          </div>
          <a href="https://shahbaz-abidali-odoo-portfolio.shahbazmomin70.workers.dev/admin" style="display:inline-block;border-radius:8px;background:${d.theme.accent};padding:11px 20px;font-size:13px;font-weight:600;color:#ffffff;text-decoration:none;">
            Approve or Hide in Admin CMS
          </a>
        </td>
      </tr>
      <tr>
        <td style="background:#f1f5f9;padding:14px 28px;font-size:11px;color:#64748b;text-align:center;">
          Moderation active · Approve or hide in /admin &rarr; Reviews
        </td>
      </tr>
    </table>
  </div>`;
}

export const POST: APIRoute = async ({ request }) => {
  const cfEnv = getCfEnv();
  const db = cfEnv.DB;
  if (!db) {
    return new Response(JSON.stringify({ error: 'Database is not configured.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = (await request.json()) as {
      author_name?: string;
      author_role?: string;
      rating?: number;
      comment?: string;
    };

    const authorName = (body.author_name || '').trim().slice(0, 80);
    const authorRole = (body.author_role || '').trim().slice(0, 100);
    const rating = Number(body.rating);
    const comment = (body.comment || '').trim().slice(0, 1200);

    if (!authorName || !comment || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return new Response(
        JSON.stringify({ error: 'Please provide your name, a rating (1-5 stars), and a comment.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await ensureEnhancementTables(db);
    await db
      .prepare(
        `INSERT INTO profile_reviews (author_name, author_role, rating, comment, is_approved, created_at)
         VALUES (?, ?, ?, ?, 0, datetime('now'))`
      )
      .bind(authorName, authorRole, rating, comment)
      .run();

    if (cfEnv.GMAIL_WEBHOOK_URL) {
      try {
        const settings = await getSiteSettings(db);
        const theme = getThemePreset(settings.theme_preset);
        await fetch(cfEnv.GMAIL_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'rating',
            name: authorName,
            company: authorRole,
            subject: `New ${rating}/5 Profile Rating from ${authorName}`,
            message: `Rating: ${rating}/5\nReviewer: ${authorName}\nRole: ${authorRole || '-'}\n\nComment:\n${comment}`,
            adminHtml: buildRatingEmailHtml({ authorName, authorRole, rating, comment, theme }),
          }),
        });
      } catch {
        // Keep D1 rating saved even if webhook fails
      }
    }

    return new Response(
      JSON.stringify({
        ok: true,
        message: 'Thank you! Your star rating has been recorded and your comment is pending approval.',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch {
    return new Response(JSON.stringify({ error: 'Failed to submit review.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
