/// <reference types="astro/client" />

type Env = {
  DB?: D1Database;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  ALLOWED_GITHUB_USERNAME?: string;
  SESSION_SECRET?: string;
  ADMIN_ACCESS_TOKEN?: string;
};

declare namespace App {
  interface Locals {
    runtime: {
      env: Env;
      cf?: IncomingRequestCfProperties;
      ctx: ExecutionContext;
    };
  }
}
