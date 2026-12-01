import { env } from 'cloudflare:workers';

export interface PortfolioEnv {
  DB?: D1Database;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  ALLOWED_GITHUB_USERNAME?: string;
  SESSION_SECRET?: string;
  ADMIN_ACCESS_TOKEN?: string;
  GMAIL_WEBHOOK_URL?: string;
}

export function getCfEnv(): PortfolioEnv {
  return (env ?? {}) as PortfolioEnv;
}
