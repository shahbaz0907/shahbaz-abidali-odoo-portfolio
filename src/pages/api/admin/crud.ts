import type { APIRoute } from 'astro';
import { requireAdmin } from '../../../lib/auth';
import { getCfEnv } from '../../../lib/env';
import { ensureEnhancementTables } from '../../../lib/db';

const ALLOWED_TABLES = new Set([
  'experiences',
  'skills',
  'projects',
  'services',
  'articles',
  'contact_messages',
  'profile_reviews',
  'company_logos',
]);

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
      entity: string;
      action?: 'upsert' | 'delete' | 'mark_read' | 'toggle_approve';
      data: Record<string, unknown>;
    };

    if (!ALLOWED_TABLES.has(body.entity)) {
      return new Response(JSON.stringify({ error: 'Invalid entity.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (body.entity === 'profile_reviews' || body.entity === 'company_logos') {
      await ensureEnhancementTables(db);
    }

    const d = body.data || {};
    const id = d.id ? Number(d.id) : null;

    if (body.action === 'delete' && id) {
      await db.prepare(`DELETE FROM ${body.entity} WHERE id = ?`).bind(id).run();
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (body.entity === 'profile_reviews' && body.action === 'toggle_approve' && id) {
      await db
        .prepare('UPDATE profile_reviews SET is_approved = ? WHERE id = ?')
        .bind(d.is_approved ? 1 : 0, id)
        .run();
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (body.entity === 'company_logos') {
      if (id) {
        await db
          .prepare('UPDATE company_logos SET company_name=?, logo_url=?, website_url=?, sort_order=?, is_published=? WHERE id=?')
          .bind(
            String(d.company_name ?? ''),
            String(d.logo_url ?? ''),
            String(d.website_url ?? ''),
            Number(d.sort_order ?? 0),
            d.is_published === false ? 0 : 1,
            id
          )
          .run();
      } else {
        await db
          .prepare('INSERT INTO company_logos (company_name, logo_url, website_url, sort_order, is_published) VALUES (?, ?, ?, ?, ?)')
          .bind(
            String(d.company_name ?? ''),
            String(d.logo_url ?? ''),
            String(d.website_url ?? ''),
            Number(d.sort_order ?? 0),
            d.is_published === false ? 0 : 1
          )
          .run();
      }
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (body.entity === 'contact_messages' && body.action === 'mark_read' && id) {
      await db.prepare('UPDATE contact_messages SET is_read = 1 WHERE id = ?').bind(id).run();
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (body.entity === 'experiences') {
      const highlightsJson = JSON.stringify(Array.isArray(d.highlights) ? d.highlights : []);
      if (id) {
        await db
          .prepare(
            `UPDATE experiences SET role=?, company=?, location=?, start_date=?, end_date=?, is_current=?, summary=?, highlights_json=?, odoo_versions=?, sort_order=?, is_published=? WHERE id=?`
          )
          .bind(
            String(d.role ?? ''),
            String(d.company ?? ''),
            String(d.location ?? ''),
            String(d.start_date ?? ''),
            String(d.end_date ?? ''),
            d.is_current ? 1 : 0,
            String(d.summary ?? ''),
            highlightsJson,
            String(d.odoo_versions ?? ''),
            Number(d.sort_order ?? 0),
            d.is_published === false ? 0 : 1,
            id
          )
          .run();
      } else {
        await db
          .prepare(
            `INSERT INTO experiences (role, company, location, start_date, end_date, is_current, summary, highlights_json, odoo_versions, sort_order, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            String(d.role ?? ''),
            String(d.company ?? ''),
            String(d.location ?? ''),
            String(d.start_date ?? ''),
            String(d.end_date ?? ''),
            d.is_current ? 1 : 0,
            String(d.summary ?? ''),
            highlightsJson,
            String(d.odoo_versions ?? ''),
            Number(d.sort_order ?? 0),
            d.is_published === false ? 0 : 1
          )
          .run();
      }
    } else if (body.entity === 'skills') {
      if (id) {
        await db
          .prepare(
            `UPDATE skills SET name=?, category=?, proficiency=?, years=?, description=?, sort_order=?, is_published=? WHERE id=?`
          )
          .bind(
            String(d.name ?? ''),
            String(d.category ?? ''),
            String(d.proficiency ?? 'Proficient'),
            String(d.years ?? ''),
            String(d.description ?? ''),
            Number(d.sort_order ?? 0),
            d.is_published === false ? 0 : 1,
            id
          )
          .run();
      } else {
        await db
          .prepare(
            `INSERT INTO skills (name, category, proficiency, years, description, sort_order, is_published) VALUES (?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            String(d.name ?? ''),
            String(d.category ?? ''),
            String(d.proficiency ?? 'Proficient'),
            String(d.years ?? ''),
            String(d.description ?? ''),
            Number(d.sort_order ?? 0),
            d.is_published === false ? 0 : 1
          )
          .run();
      }
    } else if (body.entity === 'projects') {
      const techJson = JSON.stringify(Array.isArray(d.technologies) ? d.technologies : []);
      const modJson = JSON.stringify(Array.isArray(d.modules) ? d.modules : []);
      if (id) {
        await db
          .prepare(
            `UPDATE projects SET slug=?, title=?, subtitle=?, client_type=?, odoo_version=?, role=?, summary=?, problem=?, contribution=?, outcome=?, technologies_json=?, modules_json=?, image_url=?, github_url=?, featured=?, sort_order=?, is_published=? WHERE id=?`
          )
          .bind(
            String(d.slug ?? ''),
            String(d.title ?? ''),
            String(d.subtitle ?? ''),
            String(d.client_type ?? ''),
            String(d.odoo_version ?? ''),
            String(d.role ?? ''),
            String(d.summary ?? ''),
            String(d.problem ?? ''),
            String(d.contribution ?? ''),
            String(d.outcome ?? ''),
            techJson,
            modJson,
            String(d.image_url ?? ''),
            String(d.github_url ?? ''),
            d.featured ? 1 : 0,
            Number(d.sort_order ?? 0),
            d.is_published === false ? 0 : 1,
            id
          )
          .run();
      } else {
        await db
          .prepare(
            `INSERT INTO projects (slug, title, subtitle, client_type, odoo_version, role, summary, problem, contribution, outcome, technologies_json, modules_json, image_url, github_url, featured, sort_order, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            String(d.slug ?? ''),
            String(d.title ?? ''),
            String(d.subtitle ?? ''),
            String(d.client_type ?? ''),
            String(d.odoo_version ?? ''),
            String(d.role ?? ''),
            String(d.summary ?? ''),
            String(d.problem ?? ''),
            String(d.contribution ?? ''),
            String(d.outcome ?? ''),
            techJson,
            modJson,
            String(d.image_url ?? ''),
            String(d.github_url ?? ''),
            d.featured ? 1 : 0,
            Number(d.sort_order ?? 0),
            d.is_published === false ? 0 : 1
          )
          .run();
      }
    } else if (body.entity === 'services') {
      const delivJson = JSON.stringify(Array.isArray(d.deliverables) ? d.deliverables : []);
      if (id) {
        await db
          .prepare(
            `UPDATE services SET slug=?, title=?, tagline=?, description=?, deliverables_json=?, icon=?, sort_order=?, is_published=? WHERE id=?`
          )
          .bind(
            String(d.slug ?? ''),
            String(d.title ?? ''),
            String(d.tagline ?? ''),
            String(d.description ?? ''),
            delivJson,
            String(d.icon ?? 'code'),
            Number(d.sort_order ?? 0),
            d.is_published === false ? 0 : 1,
            id
          )
          .run();
      } else {
        await db
          .prepare(
            `INSERT INTO services (slug, title, tagline, description, deliverables_json, icon, sort_order, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            String(d.slug ?? ''),
            String(d.title ?? ''),
            String(d.tagline ?? ''),
            String(d.description ?? ''),
            delivJson,
            String(d.icon ?? 'code'),
            Number(d.sort_order ?? 0),
            d.is_published === false ? 0 : 1
          )
          .run();
      }
    } else if (body.entity === 'articles') {
      const tagsJson = JSON.stringify(Array.isArray(d.tags) ? d.tags : []);
      if (id) {
        await db
          .prepare(
            `UPDATE articles SET slug=?, title=?, excerpt=?, content=?, tags_json=?, cover_image=?, published_at=?, is_published=?, seo_title=?, seo_description=? WHERE id=?`
          )
          .bind(
            String(d.slug ?? ''),
            String(d.title ?? ''),
            String(d.excerpt ?? ''),
            String(d.content ?? ''),
            tagsJson,
            String(d.cover_image ?? ''),
            String(d.published_at ?? new Date().toISOString().slice(0, 10)),
            d.is_published === false ? 0 : 1,
            String(d.seo_title ?? ''),
            String(d.seo_description ?? ''),
            id
          )
          .run();
      } else {
        await db
          .prepare(
            `INSERT INTO articles (slug, title, excerpt, content, tags_json, cover_image, published_at, is_published, seo_title, seo_description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            String(d.slug ?? ''),
            String(d.title ?? ''),
            String(d.excerpt ?? ''),
            String(d.content ?? ''),
            tagsJson,
            String(d.cover_image ?? ''),
            String(d.published_at ?? new Date().toISOString().slice(0, 10)),
            d.is_published === false ? 0 : 1,
            String(d.seo_title ?? ''),
            String(d.seo_description ?? '')
          )
          .run();
      }
    }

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
