import type { APIRoute } from 'astro';
import { createSessionCookie, getAuthConfigStatus, getCookie } from '../../../lib/auth';
import { getCfEnv } from '../../../lib/env';

export const GET: APIRoute = async ({ request, locals, redirect }) => {
  const env = getCfEnv();
  const status = getAuthConfigStatus(env);
  if (!status.hasGithubOAuth || !status.hasSessionSecret) {
    return redirect('/admin/login?error=oauth_not_configured');
  }

  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const savedState = getCookie(request.headers.get('cookie'), 'oauth_state');

  if (!code || !state || !savedState || state !== savedState) {
    return redirect('/admin/login?error=invalid_state');
  }

  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: `${url.origin}/api/auth/callback`,
      }),
    });

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return redirect('/admin/login?error=oauth_token_failed');
    }

    const userRes = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        'User-Agent': 'shahbaz-abidali-portfolio',
      },
    });

    if (!userRes.ok) {
      return redirect('/admin/login?error=github_user_failed');
    }

    const user = (await userRes.json()) as { login?: string };
    const login = (user.login || '').toLowerCase();
    if (!login || login !== status.allowedUser.toLowerCase()) {
      return redirect('/admin/login?error=unauthorized_user');
    }

    const isHttps = url.protocol === 'https:';
    const sessionCookie = await createSessionCookie(user.login!, env.SESSION_SECRET!, isHttps);
    const secureFlag = isHttps ? '; Secure' : '';

    return new Response(null, {
      status: 302,
      headers: [
        ['Location', '/admin'],
        ['Set-Cookie', sessionCookie],
        ['Set-Cookie', `oauth_state=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag}`],
      ],
    });
  } catch {
    return redirect('/admin/login?error=oauth_exception');
  }
};
