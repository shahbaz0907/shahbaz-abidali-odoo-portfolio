import type { APIRoute } from 'astro';
import { requireAdmin } from '../../../lib/auth';
import { getCfEnv } from '../../../lib/env';

export const POST: APIRoute = async (context) => {
  const session = await requireAdmin(context);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const db = getCfEnv().DB;
  if (!db) {
    return new Response(JSON.stringify({ error: 'D1 database (DB) is not bound.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = (await context.request.json()) as {
      page_slug: string;
      title: string;
      description: string;
      og_image?: string;
      is_published?: boolean;
    };

    await db
      .prepare(
        `INSERT INTO seo_meta (page_slug, title, description, og_image, is_published)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(page_slug) DO UPDATE SET
           title = excluded.title,
           description = excluded.description,
           og_image = excluded.og_image,
           is_published = excluded.is_published`
      )
      .bind(
        body.page_slug,
        body.title,
        body.description,
        body.og_image ?? '',
        body.is_published === false ? 0 : 1
      )
      .run();

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
