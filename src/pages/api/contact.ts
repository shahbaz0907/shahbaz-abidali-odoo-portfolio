import type { APIRoute } from 'astro';
import { getCfEnv } from '../../lib/env';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      company?: string;
      subject?: string;
      message?: string;
    };

    const name = (body.name || '').trim();
    const email = (body.email || '').trim();
    const company = (body.company || '').trim();
    const subject = (body.subject || '').trim();
    const message = (body.message || '').trim();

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
        .bind(name.slice(0, 120), email.slice(0, 160), company.slice(0, 120), subject.slice(0, 200), message.slice(0, 4000))
        .run();
    }

    if (cfEnv.GMAIL_WEBHOOK_URL) {
      try {
        await fetch(cfEnv.GMAIL_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.slice(0, 120),
            email: email.slice(0, 160),
            company: company.slice(0, 120),
            subject: subject.slice(0, 200),
            message: message.slice(0, 4000),
          }),
        });
      } catch {
        // Keep D1 submission successful even if webhook notification fails
      }
    }

    return new Response(
      JSON.stringify({
        ok: true,
        message: 'Thank you for reaching out! Your message has been saved.',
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
