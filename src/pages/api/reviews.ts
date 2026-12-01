import type { APIRoute } from 'astro';
import { getCfEnv } from '../../lib/env';
import { ensureEnhancementTables } from '../../lib/db';

export const POST: APIRoute = async ({ request }) => {
  const db = getCfEnv().DB;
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

    return new Response(
      JSON.stringify({
        ok: true,
        message: 'Thank you! Your rating and comment have been submitted for review.',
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
