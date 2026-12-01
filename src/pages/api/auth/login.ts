import type { APIRoute } from 'astro';
import { createSessionCookie, getAuthConfigStatus } from '../../../lib/auth';
import { getCfEnv } from '../../../lib/env';

export const GET: APIRoute = async ({ request, locals, redirect }) => {
  const env = getCfEnv();
  const status = getAuthConfigStatus(env);

  if (!status.hasGithubOAuth || !status.hasSessionSecret) {
    return redirect('/admin/login?error=oauth_not_configured');
  }

  const url = new URL(request.url);
  const stateBytes = new Uint8Array(16);
  crypto.getRandomValues(stateBytes);
  const state = Array.from(stateBytes, (b) => b.toString(16).padStart(2, '0')).join('');

  const callbackUrl = `${url.origin}/api/auth/callback`;
  const githubAuthUrl = new URL('https://github.com/login/oauth/authorize');
  githubAuthUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID!);
  githubAuthUrl.searchParams.set('redirect_uri', callbackUrl);
  githubAuthUrl.searchParams.set('scope', 'read:user');
  githubAuthUrl.searchParams.set('state', state);

  const isHttps = url.protocol === 'https:';
  const secureFlag = isHttps ? '; Secure' : '';

  return new Response(null, {
    status: 302,
    headers: {
      Location: githubAuthUrl.toString(),
      'Set-Cookie': `oauth_state=${state}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600${secureFlag}`,
    },
  });
};

export const POST: APIRoute = async ({ request, locals }) => {
  const env = getCfEnv();
  const status = getAuthConfigStatus(env);

  if (!status.hasTokenFallback || !status.hasSessionSecret) {
    return new Response(JSON.stringify({ error: 'Token login is not enabled.' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = (await request.json()) as { token?: string };
    const provided = (body.token || '').trim();
    const expected = env.ADMIN_ACCESS_TOKEN!.trim();

    if (!provided || provided !== expected) {
      return new Response(JSON.stringify({ error: 'Invalid access token.' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const isHttps = new URL(request.url).protocol === 'https:';
    const cookie = await createSessionCookie(status.allowedUser, env.SESSION_SECRET!, isHttps);

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': cookie,
      },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid request body.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
