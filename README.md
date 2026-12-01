# Shahbaz Abidali — Senior Odoo Developer Portfolio (100% Free Cloudflare Architecture)

A modern, full-stack, editable professional portfolio and CMS for **Shahbaz Abidali** (Senior Odoo Developer | ERP Technical Lead | Python Developer), engineered to run at **₹0 / $0 total cost** on Cloudflare's Free Plan.

## Technology Stack

- **Framework:** [Astro](https://astro.build/) (Server-Side Rendered via `@astrojs/cloudflare`)
- **Styling:** Tailwind CSS v4
- **Database & Media Storage:** Cloudflare D1 (SQLite at the edge — no credit card required)
- **Authentication:** GitHub OAuth 2.0 + HMAC-SHA256 signed `HttpOnly` session cookies (with optional `ADMIN_ACCESS_TOKEN` fallback)
- **Hosting & Edge Functions:** Cloudflare Pages + Pages Functions (`shahbaz-abidali.pages.dev`)
- **Markdown Rendering:** `marked`

## Architecture Overview

1. **Public SSR Pages (12+ routes):** All pages (`/`, `/about`, `/experience`, `/skills`, `/odoo-expertise`, `/projects`, `/projects/[slug]`, `/services`, `/github`, `/resume`, `/blog`, `/blog/[slug]`, `/contact`, `/privacy-policy`) render server-side with dynamic SEO metadata and content queried from Cloudflare D1, with resilient fallback defaults.
2. **Admin CMS (`/admin`):** Protected behind `/admin/login` using GitHub OAuth restricted to `ALLOWED_GITHUB_USERNAME` (`shahbaz0907`). Supports editing profile/contact/socials, reordering/toggling homepage sections, CRUD for projects, experience, skills, services, blog articles, SEO metadata, contact inbox, and uploading replacement Resume PDFs into D1.
3. **Zero-Cost Odoo 20 Evaluation:** A dedicated free-hosting evaluation confirmed that no currently available zero-cost, no-credit-card hosting provider reliably supports Odoo 20 Community Edition + PostgreSQL + persistent filestore + background workers without trial expiration or sleep/ephemeral storage limits. Therefore, the complete portfolio CMS is implemented on Cloudflare Pages + D1.

## Cloudflare Free-Plan Limitations

- **Cloudflare Pages:** Unlimited static requests, 500 builds/month, 1 concurrent build, 20,000 files/project, 25 MiB max file size.
- **Cloudflare Workers / Pages Functions:** 100,000 requests/day, 10 ms CPU time/invocation, 128 MB memory.
- **Cloudflare D1:** 5 GB storage, 5M rows read/day, 100k rows written/day, up to 10 databases.
- **Uploaded Assets:** Stored in D1 `media_assets` (capped at 1.5 MB per file) so Cloudflare R2 (which requires a payment method on file) is not needed.

## Folder Structure

```text
├── migrations/
│   └── 0001_initial.sql          # D1 schema & verified initial seed data
├── public/
│   ├── favicon.svg               # Custom SA monogram favicon
│   ├── images/                   # Custom architectural SVG project visuals
│   └── resume/                   # Default ATS-friendly PDF resume
├── src/
│   ├── layouts/BaseLayout.astro  # Responsive layout, SEO/OG tags, header/footer
│   ├── lib/
│   │   ├── auth.ts               # HMAC-SHA256 cookie signing & GitHub OAuth helpers
│   │   ├── db.ts                 # Cloudflare D1 data layer with safe fallbacks
│   │   ├── defaults.ts           # Verified default portfolio content
│   │   └── types.ts              # TypeScript interfaces
│   ├── pages/
│   │   ├── admin/                # Protected Admin CMS & login
│   │   ├── api/                  # Auth, Contact, Resume, Media & Admin CRUD APIs
│   │   ├── blog/                 # Blog index & dynamic Markdown article pages
│   │   ├── projects/             # Case studies index & dynamic project pages
│   │   └── *.astro               # All public portfolio pages
│   └── styles/global.css         # Tailwind CSS & prose styles
├── .env.example                  # Documented environment variables (no secrets)
├── astro.config.mjs              # Astro + Cloudflare SSR configuration
└── wrangler.toml                 # Cloudflare Pages & D1 binding configuration
```

## Environment Variables & Secrets

Configure these in **Cloudflare Pages → Settings → Environment variables** (Production & Preview):

| Variable | Type | Description |
| --- | --- | --- |
| `GITHUB_CLIENT_ID` | Plain / Secret | GitHub OAuth App Client ID |
| `GITHUB_CLIENT_SECRET` | Secret | GitHub OAuth App Client Secret |
| `ALLOWED_GITHUB_USERNAME` | Plain | GitHub username allowed to access `/admin` (e.g. `shahbaz0907`) |
| `SESSION_SECRET` | Secret | Random 32+ character string for HMAC-SHA256 cookie signing |
| `ADMIN_ACCESS_TOKEN` | Secret (Optional) | Optional fallback token if GitHub OAuth is not yet configured |

## Deployment Instructions (Cloudflare Pages + D1)

1. **Authenticate Wrangler:**
   ```bash
   npx wrangler login
   ```
2. **Create Free D1 Database & Apply Schema:**
   ```bash
   npx wrangler d1 create shahbaz_portfolio_db
   # Update database_id in wrangler.toml with the returned ID
   npx wrangler d1 execute shahbaz_portfolio_db --remote --file=./migrations/0001_initial.sql
   ```
3. **Create GitHub OAuth App:**
   - Go to GitHub → Settings → Developer settings → OAuth Apps → New OAuth App.
   - Homepage URL: `https://shahbaz-abidali.pages.dev`
   - Authorization callback URL: `https://shahbaz-abidali.pages.dev/api/auth/callback`
4. **Build & Deploy:**
   ```bash
   npm run build
   npx wrangler pages deploy dist --project-name=shahbaz-abidali
   ```
5. **Connect GitHub for Automatic Deployments:**
   - In Cloudflare Dashboard → Workers & Pages → `shahbaz-abidali` → Settings → Builds & deployments, connect `shahbaz0907/shahbaz-abidali-odoo-portfolio` (`npm run build`, output directory `dist`), bind D1 database as `DB`, and add the environment secrets above.

## Admin CMS Usage

1. Navigate to `/admin` (redirects to `/admin/login` if unauthenticated).
2. Sign in with GitHub (`@shahbaz0907`).
3. Use the tabs to edit Profile & Homepage Section ordering, Projects, Experience, Skills, Services, Blog Articles, Resume PDF, SEO metadata, and Contact Inbox.
4. Changes save directly to Cloudflare D1 and appear immediately on the live public site.
