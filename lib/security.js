// lib/security.js: origin, body size, rate limit and Turnstile.
const MAX_BYTES = 20 * 1024;
const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const ACTION = 'lead'; // the same word is set on the widget in public/app.js

export const sameOrigin = request => request.headers.get('Origin') === new URL(request.url).origin;

// Counts the real bytes as they arrive, because Content-Length can lie.
export async function readJson(request) {
  const chunks = []; let size = 0;
  for await (const c of request.body ?? []) { size += c.byteLength; if (size > MAX_BYTES) return { status: 413, error: 'That message is too long.' }; chunks.push(c); }
  const all = new Uint8Array(size); let at = 0; for (const c of chunks) { all.set(c, at); at += c.byteLength; }
  try { const body = JSON.parse(new TextDecoder().decode(all)); if (body && typeof body === 'object' && !Array.isArray(body)) return { body }; } catch {}
  return { status: 400, error: 'The message could not be read.' };
}

// Approximate and per location. Turnstile is the real protection, so a limiter fault never blocks a visitor.
export async function overLimit(request, env) {
  try { return !(await env.LEAD_LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' })).success; }
  catch { console.error('rate limiter unavailable'); return false; }
}

// Cloudflare's public test secrets always answer hostname "example.com" and no action, so those checks cannot pass.
// They are accepted on a local machine and on workers.dev only, never on the real domain.
const isTestSecret = s => /^[123]x0+AA$/.test(s);
const isTestHost = h => h === 'localhost' || h === '127.0.0.1' || h.endsWith('.workers.dev');

// Answers 'ok', 'failed' or 'down'.
export async function verifyTurnstile(token, request, env) {
  const secret = env.TURNSTILE_SECRET_KEY, { hostname } = new URL(request.url);
  if (!secret) { console.error('turnstile_not_configured'); return 'down'; }
  if (isTestSecret(secret) && !isTestHost(hostname)) { console.error('turnstile_test_key_on_live_site'); return 'down'; }
  if (typeof token !== 'string' || !token || token.length > 2048) return 'failed';
  let r;
  try {
    const res = await fetch(VERIFY_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(5000),
      body: JSON.stringify({ secret, response: token, remoteip: request.headers.get('CF-Connecting-IP') || undefined }) });
    if (res.status >= 500) throw new Error();
    r = await res.json();
  } catch { console.error('turnstile_unavailable'); return 'down'; }
  const codes = r['error-codes'] || [];
  if (codes.some(c => c === 'internal-error' || c.endsWith('-input-secret'))) { console.error('turnstile', codes.join(',')); return 'down'; }
  if (!r.success) return 'failed';
  return isTestSecret(secret) || (r.hostname === hostname && r.action === ACTION) ? 'ok' : 'failed';
}
