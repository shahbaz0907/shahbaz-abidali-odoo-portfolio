export interface HomepageSection {
  id: 'hero' | 'stats' | 'skills' | 'projects' | 'services' | 'cta';
  label: string;
  visible: boolean;
}

export interface SiteSettings {
  name: string;
  headline: string;
  intro: string;
  about_content: string;
  years_experience: string;
  odoo_versions: string;
  location: string;
  work_preference: string;
  email: string;
  phone: string;
  github_url: string;
  linkedin_url: string;
  resume_filename: string;
  bg_effect: 'orbs' | 'grid' | 'particles' | 'off';
  theme_preset: 'navy' | 'emerald' | 'indigo' | 'teal' | 'charcoal';
  homepage_sections: HomepageSection[];
}

export interface SeoMeta {
  page_slug: string;
  title: string;
  description: string;
  og_image: string;
  is_published: boolean;
}

export interface Experience {
  id: number;
  role: string;
  company: string;
  location: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  summary: string;
  highlights: string[];
  odoo_versions: string;
  sort_order: number;
  is_published: boolean;
}

export interface Skill {
  id: number;
  name: string;
  category: string;
  proficiency: string;
  years: string;
  description: string;
  sort_order: number;
  is_published: boolean;
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  client_type: string;
  odoo_version: string;
  role: string;
  summary: string;
  problem: string;
  contribution: string;
  outcome: string;
  technologies: string[];
  modules: string[];
  image_url: string;
  github_url: string;
  featured: boolean;
  sort_order: number;
  is_published: boolean;
}

export interface Service {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  icon: string;
  sort_order: number;
  is_published: boolean;
}

export interface Article {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  tags: string[];
  cover_image: string;
  published_at: string;
  is_published: boolean;
  seo_title: string;
  seo_description: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
  created_at: string;
  is_read: boolean;
}

export interface ProfileReview {
  id: number;
  author_name: string;
  author_role: string;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
}

export interface CompanyLogo {
  id: number;
  company_name: string;
  logo_url: string;
  website_url: string;
  sort_order: number;
  is_published: boolean;
}
