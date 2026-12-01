-- Shahbaz Abidali Portfolio - Cloudflare D1 Schema & Initial Seed Data

CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL,
  headline TEXT NOT NULL,
  intro TEXT NOT NULL,
  about_content TEXT NOT NULL,
  years_experience TEXT NOT NULL,
  odoo_versions TEXT NOT NULL,
  location TEXT NOT NULL,
  work_preference TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  github_url TEXT NOT NULL,
  linkedin_url TEXT NOT NULL,
  resume_filename TEXT NOT NULL,
  homepage_sections_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS seo_meta (
  page_slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  og_image TEXT NOT NULL DEFAULT '',
  is_published INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS experiences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role TEXT NOT NULL,
  company TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  start_date TEXT NOT NULL DEFAULT '',
  end_date TEXT NOT NULL DEFAULT '',
  is_current INTEGER NOT NULL DEFAULT 0,
  summary TEXT NOT NULL,
  highlights_json TEXT NOT NULL DEFAULT '[]',
  odoo_versions TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  proficiency TEXT NOT NULL DEFAULT 'Proficient',
  years TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  client_type TEXT NOT NULL DEFAULT '',
  odoo_version TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL,
  problem TEXT NOT NULL DEFAULT '',
  contribution TEXT NOT NULL DEFAULT '',
  outcome TEXT NOT NULL DEFAULT '',
  technologies_json TEXT NOT NULL DEFAULT '[]',
  modules_json TEXT NOT NULL DEFAULT '[]',
  image_url TEXT NOT NULL DEFAULT '',
  github_url TEXT NOT NULL DEFAULT '',
  featured INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  tagline TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL,
  deliverables_json TEXT NOT NULL DEFAULT '[]',
  icon TEXT NOT NULL DEFAULT 'code',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  tags_json TEXT NOT NULL DEFAULT '[]',
  cover_image TEXT NOT NULL DEFAULT '',
  published_at TEXT NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 1,
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  created_at TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS media_assets (
  asset_key TEXT PRIMARY KEY,
  filename TEXT NOT NULL,
  content_type TEXT NOT NULL,
  data_base64 TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id TEXT PRIMARY KEY,
  github_username TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

-- Seed site_settings
INSERT OR IGNORE INTO site_settings (
  id, name, headline, intro, about_content, years_experience, odoo_versions,
  location, work_preference, email, phone, github_url, linkedin_url,
  resume_filename, homepage_sections_json, updated_at
) VALUES (
  1,
  'Shahbaz Abidali',
  'Senior Odoo Developer | ERP Technical Lead | Python Developer',
  'Approximately 8 years of hands-on experience designing, customizing, integrating, and maintaining Odoo ERP systems from Odoo 8 through Odoo 18, with active Odoo 19 migration and development exposure.',
  'I am a Senior Odoo Developer and ERP Technical Lead based in India, working with remote teams and international clients to build reliable, maintainable business systems on Odoo.\n\nOver approximately 8 years of Odoo development, I have worked across the full lifecycle of ERP implementation: custom module architecture, Python and PostgreSQL business logic, security rules, QWeb reporting, third-party REST APIs, payment gateways, shipping integrations, inventory operations, and version migrations.\n\nMy approach prioritizes clean, upgrade-safe Odoo ORM code, thorough debugging, and practical operational workflows that align directly with how businesses run day to day.',
  '~8 Years',
  'Odoo 8 – Odoo 18 (plus Odoo 19 exposure)',
  'India',
  'Remote (International Clients & Teams)',
  'dev.shahbazmomin70@gmail.com',
  '',
  'https://github.com/shahbaz0907',
  'https://www.linkedin.com/in/shahbaz-abidali-8ba572128/',
  'Shahbaz_Abidali_Odoo_Developer_Resume.pdf',
  '[{"id":"hero","label":"Hero & Introduction","visible":true},{"id":"stats","label":"Experience & Versions","visible":true},{"id":"skills","label":"Core Technical Skills","visible":true},{"id":"projects","label":"Selected Case Studies","visible":true},{"id":"services","label":"Services","visible":true},{"id":"cta","label":"Contact & Hire Me","visible":true}]',
  datetime('now')
);

-- Seed SEO Metadata
INSERT OR IGNORE INTO seo_meta (page_slug, title, description, is_published) VALUES
('home', 'Shahbaz Abidali | Senior Odoo Developer & ERP Technical Lead', 'Portfolio of Shahbaz Abidali — Senior Odoo Developer with ~8 years of experience across Odoo 8 to 19, Python, PostgreSQL, integrations, and ERP workflows.', 1),
('about', 'About Me | Shahbaz Abidali — Senior Odoo Developer', 'Learn about Shahbaz Abidali, an India-based Senior Odoo Developer and ERP Technical Lead available for remote international engagements.', 1),
('experience', 'Professional Experience | Shahbaz Abidali', 'Approximately 8 years of Odoo ERP development, module architecture, integrations, and migrations across Odoo 8 through Odoo 19.', 1),
('skills', 'Technical Skills | Shahbaz Abidali', 'Technical capabilities across Python, PostgreSQL, Odoo ORM, REST APIs, payment/shipping integrations, Docker, Linux, and Cloudflare.', 1),
('odoo-expertise', 'Odoo Expertise (v8–v19) | Shahbaz Abidali', 'Deep-dive into Odoo versions, functional domains, custom module architecture, migrations, and areas of continued growth.', 1),
('projects', 'Projects & Case Studies | Shahbaz Abidali', 'Case studies covering Odoo 18 Enterprise, Odoo 19 migrations, Hospital Management (Odoo 12), and Stock Allocation & Route Optimization.', 1),
('services', 'Odoo ERP Services | Shahbaz Abidali', 'Custom Odoo module development, third-party API integrations, Odoo migrations, optimization, and remote ERP technical leadership.', 1),
('github', 'GitHub & Open Source | Shahbaz Abidali', 'Public GitHub profile and open-source portfolio repositories by Shahbaz Abidali (@shahbaz0907).', 1),
('resume', 'Resume / Download CV | Shahbaz Abidali', 'View and download the ATS-friendly resume of Shahbaz Abidali, Senior Odoo Developer & ERP Technical Lead.', 1),
('blog', 'Technical Articles | Shahbaz Abidali', 'Practical notes and technical articles on Odoo development, migrations, integrations, and ERP architecture.', 1),
('contact', 'Contact & Hire Me | Shahbaz Abidali', 'Get in touch with Shahbaz Abidali for remote Senior Odoo Developer, ERP Technical Lead, or consulting engagements.', 1),
('privacy-policy', 'Privacy Policy | Shahbaz Abidali', 'Privacy policy for shahbaz-abidali.pages.dev covering contact form submissions and essential session cookies.', 1);

-- Seed Experiences (strictly verified facts, no invented employers/dates)
INSERT OR IGNORE INTO experiences (id, role, company, location, start_date, end_date, is_current, summary, highlights_json, odoo_versions, sort_order, is_published) VALUES
(1, 'Senior Odoo Developer & ERP Technical Lead', 'Remote / International ERP Consulting & Product Teams', 'India (Remote)', '2018 (Approx. 8 Years Experience)', 'Present', 1,
 'End-to-end Odoo ERP customization, technical leadership, third-party integrations, and migration support for eCommerce, distribution, healthcare, and logistics operations.',
 '["Architected and maintained custom Odoo modules using Python, PostgreSQL, XML, and QWeb across versions 8 through 18, with Odoo 19 migration exposure.","Built Authorize.Net (credit card & eCheck) payment workflows, EasyPost shipping & refund automation, and custom subscription/sales flows on Odoo 18 Enterprise.","Led Odoo 19 data preparation and migration support including product/variant imports, warehouse locations, and FIFO real-time inventory valuation.","Delivered Odoo 12 Community Hospital Management workflows covering OPD, admissions, lab/radiology reporting, nursing rosters, and WhatsApp notifications.","Administered Linux, Docker, reverse proxies, and Cloudflare deployments alongside Git-based release workflows."]',
 'Odoo 8 – Odoo 19', 1, 1);

-- Seed Skills
INSERT OR IGNORE INTO skills (id, name, category, proficiency, years, description, sort_order, is_published) VALUES
(1, 'Python & Odoo ORM', 'Odoo & ERP Core', 'Expert', '8 yrs', 'Models, computed/related fields, constraints, automated actions, and performance-conscious ORM queries.', 1, 1),
(2, 'Odoo Models, Views & Security', 'Odoo & ERP Core', 'Expert', '8 yrs', 'Form/tree/kanban/search views, XML inheritance, access rights (ir.model.access), and multi-company record rules.', 2, 1),
(3, 'QWeb Reports & Templates', 'Odoo & ERP Core', 'Advanced', '8 yrs', 'Custom PDF reports, invoices, packing slips, diagnostic reports, and portal templates.', 3, 1),
(4, 'PostgreSQL', 'Backend & Database', 'Advanced', '8 yrs', 'Schema design, query analysis, indexing, data cleanup, and migration SQL scripts.', 4, 1),
(5, 'Sales, Purchase, Inventory & Subscriptions', 'Functional Domains', 'Advanced', '8 yrs', 'Order-to-cash, stock picking carts, warehouse locations, FIFO/real-time valuation, and recurring subscriptions.', 5, 1),
(6, 'REST APIs & Webhooks', 'Integrations & APIs', 'Advanced', '7+ yrs', 'Bi-directional REST integrations, webhook handlers, authentication flows, and error recovery.', 6, 1),
(7, 'Payment & Shipping Integrations', 'Integrations & APIs', 'Advanced', '6+ yrs', 'Authorize.Net (credit card & eCheck), EasyPost shipping rates, label workflows, and automated shipment refunds.', 7, 1),
(8, 'Odoo Migration & Debugging', 'Odoo & ERP Core', 'Advanced', '7+ yrs', 'Data preparation, variant/stock imports, module upgrades, and production troubleshooting.', 8, 1),
(9, 'Git, GitHub & Docker', 'DevOps & Infrastructure', 'Advanced', '7+ yrs', 'Branching workflows, containerized Odoo environments, and reproducible deployments.', 9, 1),
(10, 'Linux, Cloudflare & Reverse Proxies', 'DevOps & Infrastructure', 'Proficient', '6+ yrs', 'Server administration, Nginx/reverse proxy routing, SSL/TLS, and Cloudflare DNS/Pages/Workers.', 10, 1),
(11, 'HTML, CSS & JavaScript', 'Frontend & Web', 'Proficient', '7+ yrs', 'Web templates, interactive forms, and client-side enhancements.', 11, 1),
(12, 'Odoo JavaScript / OWL Framework', 'Areas of Continued Development', 'Developing', 'Ongoing', 'Actively deepening proficiency in modern OWL components and Odoo frontend client actions.', 12, 1),
(13, 'Advanced Accounting Workflows', 'Areas of Continued Development', 'Developing', 'Ongoing', 'Expanding deeper expertise in complex multi-jurisdiction accounting and financial reconciliation.', 13, 1);

-- Seed Projects (4 verified case studies)
INSERT OR IGNORE INTO projects (
  id, slug, title, subtitle, client_type, odoo_version, role, summary,
  problem, contribution, outcome, technologies_json, modules_json, image_url, github_url, featured, sort_order, is_published
) VALUES
(1, 'natures-warehouse-odoo-18',
 'Nature''s Warehouse — Odoo 18 Enterprise',
 'Custom sales, Authorize.Net payments, EasyPost shipping refunds, subscriptions, and warehouse pick carts',
 'eCommerce & Distribution',
 'Odoo 18 Enterprise',
 'Senior Odoo Developer',
 'Comprehensive Odoo 18 Enterprise customization covering custom payment authorization flows, recurring subscriptions, warehouse pick-cart operations, gift cards/rewards, and automated EasyPost shipment refunds.',
 'Standard out-of-the-box sales, subscription, and shipping workflows did not support the client''s specific Authorize.Net credit card and eCheck payment rules, warehouse pick-cart fulfillment steps, loyalty rewards, or automated refund handling upon shipment cancellation.',
 'Designed and implemented modular Odoo 18 customizations including custom sales authorization flows (sale_auth_flow), subscription sales extensions (sale_subscription_custom_sale), warehouse pick-cart operations (stock_pick_cart), gift card and rewards logic (nature_giftcards_rewards), and EasyPost refund automation on cancellation (easypost_refund_on_cancel).',
 'Streamlined order-to-fulfillment operations with reliable Authorize.Net payment processing, reduced manual intervention on canceled EasyPost shipments, and unified subscription and reward workflows inside Odoo 18 Enterprise.',
 '["Odoo 18 Enterprise","Python","PostgreSQL","Odoo ORM","Authorize.Net","EasyPost API","XML / QWeb"]',
 '["sale_auth_flow","sale_subscription_custom_sale","stock_pick_cart","nature_giftcards_rewards","easypost_refund_on_cancel"]',
 '/images/project-ecommerce.svg', '', 1, 1, 1),

(2, 'ecologic-odoo-19-migration',
 'Ecologic — Odoo 19 Migration & Inventory Valuation',
 'Migration preparation, product variant imports, warehouse structuring, and FIFO real-time valuation setup',
 'Sustainability & Retail',
 'Odoo 19',
 'Odoo Migration & Data Specialist',
 'Structured Odoo 19 migration and data preparation project focused on clean product/variant imports, warehouse and stock location hierarchies, and FIFO real-time inventory valuation.',
 'Legacy product, variant, and stock data required thorough cleanup and restructuring before entering Odoo 19, alongside accurate configuration of warehouse locations and FIFO real-time inventory valuation rules.',
 'Executed data cleanup and migration preparation scripts, structured product templates and product variants for import, mapped stock locations and warehouse configurations, and assisted with FIFO and real-time inventory valuation setup in Odoo 19.',
 'Delivered clean, validated master data and properly configured warehouse and valuation structures ready for Odoo 19 operations.',
 '["Odoo 19","Python","PostgreSQL","Inventory Valuation (FIFO)","Data Migration"]',
 '["Product & Variant Imports","Stock Locations & Warehouses","FIFO & Real-Time Valuation"]',
 '/images/project-migration.svg', '', 1, 2, 1),

(3, 'sihdc-hospital-management',
 'SIHDC — Hospital Management System',
 'End-to-end hospital operations on Odoo 12 Community with OPD, diagnostics, nursing rosters, and WhatsApp alerts',
 'Healthcare / Hospital',
 'Odoo 12 Community',
 'Odoo Developer',
 'Full-featured Hospital Management System customization on Odoo 12 Community covering outpatient/inpatient workflows, diagnostics, nursing duty rosters, patient payments, and WhatsApp notifications.',
 'The hospital needed a unified ERP system to coordinate outpatient department (OPD) visits, patient admissions, laboratory and radiology reporting, nursing shift rosters, billing, and timely patient/staff communication.',
 'Customized Odoo 12 Community with dedicated models, access rights, and QWeb diagnostic reports for OPD and admissions, lab and radiology workflows, nursing duty rosters, patient payment tracking, internal notifications, and WhatsApp integration.',
 'Centralized clinical and administrative hospital workflows into a single Odoo platform, improving visibility across departments and automating patient/internal notifications.',
 '["Odoo 12 Community","Python","PostgreSQL","QWeb Reports","WhatsApp Integration","Access Rights & Record Rules"]',
 '["OPD & Admissions","Laboratory & Radiology","Nursing Duty Roster","Patient Payments & WhatsApp Alerts"]',
 '/images/project-hospital.svg', '', 1, 3, 1),

(4, 'odoo-19-stock-allocation-routing',
 'Odoo 19 Stock Allocation & Route Optimization',
 'Stock allocation planning and map-based delivery route optimization concepts',
 'Logistics & Distribution',
 'Odoo 19',
 'Senior Odoo Developer',
 'Operational workflow design and technical implementation for stock allocation planning and delivery route optimization using map-based integration concepts.',
 'Dispatch teams needed better alignment between available warehouse stock allocation and multi-stop delivery route planning to reduce fulfillment delays and manual dispatch overhead.',
 'Designed stock allocation planning logic and delivery route planning workflows, exploring map-based integration concepts with Google Maps and Mapbox APIs to support route visualization and operational efficiency.',
 'Improved dispatch planning clarity by connecting inventory allocation directly with structured delivery routing workflows.',
 '["Odoo 19","Python","PostgreSQL","Stock Allocation","Google Maps / Mapbox Concepts"]',
 '["Stock Allocation Planning","Delivery Route Planning","Map Integration Concepts"]',
 '/images/project-routing.svg', '', 1, 4, 1);

-- Seed Services
INSERT OR IGNORE INTO services (id, slug, title, tagline, description, deliverables_json, icon, sort_order, is_published) VALUES
(1, 'custom-odoo-development', 'Custom Odoo Module Development', 'Upgrade-safe Python & ORM extensions tailored to your business',
 'Design and development of clean, modular Odoo applications across Community and Enterprise editions (Odoo 8–19), adhering to Odoo ORM conventions and strict security rules.',
 '["Custom models, views, wizards & QWeb reports","Access rights (ACL) & multi-company record rules","Automated actions, cron jobs & workflow logic","Code reviews & technical documentation"]',
 'layers', 1, 1),
(2, 'third-party-integrations', 'Payment, Shipping & REST API Integrations', 'Connect Odoo seamlessly with external platforms and gateways',
 'Reliable bi-directional integrations with payment processors, shipping aggregators, messaging platforms, and external SaaS APIs.',
 '["Authorize.Net (credit card & eCheck) payment flows","EasyPost shipping rates, labels & refund automation","WhatsApp & webhook notification pipelines","Custom REST API endpoints & sync jobs"]',
 'plug', 2, 1),
(3, 'odoo-migrations-optimization', 'Odoo Migrations & Data Preparation', 'Clean data transitions and version upgrade support',
 'Structured migration planning, master data cleanup, product/variant imports, and warehouse/inventory valuation setup for smoother Odoo version transitions.',
 '["Product, variant & stock data cleanup","Warehouse & stock location mapping","FIFO & real-time inventory valuation setup","Post-migration debugging & performance tuning"]',
 'refresh', 3, 1),
(4, 'erp-technical-leadership', 'Remote ERP Technical Leadership & Support', 'Hands-on technical ownership for international teams',
 'Long-term or project-based remote technical leadership, sprint planning, architecture guidance, and production issue resolution.',
 '["Technical architecture & module scoping","Git workflow & Docker/Linux deployment setup","Cloudflare & reverse proxy configuration","Ongoing maintenance & bug resolution"]',
 'shield', 4, 1);

-- Seed Initial Technical Articles
INSERT OR IGNORE INTO articles (id, slug, title, excerpt, content, tags_json, published_at, is_published, seo_title, seo_description) VALUES
(1, 'designing-upgrade-safe-odoo-modules',
 'Designing Upgrade-Safe Custom Odoo Modules Across Versions 8 to 19',
 'Practical lessons from ~8 years of maintaining Odoo customizations: keeping business logic modular, respecting ORM patterns, and avoiding brittle overrides.',
 '## Why Upgrade-Safety Matters\n\nAcross Odoo 8 through Odoo 19, the core ORM patterns have remained remarkably consistent, yet poorly structured customizations can turn every version upgrade into a rewrite.\n\n### Key Principles I Follow\n\n1. **Inherit cleanly, never duplicate core methods** — Use `super()` and targeted helper methods rather than copying entire core functions.\n2. **Keep integration logic decoupled** — Isolate external API clients (such as Authorize.Net or EasyPost) in dedicated service helpers so business models stay readable and testable.\n3. **Explicit security from day one** — Define `ir.model.access.csv` and `ir.rule` records alongside every new model.\n4. **Lean XML XPaths** — Target stable `name` attributes in views rather than positional indices.',
 '["Odoo","Architecture","Python","Best Practices"]',
 '2026-11-15', 1,
 'Designing Upgrade-Safe Custom Odoo Modules | Shahbaz Abidali',
 'Practical lessons on keeping Odoo customizations modular and upgrade-safe across Odoo 8 to 19.'),

(2, 'automating-easypost-refunds-on-cancel',
 'Automating Shipping Refunds on Order Cancellation in Odoo 18',
 'Architectural notes on coupling Odoo delivery cancellations with EasyPost shipment refund workflows without blocking user operations.',
 '## Handling Cancellations Gracefully\n\nWhen a customer or operations team cancels a confirmed order or picking in Odoo, unshipped carrier labels often remain billed unless explicitly voided.\n\n### Implementation Pattern\n\n- **Idempotency first**: Track carrier shipment IDs and refund states on the picking/carrier record so retries never double-refund.\n- **Clear chatter audit trail**: Log API responses and refund confirmations directly in `mail.thread` for operations visibility.\n- **Graceful error handling**: Surface actionable warnings when a label has already entered transit and cannot be voided.',
 '["Odoo 18","EasyPost","Shipping","Integrations"]',
 '2026-11-22', 1,
 'Automating Shipping Refunds on Order Cancellation in Odoo 18',
 'How to couple Odoo delivery cancellations with EasyPost shipment refund workflows reliably.');
