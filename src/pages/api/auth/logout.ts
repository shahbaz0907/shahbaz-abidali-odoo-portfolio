import type { APIRoute } from 'astro';
import { clearSessionCookie } from '../../../lib/auth';

export const POST: APIRoute = async ({ request }) => {
  const isHttps = new URL(request.url).protocol === 'https:';
  return new Response(null, {
    status: 302,
    headers: {
      Location: '/admin/login',
      'Set-Cookie': clearSessionCookie(isHttps),
    },
  });
};

export const GET: APIRoute = async ({ request }) => {
  const isHttps = new URL(request.url).protocol === 'https:';
  return new Response(null, {
    status: 302,
    headers: {
      Location: '/admin/login',
      'Set-Cookie': clearSessionCookie(isHttps),
    },
  });
};
