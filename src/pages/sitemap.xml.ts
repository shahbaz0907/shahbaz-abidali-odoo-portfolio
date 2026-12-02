import type { APIRoute } from 'astro';
import { getCfEnv } from '../lib/env';
import { getProjects, getArticles } from '../lib/db';

export const GET: APIRoute = async ({ url }) => {
  const origin = url.origin;
  const db = getCfEnv().DB;
  const [projects, articles] = await Promise.all([
    getProjects(db),
    getArticles(db),
  ]);

  const staticRoutes = [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/about', priority: '0.9', changefreq: 'monthly' },
    { path: '/experience', priority: '0.9', changefreq: 'monthly' },
    { path: '/skills', priority: '0.8', changefreq: 'monthly' },
    { path: '/odoo-expertise', priority: '0.9', changefreq: 'monthly' },
    { path: '/projects', priority: '0.9', changefreq: 'weekly' },
    { path: '/services', priority: '0.9', changefreq: 'monthly' },
    { path: '/github', priority: '0.7', changefreq: 'weekly' },
    { path: '/resume', priority: '0.8', changefreq: 'monthly' },
    { path: '/blog', priority: '0.9', changefreq: 'weekly' },
    { path: '/ratings', priority: '0.8', changefreq: 'weekly' },
    { path: '/contact', priority: '0.8', changefreq: 'monthly' },
    { path: '/privacy-policy', priority: '0.3', changefreq: 'yearly' },
  ];

  const today = new Date().toISOString().slice(0, 10);

  const urls = [
    ...staticRoutes.map(
      (r) => `  <url>
    <loc>${origin}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    ),
    ...projects.map(
      (p) => `  <url>
    <loc>${origin}/projects/${p.slug}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`
    ),
    ...articles.map(
      (a) => `  <url>
    <loc>${origin}/blog/${a.slug}</loc>
    <lastmod>${a.published_at || today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
