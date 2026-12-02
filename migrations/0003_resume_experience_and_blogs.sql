-- Sync verified company-wise experiences & technical blog articles from updated resume

DELETE FROM experiences;

INSERT INTO experiences (id, role, company, location, start_date, end_date, is_current, summary, highlights_json, odoo_versions, sort_order, is_published) VALUES
(1, 'Senior Odoo Developer', 'Shadail Technology Pvt Ltd', 'Remote | Full-time', 'Aug 2025', 'Present', 1,
 'Partnering with a US-based client to architect custom payment gateway integrations, automated carrier selection, EasyPost reverse logistics, and Odoo App Store modules.',
 '["Designed custom third-party payment gateway integrations (Authorize.Net Credit Card & eCheck) and customized Sales and Purchase workflows based on direct client requirements.","Built a delivery-tracking feature that automatically evaluates shipping carriers by parcel weight and dimensions and selects the lowest-cost option.","Customized discount, gift card, rewards, and coupon systems to align with client-specific promotional rules.","Developed an EasyPost auto-refund-on-cancel module (easypost_refund_on_cancel) to generate return slips and manage reverse logistics for order cancellations.","Built featured modules published on the Odoo App Store."]',
 'Odoo 18 Enterprise', 1, 1),

(2, 'Senior Odoo Developer (Healthcare) — Permanent Community Service', 'Syeda ItratFatema Hospital and Diagnostic Centre', 'Daman, India | Permanent (Serving the Community)', 'Jan 2019', 'Present', 1,
 'Permanent community-service role dedicated to serving the local community for a good purpose through reliable healthcare ERP technology.',
 '["Led requirement gathering, system design, and ongoing development of a comprehensive Hospital Management System (HMS) on Odoo Community.","Implemented OPD, patient admission, appointment scheduling, laboratory and radiology diagnostic reporting, nursing duty rosters, billing, inventory, and medical records.","Integrated patient payment workflows, internal staff notifications, and WhatsApp alerts to streamline patient care and reduce administrative overhead.","Delivered and maintained the HMS within projected timelines and budget as a long-term commitment to community healthcare."]',
 'Odoo 12 Community', 2, 1),

(3, 'Senior Odoo Developer', 'Quantified-Ante', 'Remote | Full-time', 'May 2025', 'Jul 2025', 0,
 'Collaborated with US and Europe sales teams to consolidate multi-channel marketing leads and power subscription conversion workflows.',
 '["Collaborated with US and Europe sales teams to identify, evaluate, and enhance qualified sales leads from affiliate marketing channels, Discord, and Upfluence.","Built API integrations to fetch and consolidate partner and member data, enabling high-quality lead generation and actionable sales insights.","Supported the full sales funnel from lead nurturing to subscription conversion, driving new member growth on the trading platform."]',
 'Odoo 17 / 18', 3, 1),

(4, 'Odoo Technical Lead', 'Floweazy Softwares Ltd', 'India | Freelance', 'Sep 2024', 'Apr 2025', 0,
 'Led project demonstrations, cross-functional SDLC delivery, intern mentorship, and end-to-end Odoo implementations.',
 '["Led project demonstrations and guided a cross-functional team through the full SDLC from requirements gathering to deployment.","Conducted training and mentorship programs for interns, improving technical proficiency and onboarding into active projects.","Munico Foods: delivered a customized ERP website with integrated Sales, Purchase, Accounting, and Inventory modules.","Exela Facility Management: designed a multi-vendor service request system with dynamic payment processing, custom approval workflows, and enhanced customer/vendor registration."]',
 'Odoo 16 / 17', 4, 1),

(5, 'Sr. Odoo Developer', 'Karimi Infotect', 'India | Part-time', 'May 2023', 'Aug 2024', 0,
 'Architected a multi-company Odoo environment supporting diverse academic and operational programs across a multi-campus organization.',
 '["Developed and implemented a multi-company Odoo environment supporting operations across multiple campuses.","Customized modules for Campus Management, Financial Management, HR, Inventory & Procurement, and Student/Program Management.","Monitored and optimized system performance to ensure reliable multi-campus operations."]',
 'Odoo 15 / 16', 5, 1),

(6, 'Sr. Odoo Developer', 'FingertipIt Solutions', 'India', 'Jun 2022', 'Sep 2022', 0,
 'Collaborated with cross-functional engineering teams on rapid application delivery and production root-cause troubleshooting.',
 '["Collaborated with cross-functional teams to develop Odoo applications and meet strict project deadlines.","Participated in deep troubleshooting efforts, isolating root causes and implementing effective fixes quickly."]',
 'Odoo 14 / 15', 6, 1),

(7, 'Odoo Developer', 'Bista Solutions', 'Mumbai, Maharashtra | Full-time', 'Jan 2016', 'Mar 2019', 0,
 'Led end-to-end Odoo ERP implementations (v9 & v10) across manufacturing, HR, eCommerce, and multi-tenant SaaS environments.',
 '["Allied Metals (Odoo v9 Enterprise): customized Manufacturing and Purchase modules, built a tailored Quality Control module, custom reports, and warehouse barcode integration.","Tamkeen (Odoo v10): built a custom Employee Appraisal module, Excel performance reports, and an employee dashboard for tasks, leave records, payslips, and approvals.","IC Intracom (Odoo v9): customized website branding, product features, and report templates for marketing and analytics.","Tamkeen Cloud & Mint (Odoo v9/v10): implemented and customized multi-tenant SaaS environments with tailored website UI/UX."]',
 'Odoo 9 – Odoo 10', 7, 1);

INSERT OR IGNORE INTO articles (slug, title, excerpt, content, tags_json, published_at, is_published, seo_title, seo_description) VALUES
('cheapest-carrier-selection-weight-dimensions-odoo',
 'Automated Carrier Rate Evaluation by Parcel Weight & Dimensions in Odoo 18',
 'How we built a delivery-tracking and carrier-selection engine at Shadail Technology that evaluates parcel weight and dimensions to pick the lowest-cost shipping option.',
 '## The Shipping Cost Challenge\n\nFor high-volume US eCommerce and distribution operations, manually comparing carrier rates across parcels wastes fulfillment time and inflates shipping spend.\n\n### Technical Approach\n\n1. **Parcel Dimension & Weight Aggregation:** Calculate total package weight and dimensional volume directly from Odoo stock picking lines.\n2. **Multi-Carrier Rate Lookup:** Query carrier APIs cleanly inside a decoupled service layer.\n3. **Lowest-Cost Auto-Selection:** Rank valid carrier services by rate and transit constraints, selecting the optimal option automatically before label generation.\n4. **Tracking & Audit Trail:** Store tracking numbers and rate comparisons on the delivery order for full operational transparency.',
 '["Odoo 18","Shipping","Shadail Technology","Python"]',
 '2026-10-12', 1,
 'Automated Carrier Rate Evaluation in Odoo 18 | Shahbaz Abidali',
 'Evaluating shipping carriers by parcel weight and dimensions in Odoo 18 Enterprise.'),

('hospital-management-system-community-service-odoo',
 'Building a Long-Term Hospital Management System on Odoo Community for Community Service',
 'Reflections and technical architecture behind maintaining the Syeda ItratFatema Hospital and Diagnostic Centre ERP system since 2019.',
 '## Technology Serving the Community\n\nSince January 2019, serving **Syeda ItratFatema Hospital and Diagnostic Centre** has been my permanent community-service commitment — applying ERP engineering to make healthcare operations smoother and more accessible.\n\n### Core Workflows Covered\n\n- **OPD & Patient Admissions:** Unified registration, visit tracking, and ward management.\n- **Laboratory & Radiology Reporting:** Diagnostic test orders with clean QWeb PDF reports.\n- **Nursing Duty Roster:** Shift scheduling and internal coordination.\n- **Billing, Inventory & WhatsApp Alerts:** Streamlined patient payments and automated notifications that reduce administrative overhead.',
 '["Odoo 12","Healthcare","Community Service","QWeb","WhatsApp"]',
 '2026-09-25', 1,
 'Hospital Management System on Odoo Community | Shahbaz Abidali',
 'How Odoo Community powers OPD, diagnostics, nursing rosters, and billing for Syeda ItratFatema Hospital.'),

('multi-vendor-service-requests-dynamic-payments-odoo',
 'Designing Multi-Vendor Service Workflows & Dynamic Approvals in Odoo',
 'Architectural notes from leading Floweazy Softwares projects including Exela Facility Management and Munico Foods.',
 '## Multi-Vendor Facility Management in Odoo\n\nStandard procurement and sales flows assume a single-seller model. For **Exela Facility Management**, we needed a multi-vendor service request pipeline with dynamic payment processing and multi-stage approvals.\n\n### Key Design Decisions\n\n- **Enhanced Registration Flow:** Tailored onboarding for both customers and service vendors with role-specific validation.\n- **Custom Approval Rules:** Configurable approval gates before work orders and payouts proceed.\n- **Integrated ERP Website (Munico Foods):** Unified Sales, Purchase, Accounting, and Inventory modules behind a cohesive customer-facing portal.',
 '["Odoo Technical Lead","Floweazy","Multi-Vendor","Workflows"]',
 '2026-08-18', 1,
 'Multi-Vendor Service Workflows & Dynamic Approvals in Odoo | Shahbaz Abidali',
 'Lessons from leading multi-vendor service request and ERP website projects at Floweazy Softwares.'),

('consolidating-discord-upfluence-leads-into-odoo-crm',
 'Consolidating Affiliate, Discord & Upfluence Leads into Odoo CRM via APIs',
 'How we unified multi-channel marketing data for US and Europe sales teams at Quantified-Ante to power subscription conversions.',
 '## Bridging Community Channels and ERP Sales\n\nWhen sales teams work across **US and Europe**, qualified leads often live across Discord communities, Upfluence influencer campaigns, and affiliate platforms.\n\n### Integration Pipeline\n\n1. **Scheduled API Ingestion:** Pull partner and member activity into Odoo cleanly without duplicating contacts.\n2. **Lead Scoring & Enrichment:** Normalize affiliate attribution so sales reps see lead context immediately.\n3. **Subscription Funnel Alignment:** Connect CRM stages directly to subscription conversion tracking.',
 '["Odoo","REST API","CRM","Quantified-Ante","Subscriptions"]',
 '2026-07-10', 1,
 'Consolidating Affiliate & Discord Leads into Odoo CRM | Shahbaz Abidali',
 'API integration patterns for unifying Discord, Upfluence, and affiliate leads in Odoo.'),

('multi-company-campus-erp-architecture-odoo',
 'Multi-Company ERP Architecture for Multi-Campus Organizations in Odoo',
 'Structuring Campus Management, Finance, HR, and Inventory across multiple campuses at Karimi Infotect.',
 '## Managing Multiple Campuses in One Odoo Instance\n\nFor **Karimi Infotect**, supporting diverse academic programs across multiple campuses required strict data isolation alongside centralized financial oversight.\n\n### Architectural Pillars\n\n- **Multi-Company Record Rules:** Ensure each campus sees its own students, HR, and stock while leadership can review consolidated reports.\n- **Unified Modules:** Connected Campus Management, Financial Management, HR, Inventory & Procurement, and Student/Program tracking.\n- **Performance Monitoring:** Indexed high-volume relational queries to keep multi-campus operations responsive.',
 '["Odoo","Multi-Company","Karimi Infotect","PostgreSQL"]',
 '2026-06-05', 1,
 'Multi-Company ERP Architecture for Multi-Campus Organizations | Shahbaz Abidali',
 'Implementing multi-company Campus Management, HR, Finance, and Inventory in Odoo.'),

('multi-tenant-saas-quality-control-barcode-odoo',
 'From Manufacturing Quality Control & Barcodes to Multi-Tenant SaaS in Odoo',
 'Highlights from 3+ years at Bista Solutions delivering Allied Metals, Tamkeen Appraisal, IC Intracom, and Tamkeen Cloud.',
 '## Building Across Diverse Industries\n\nDuring my tenure at **Bista Solutions (2016–2019)**, working on Odoo v9 and v10 taught me the fundamentals of scalable ERP engineering across very different business models:\n\n- **Allied Metals (Odoo v9 Enterprise):** Customized Manufacturing and Purchase, built a dedicated Quality Control module, and integrated warehouse barcode scanning.\n- **Tamkeen (Odoo v10):** Built an Employee Appraisal system, Excel-based performance exports, and a unified HR dashboard for tasks, leave, payslips, and approvals.\n- **Tamkeen Cloud & Mint:** Customized multi-tenant SaaS environments with tailored website UI/UX per tenant.',
 '["Odoo 9","Odoo 10","Manufacturing","SaaS","Bista Solutions"]',
 '2026-05-01', 1,
 'Manufacturing QC, Barcodes & Multi-Tenant SaaS in Odoo | Shahbaz Abidali',
 'Case notes from Bista Solutions covering Allied Metals, Tamkeen, IC Intracom, and Tamkeen Cloud.');
