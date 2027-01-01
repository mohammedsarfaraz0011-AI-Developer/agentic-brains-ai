// Fake Supabase, HubSpot and Turnstile. Nothing here touches the network.
import worker from '../worker/index.js';

export const SITE = 'https://site.test';
export const env = { SUPABASE_URL: 'https://db.test/', SUPABASE_SECRET_KEY: 'sb_secret_fake', HUBSPOT_SERVICE_KEY: 'hs-fake', TURNSTILE_SECRET_KEY: 'ts-fake' };
export const good = { name: 'Asha Devi Rao', business: 'Rao Dental', phone: '+91 98765 43210', email: 'asha+x@b.in', industry: 'Clinics', message: 'Bookings', page: '/', website: '', turnstileToken: 'tok' };
export const reply = (status, body = {}) => () => new Response(status === 204 ? null : JSON.stringify(body), { status });
const pass = reply(200, { success: true, hostname: 'site.test', action: 'lead' });

// routes: { turnstile, insert, sync, patch, post }, each a function or a list used in turn
export function fakeFetch(routes = {}) {
  const calls = [], r = { turnstile: pass, insert: reply(201, [{ id: 7 }]), sync: reply(204), patch: reply(200, { id: '501' }), post: reply(201, { id: '900' }), ...routes };
  globalThis.fetch = async (url, init = {}) => {
    const u = String(url), m = init.method || 'GET';
    const kind = u.includes('siteverify') ? 'turnstile' : u.startsWith('https://db.test/rest/v1/') ? (m === 'POST' ? 'insert' : m === 'PATCH' ? 'sync' : 'select') : u.startsWith('https://api.hubapi.com/') ? m.toLowerCase() : 'unknown';
    calls.push({ kind, url: u, headers: init.headers, body: init.body && JSON.parse(init.body) });
    const h = Array.isArray(r[kind]) ? r[kind].shift() : r[kind];
    if (!h) throw new Error('unexpected request: ' + u);
    return h(calls.at(-1));
  };
  calls.of = k => calls.filter(c => c.kind === k);
  return calls;
}

export async function send(body = good, { method = 'POST', headers = {}, raw, limiter = { limit: async () => ({ success: true }) }, vars = {}, site = SITE } = {}) {
  const jobs = [];
  const res = await worker.fetch(new Request(site + '/api/lead', { method, headers: { 'Content-Type': 'application/json', Origin: site, 'CF-Connecting-IP': '1.2.3.4', ...headers },
    body: method === 'GET' ? undefined : raw ?? JSON.stringify(body) }), { ...env, LEAD_LIMITER: limiter, ...vars }, { waitUntil: p => jobs.push(p) });
  const background = jobs.length; await Promise.all(jobs);
  return { status: res.status, body: await res.json(), headers: res.headers, background };
}
