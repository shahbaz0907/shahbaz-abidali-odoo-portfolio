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
    const body = (await context.request.json()) as Record<string, unknown>;
    try {
      await db.prepare("ALTER TABLE site_settings ADD COLUMN bg_effect TEXT NOT NULL DEFAULT 'orbs'").run();
    } catch {
      // Column already exists
    }
    try {
      await db.prepare("ALTER TABLE site_settings ADD COLUMN theme_preset TEXT NOT NULL DEFAULT 'navy'").run();
    } catch {
      // Column already exists
    }
    const bgEffect = ['orbs', 'grid', 'particles', 'off'].includes(String(body.bg_effect))
      ? String(body.bg_effect)
      : 'orbs';
    const themePreset = ['navy', 'emerald', 'indigo', 'teal', 'charcoal'].includes(String(body.theme_preset))
      ? String(body.theme_preset)
      : 'navy';
    await db
      .prepare(
        `UPDATE site_settings SET
          name = ?, headline = ?, intro = ?, about_content = ?,
          years_experience = ?, odoo_versions = ?, location = ?, work_preference = ?,
          email = ?, phone = ?, github_url = ?, linkedin_url = ?,
          bg_effect = ?, theme_preset = ?, homepage_sections_json = ?, updated_at = datetime('now')
        WHERE id = 1`
      )
      .bind(
        String(body.name ?? ''),
        String(body.headline ?? ''),
        String(body.intro ?? ''),
        String(body.about_content ?? ''),
        String(body.years_experience ?? ''),
        String(body.odoo_versions ?? ''),
        String(body.location ?? ''),
        String(body.work_preference ?? ''),
        String(body.email ?? ''),
        String(body.phone ?? ''),
        String(body.github_url ?? ''),
        String(body.linkedin_url ?? ''),
        bgEffect,
        themePreset,
        JSON.stringify(body.homepage_sections ?? [])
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
