import type {
  SiteSettings,
  SeoMeta,
  Experience,
  Skill,
  Project,
  Service,
  Article,
  ContactMessage,
  HomepageSection,
  ProfileReview,
  CompanyLogo,
} from './types';
import {
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SEO_META,
  DEFAULT_EXPERIENCES,
  DEFAULT_SKILLS,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_ARTICLES,
} from './defaults';

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getSiteSettings(db?: D1Database): Promise<SiteSettings> {
  if (!db) return DEFAULT_SITE_SETTINGS;
  try {
    const row = await db
      .prepare('SELECT * FROM site_settings WHERE id = 1')
      .first<Record<string, unknown>>();
    if (!row) return DEFAULT_SITE_SETTINGS;
    return {
      name: String(row.name ?? DEFAULT_SITE_SETTINGS.name),
      headline: String(row.headline ?? DEFAULT_SITE_SETTINGS.headline),
      intro: String(row.intro ?? DEFAULT_SITE_SETTINGS.intro),
      about_content: String(row.about_content ?? DEFAULT_SITE_SETTINGS.about_content),
      years_experience: String(row.years_experience ?? DEFAULT_SITE_SETTINGS.years_experience),
      odoo_versions: String(row.odoo_versions ?? DEFAULT_SITE_SETTINGS.odoo_versions),
      location: String(row.location ?? DEFAULT_SITE_SETTINGS.location),
      work_preference: String(row.work_preference ?? DEFAULT_SITE_SETTINGS.work_preference),
      email: String(row.email ?? DEFAULT_SITE_SETTINGS.email),
      phone: String(row.phone ?? ''),
      github_url: String(row.github_url ?? DEFAULT_SITE_SETTINGS.github_url),
      linkedin_url: String(row.linkedin_url ?? DEFAULT_SITE_SETTINGS.linkedin_url),
      resume_filename: String(row.resume_filename ?? DEFAULT_SITE_SETTINGS.resume_filename),
      bg_effect: (['orbs', 'grid', 'particles', 'off'].includes(String(row.bg_effect))
        ? String(row.bg_effect)
        : 'orbs') as SiteSettings['bg_effect'],
      theme_preset: (['navy', 'emerald', 'indigo', 'teal', 'charcoal'].includes(String(row.theme_preset))
        ? String(row.theme_preset)
        : 'navy') as SiteSettings['theme_preset'],
      homepage_sections: safeJsonParse<HomepageSection[]>(
        row.homepage_sections_json as string,
        DEFAULT_SITE_SETTINGS.homepage_sections
      ),
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getSeoMeta(db?: D1Database, pageSlug = 'home'): Promise<SeoMeta> {
  const fallback = DEFAULT_SEO_META[pageSlug] ?? DEFAULT_SEO_META.home;
  if (!db) return fallback;
  try {
    const row = await db
      .prepare('SELECT * FROM seo_meta WHERE page_slug = ?')
      .bind(pageSlug)
      .first<Record<string, unknown>>();
    if (!row) return fallback;
    return {
      page_slug: String(row.page_slug),
      title: String(row.title ?? fallback.title),
      description: String(row.description ?? fallback.description),
      og_image: String(row.og_image ?? ''),
      is_published: Boolean(row.is_published ?? 1),
    };
  } catch {
    return fallback;
  }
}

export async function getAllSeoMeta(db?: D1Database): Promise<SeoMeta[]> {
  const defaults = Object.values(DEFAULT_SEO_META);
  if (!db) return defaults;
  try {
    const { results } = await db.prepare('SELECT * FROM seo_meta ORDER BY page_slug').all<Record<string, unknown>>();
    if (!results || results.length === 0) return defaults;
    return results.map((row) => ({
      page_slug: String(row.page_slug),
      title: String(row.title),
      description: String(row.description),
      og_image: String(row.og_image ?? ''),
      is_published: Boolean(row.is_published ?? 1),
    }));
  } catch {
    return defaults;
  }
}

export async function getExperiences(db?: D1Database, includeHidden = false): Promise<Experience[]> {
  if (!db) return DEFAULT_EXPERIENCES;
  try {
    const sql = includeHidden
      ? 'SELECT * FROM experiences ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM experiences WHERE is_published = 1 ORDER BY sort_order ASC, id ASC';
    let { results } = await db.prepare(sql).all<Record<string, unknown>>();
    if (!results) return DEFAULT_EXPERIENCES;

    // Auto-upgrade legacy single generic placeholder row OR sync Ecologic Furniture update to Shadail Technology
    if (
      results.length === 1 &&
      String(results[0].company) === 'Remote / International ERP Consulting & Product Teams'
    ) {
      await db.prepare('DELETE FROM experiences WHERE id = ?').bind(Number(results[0].id)).run();
      for (const exp of DEFAULT_EXPERIENCES) {
        await db
          .prepare(
            `INSERT INTO experiences (role, company, location, start_date, end_date, is_current, summary, highlights_json, odoo_versions, sort_order, is_published)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            exp.role,
            exp.company,
            exp.location,
            exp.start_date,
            exp.end_date,
            exp.is_current ? 1 : 0,
            exp.summary,
            JSON.stringify(exp.highlights),
            exp.odoo_versions,
            exp.sort_order,
            exp.is_published ? 1 : 0
          )
          .run();
      }
      ({ results } = await db.prepare(sql).all<Record<string, unknown>>());
    } else {
      const shadail = results.find((r) => String(r.company) === 'Shadail Technology Pvt Ltd');
      if (shadail && !String(shadail.highlights_json || '').includes('Ecologic Furniture')) {
        const updated = DEFAULT_EXPERIENCES.find((e) => e.company === 'Shadail Technology Pvt Ltd')!;
        await db
          .prepare('UPDATE experiences SET highlights_json = ?, odoo_versions = ? WHERE id = ?')
          .bind(JSON.stringify(updated.highlights), updated.odoo_versions, Number(shadail.id))
          .run();
        ({ results } = await db.prepare(sql).all<Record<string, unknown>>());
      }

      const karimi2026 = results.find(
        (r) => String(r.company).toLowerCase().includes('karimi infotech') && String(r.start_date) === 'Oct 2026'
      );
      if (!karimi2026) {
        const exp2026 = DEFAULT_EXPERIENCES[0];
        await db
          .prepare(
            `INSERT INTO experiences (role, company, location, start_date, end_date, is_current, summary, highlights_json, odoo_versions, sort_order, is_published)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            exp2026.role,
            exp2026.company,
            exp2026.location,
            exp2026.start_date,
            exp2026.end_date,
            1,
            exp2026.summary,
            JSON.stringify(exp2026.highlights),
            exp2026.odoo_versions,
            0,
            1
          )
          .run();
        const oldKarimi = results.find((r) => String(r.company) === 'Karimi Infotect');
        if (oldKarimi) {
          const updatedOld = DEFAULT_EXPERIENCES.find(
            (e) => e.company === 'Karimi Infotech' && e.start_date === 'May 2023'
          )!;
          await db
            .prepare('UPDATE experiences SET company = ?, summary = ?, highlights_json = ?, odoo_versions = ? WHERE id = ?')
            .bind(
              updatedOld.company,
              updatedOld.summary,
              JSON.stringify(updatedOld.highlights),
              updatedOld.odoo_versions,
              Number(oldKarimi.id)
            )
            .run();
        }
        ({ results } = await db.prepare(sql).all<Record<string, unknown>>());
      }
    }

    return results.map((r) => ({
      id: Number(r.id),
      role: String(r.role),
      company: String(r.company),
      location: String(r.location ?? ''),
      start_date: String(r.start_date ?? ''),
      end_date: String(r.end_date ?? ''),
      is_current: Boolean(r.is_current),
      summary: String(r.summary ?? ''),
      highlights: safeJsonParse<string[]>(r.highlights_json as string, []),
      odoo_versions: String(r.odoo_versions ?? ''),
      sort_order: Number(r.sort_order ?? 0),
      is_published: Boolean(r.is_published ?? 1),
    }));
  } catch {
    return DEFAULT_EXPERIENCES;
  }
}

export async function getSkills(db?: D1Database, includeHidden = false): Promise<Skill[]> {
  if (!db) return DEFAULT_SKILLS;
  try {
    const sql = includeHidden
      ? 'SELECT * FROM skills ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM skills WHERE is_published = 1 ORDER BY sort_order ASC, id ASC';
    const { results } = await db.prepare(sql).all<Record<string, unknown>>();
    if (!results) return DEFAULT_SKILLS;
    return results.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      category: String(r.category),
      proficiency: String(r.proficiency ?? 'Proficient'),
      years: String(r.years ?? ''),
      description: String(r.description ?? ''),
      sort_order: Number(r.sort_order ?? 0),
      is_published: Boolean(r.is_published ?? 1),
    }));
  } catch {
    return DEFAULT_SKILLS;
  }
}

function mapProject(r: Record<string, unknown>): Project {
  return {
    id: Number(r.id),
    slug: String(r.slug),
    title: String(r.title),
    subtitle: String(r.subtitle ?? ''),
    client_type: String(r.client_type ?? ''),
    odoo_version: String(r.odoo_version ?? ''),
    role: String(r.role ?? ''),
    summary: String(r.summary ?? ''),
    problem: String(r.problem ?? ''),
    contribution: String(r.contribution ?? ''),
    outcome: String(r.outcome ?? ''),
    technologies: safeJsonParse<string[]>(r.technologies_json as string, []),
    modules: safeJsonParse<string[]>(r.modules_json as string, []),
    image_url: String(r.image_url ?? ''),
    github_url: String(r.github_url ?? ''),
    featured: Boolean(r.featured),
    sort_order: Number(r.sort_order ?? 0),
    is_published: Boolean(r.is_published ?? 1),
  };
}

export async function getProjects(db?: D1Database, includeHidden = false): Promise<Project[]> {
  if (!db) return DEFAULT_PROJECTS;
  try {
    const sql = includeHidden
      ? 'SELECT * FROM projects ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM projects WHERE is_published = 1 ORDER BY sort_order ASC, id ASC';
    const { results } = await db.prepare(sql).all<Record<string, unknown>>();
    if (!results) return DEFAULT_PROJECTS;
    return results.map(mapProject);
  } catch {
    return DEFAULT_PROJECTS;
  }
}

export async function getProjectBySlug(
  db?: D1Database,
  slug?: string,
  includeHidden = false
): Promise<Project | null> {
  if (!slug) return null;
  if (!db) return DEFAULT_PROJECTS.find((p) => p.slug === slug) ?? null;
  try {
    const sql = includeHidden
      ? 'SELECT * FROM projects WHERE slug = ?'
      : 'SELECT * FROM projects WHERE slug = ? AND is_published = 1';
    const row = await db.prepare(sql).bind(slug).first<Record<string, unknown>>();
    if (!row) return null;
    return mapProject(row);
  } catch {
    return DEFAULT_PROJECTS.find((p) => p.slug === slug) ?? null;
  }
}

export async function getServices(db?: D1Database, includeHidden = false): Promise<Service[]> {
  if (!db) return DEFAULT_SERVICES;
  try {
    const sql = includeHidden
      ? 'SELECT * FROM services ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM services WHERE is_published = 1 ORDER BY sort_order ASC, id ASC';
    const { results } = await db.prepare(sql).all<Record<string, unknown>>();
    if (!results) return DEFAULT_SERVICES;
    return results.map((r) => ({
      id: Number(r.id),
      slug: String(r.slug),
      title: String(r.title),
      tagline: String(r.tagline ?? ''),
      description: String(r.description ?? ''),
      deliverables: safeJsonParse<string[]>(r.deliverables_json as string, []),
      icon: String(r.icon ?? 'code'),
      sort_order: Number(r.sort_order ?? 0),
      is_published: Boolean(r.is_published ?? 1),
    }));
  } catch {
    return DEFAULT_SERVICES;
  }
}

function mapArticle(r: Record<string, unknown>): Article {
  return {
    id: Number(r.id),
    slug: String(r.slug),
    title: String(r.title),
    excerpt: String(r.excerpt ?? ''),
    content: String(r.content ?? ''),
    tags: safeJsonParse<string[]>(r.tags_json as string, []),
    cover_image: String(r.cover_image ?? ''),
    published_at: String(r.published_at ?? ''),
    is_published: Boolean(r.is_published ?? 1),
    seo_title: String(r.seo_title ?? ''),
    seo_description: String(r.seo_description ?? ''),
  };
}

export async function getArticles(db?: D1Database, includeHidden = false): Promise<Article[]> {
  if (!db) return DEFAULT_ARTICLES;
  try {
    const sql = includeHidden
      ? 'SELECT * FROM articles ORDER BY published_at DESC, id DESC'
      : 'SELECT * FROM articles WHERE is_published = 1 ORDER BY published_at DESC, id DESC';
    let { results } = await db.prepare(sql).all<Record<string, unknown>>();
    if (!results) return DEFAULT_ARTICLES;

    // Auto-seed new company-based articles if fewer than total default articles exist
    if (results.length < DEFAULT_ARTICLES.length) {
      for (const art of DEFAULT_ARTICLES) {
        await db
          .prepare(
            `INSERT OR IGNORE INTO articles (slug, title, excerpt, content, tags_json, cover_image, published_at, is_published, seo_title, seo_description)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            art.slug,
            art.title,
            art.excerpt,
            art.content,
            JSON.stringify(art.tags),
            art.cover_image,
            art.published_at,
            art.is_published ? 1 : 0,
            art.seo_title,
            art.seo_description
          )
          .run();
      }
      ({ results } = await db.prepare(sql).all<Record<string, unknown>>());
    }

    return results.map(mapArticle);
  } catch {
    return DEFAULT_ARTICLES;
  }
}

export async function getArticleBySlug(
  db?: D1Database,
  slug?: string,
  includeHidden = false
): Promise<Article | null> {
  if (!slug) return null;
  if (!db) return DEFAULT_ARTICLES.find((a) => a.slug === slug) ?? null;
  try {
    const sql = includeHidden
      ? 'SELECT * FROM articles WHERE slug = ?'
      : 'SELECT * FROM articles WHERE slug = ? AND is_published = 1';
    const row = await db.prepare(sql).bind(slug).first<Record<string, unknown>>();
    if (!row) return null;
    return mapArticle(row);
  } catch {
    return DEFAULT_ARTICLES.find((a) => a.slug === slug) ?? null;
  }
}

export async function getContactMessages(db?: D1Database): Promise<ContactMessage[]> {
  if (!db) return [];
  try {
    const { results } = await db
      .prepare('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC LIMIT 100')
      .all<Record<string, unknown>>();
    if (!results) return [];
    return results.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      company: String(r.company ?? ''),
      subject: String(r.subject ?? ''),
      message: String(r.message),
      created_at: String(r.created_at),
      is_read: Boolean(r.is_read),
    }));
  } catch {
    return [];
  }
}

export async function getMediaAsset(
  db?: D1Database,
  assetKey?: string
): Promise<{
  filename: string;
  content_type: string;
  data_base64: string;
  size_bytes: number;
  updated_at: string;
} | null> {
  if (!db || !assetKey) return null;
  try {
    const row = await db
      .prepare('SELECT * FROM media_assets WHERE asset_key = ?')
      .bind(assetKey)
      .first<Record<string, unknown>>();
    if (!row) return null;
    return {
      filename: String(row.filename),
      content_type: String(row.content_type),
      data_base64: String(row.data_base64),
      size_bytes: Number(row.size_bytes),
      updated_at: String(row.updated_at),
    };
  } catch {
    return null;
  }
}

export async function ensureEnhancementTables(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS profile_reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        author_name TEXT NOT NULL,
        author_role TEXT NOT NULL DEFAULT '',
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment TEXT NOT NULL,
        is_approved INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      )`
    )
    .run();
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS company_logos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_name TEXT NOT NULL,
        logo_url TEXT NOT NULL,
        website_url TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_published INTEGER NOT NULL DEFAULT 1
      )`
    )
    .run();
}

export async function getProfileReviews(db?: D1Database, includeUnapproved = false): Promise<ProfileReview[]> {
  if (!db) return [];
  try {
    const sql = includeUnapproved
      ? 'SELECT * FROM profile_reviews ORDER BY created_at DESC, id DESC'
      : 'SELECT * FROM profile_reviews WHERE is_approved = 1 ORDER BY created_at DESC, id DESC';
    const { results } = await db.prepare(sql).all<Record<string, unknown>>();
    if (!results) return [];
    return results.map((r) => ({
      id: Number(r.id),
      author_name: String(r.author_name),
      author_role: String(r.author_role ?? ''),
      rating: Number(r.rating),
      comment: String(r.comment),
      is_approved: Boolean(r.is_approved),
      created_at: String(r.created_at),
    }));
  } catch {
    return [];
  }
}

export async function getProfileRatingStats(db?: D1Database): Promise<{ total: number; avg: string | null }> {
  if (!db) return { total: 0, avg: null };
  try {
    const row = await db
      .prepare('SELECT COUNT(*) AS total, AVG(rating) AS avg_rating FROM profile_reviews WHERE is_approved = 1')
      .first<Record<string, unknown>>();
    const total = Number(row?.total ?? 0);
    const avg = total > 0 && row?.avg_rating != null ? Number(row.avg_rating).toFixed(1) : null;
    return { total, avg };
  } catch {
    return { total: 0, avg: null };
  }
}

export async function getCompanyLogos(db?: D1Database, includeHidden = false): Promise<CompanyLogo[]> {
  if (!db) return [];
  try {
    const sql = includeHidden
      ? 'SELECT * FROM company_logos ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM company_logos WHERE is_published = 1 ORDER BY sort_order ASC, id ASC';
    const { results } = await db.prepare(sql).all<Record<string, unknown>>();
    if (!results) return [];
    return results.map((r) => ({
      id: Number(r.id),
      company_name: String(r.company_name),
      logo_url: String(r.logo_url),
      website_url: String(r.website_url ?? ''),
      sort_order: Number(r.sort_order ?? 0),
      is_published: Boolean(r.is_published ?? 1),
    }));
  } catch {
    return [];
  }
}
