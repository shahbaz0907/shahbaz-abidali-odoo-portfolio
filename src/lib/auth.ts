import type { APIContext } from 'astro';
import { getCfEnv, type PortfolioEnv } from './env';

const COOKIE_NAME = 'shahbaz_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  username: string;
  exp: number;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function signValue(payloadStr: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payloadStr));
  return toBase64Url(new Uint8Array(sig));
}

async function verifySignature(payloadStr: string, sigStr: string, secret: string): Promise<boolean> {
  const expected = await signValue(payloadStr, secret);
  if (expected.length !== sigStr.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ sigStr.charCodeAt(i);
  }
  return diff === 0;
}

export async function createSessionCookie(
  username: string,
  secret: string,
  isHttps: boolean
): Promise<string> {
  const payload: SessionPayload = {
    username,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encodedPayload = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await signValue(encodedPayload, secret);
  const token = `${encodedPayload}.${sig}`;
  const secureFlag = isHttps ? '; Secure' : '';
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${secureFlag}`;
}

export function clearSessionCookie(isHttps: boolean): string {
  const secureFlag = isHttps ? '; Secure' : '';
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag}`;
}

export function getCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return rest.join('=');
  }
  return null;
}

export async function verifySession(request: Request, env?: PortfolioEnv): Promise<SessionPayload | null> {
  const cfEnv = env ?? getCfEnv();
  const secret = cfEnv?.SESSION_SECRET;
  if (!secret || secret.length < 16) return null;

  const token = getCookie(request.headers.get('cookie'), COOKIE_NAME);
  if (!token || !token.includes('.')) return null;

  const [encodedPayload, sig] = token.split('.');
  if (!encodedPayload || !sig) return null;

  const valid = await verifySignature(encodedPayload, sig, secret);
  if (!valid) return null;

  try {
    const json = new TextDecoder().decode(fromBase64Url(encodedPayload));
    const payload = JSON.parse(json) as SessionPayload;
    if (!payload.username || !payload.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function getAuthConfigStatus(env?: PortfolioEnv) {
  const cfEnv = env ?? getCfEnv();
  const hasGithubOAuth = Boolean(cfEnv?.GITHUB_CLIENT_ID && cfEnv?.GITHUB_CLIENT_SECRET);
  const hasSessionSecret = Boolean(cfEnv?.SESSION_SECRET && cfEnv.SESSION_SECRET.length >= 16);
  const hasTokenFallback = Boolean(cfEnv?.ADMIN_ACCESS_TOKEN && cfEnv.ADMIN_ACCESS_TOKEN.length >= 12);
  return {
    hasGithubOAuth,
    hasSessionSecret,
    hasTokenFallback,
    allowedUser: cfEnv?.ALLOWED_GITHUB_USERNAME || 'shahbaz0907',
    isConfigured: hasSessionSecret && (hasGithubOAuth || hasTokenFallback),
  };
}

export async function requireAdmin(
  context: Pick<APIContext, 'request'>
): Promise<SessionPayload | null> {
  const env = getCfEnv();
  return verifySession(context.request, env);
}
