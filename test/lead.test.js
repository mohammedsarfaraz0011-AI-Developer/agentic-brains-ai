import test, { mock } from 'node:test'; import assert from 'node:assert/strict';
import worker from '../worker/index.js'; import { CONTENT } from '../public/content.js';
import { env, fakeFetch, good, reply, send } from './helpers.js';
const logs = mock.method(console, 'error', () => {});
const hasPhone = r => assert.ok(r.body.error.includes(CONTENT.contact.phone));
const down = () => { throw new TypeError('network'); };

test('a valid enquiry is saved, answered and synced', async () => {
  const c = fakeFetch(), r = await send();
  assert.equal(r.status, 201); assert.deepEqual(r.body, { ok: true }); assert.equal(r.background, 1);
  const row = c.of('insert')[0].body;
  assert.equal(row.name, good.name); assert.equal(row.hubspot_sync_status, 'pending'); assert.ok(!('turnstileToken' in row) && !('website' in row));
  const s = c.of('sync')[0]; assert.match(s.url, /id=eq\.7$/); assert.equal(s.body.hubspot_sync_status, 'synced'); assert.equal(s.body.hubspot_contact_id, '501');
});
test('API answers carry safe headers', async () => { fakeFetch(); const r = await send(); assert.equal(r.headers.get('cache-control'), 'no-store'); assert.equal(r.headers.get('x-content-type-options'), 'nosniff'); });
test('the visitor does not wait for HubSpot', async () => {
  let open; fakeFetch({ patch: () => new Promise(r => { open = () => r(reply(200, { id: '1' })()); }) }); const jobs = [];
  const res = await worker.fetch(new Request('https://site.test/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://site.test' }, body: JSON.stringify(good) }), { ...env, LEAD_LIMITER: { limit: async () => ({ success: true }) } }, { waitUntil: p => jobs.push(p) });
  assert.equal(res.status, 201); while (!open) await new Promise(r => setImmediate(r)); open(); await Promise.all(jobs);
});
for (const [what, x] of [['missing name', { name: '' }], ['short phone', { phone: '12' }], ['bad email', { email: 'nope' }]])
  test(`refuses ${what} before using up the Turnstile token`, async () => { const c = fakeFetch(); assert.equal((await send({ ...good, ...x })).status, 400); assert.equal(c.length, 0); });
test('hidden field filled in: looks like success, nothing is saved', async () => { const c = fakeFetch(), r = await send({ ...good, website: 'x' }); assert.equal(r.status, 201); assert.equal(c.length, 0); });
test('characters Postgres refuses are removed from the message', async () => { const c = fakeFetch(); await send({ ...good, message: 'a\u0000b\nc' + 'x'.repeat(1495) + '😀😀' }); const m = c.of('insert')[0].body.message; assert.ok(m.startsWith('ab\nc') && m.isWellFormed() && m.length <= 1500); });

test('wrong method', async () => { fakeFetch(); const r = await send(good, { method: 'GET' }); assert.equal(r.status, 405); assert.equal(r.headers.get('allow'), 'POST'); });
test('wrong content type', async () => { fakeFetch(); assert.equal((await send(good, { headers: { 'Content-Type': 'text/plain' } })).status, 415); });
test('body too large, even when Content-Length lies', async () => { const c = fakeFetch(); assert.equal((await send({ ...good, message: 'é'.repeat(11000) }, { headers: { 'Content-Length': '10' } })).status, 413); assert.equal(c.length, 0); });
test('broken JSON, and JSON that is not an object', async () => { fakeFetch(); for (const raw of ['{', '[]', 'null', '']) assert.equal((await send(0, { raw })).status, 400); });
test('foreign origin', async () => { const c = fakeFetch(); for (const Origin of ['https://evil.test', 'null', 'http://site.test']) assert.equal((await send(good, { headers: { Origin } })).status, 403); assert.equal(c.length, 0); });
test('other API addresses answer a JSON 404', async () => { const r = await worker.fetch(new Request('https://site.test/api/x'), {}, {}); assert.equal(r.status, 404); assert.ok((await r.json()).error); });

test('Turnstile fails, or the token is missing', async () => { const c = fakeFetch({ turnstile: reply(200, { success: false, 'error-codes': ['timeout-or-duplicate'] }) }); assert.equal((await send()).status, 403); assert.equal((await send({ ...good, turnstileToken: undefined })).status, 403); assert.equal(c.of('insert').length, 0); });
test('Turnstile token from another site or another form', async () => { for (const x of [{ hostname: 'evil.test', action: 'lead' }, { hostname: 'site.test', action: 'login' }]) { fakeFetch({ turnstile: reply(200, { success: true, ...x }) }); assert.equal((await send()).status, 403); } });
test('Turnstile outage shows the phone number and saves nothing', async () => { for (const turnstile of [down, reply(503), reply(200, { success: false, 'error-codes': ['internal-error'] })]) { const c = fakeFetch({ turnstile }), r = await send(); assert.equal(r.status, 503); hasPhone(r); assert.equal(c.of('insert').length, 0); } });
test('Turnstile test key works locally and is refused on a real domain', async () => {
  const vars = { TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA' }, turnstile = reply(200, { success: true, hostname: 'example.com' });
  fakeFetch({ turnstile }); assert.equal((await send(good, { vars, site: 'http://localhost:8787' })).status, 201); assert.equal((await send(good, { vars })).status, 503);
});

test('rate limit reached', async () => { const c = fakeFetch(); let key; const r = await send(good, { limiter: { limit: async k => { key = k.key; return { success: false }; } } }); assert.equal(r.status, 429); hasPhone(r); assert.equal(key, '1.2.3.4'); assert.equal(c.length, 0); });
test('a broken rate limiter does not block anyone', async () => { fakeFetch(); assert.equal((await send(good, { limiter: { limit: down } })).status, 201); });

test('Supabase failure: error with the phone number, HubSpot never called', async () => { for (const insert of [reply(500), down]) { const c = fakeFetch({ insert }), r = await send(); assert.equal(r.status, 500); hasPhone(r); assert.equal(c.of('patch').length, 0); } });
test('HubSpot failure: visitor sees success, lead is marked failed', async () => {
  for (const [patch, code] of [[reply(500), 'hubspot_500'], [reply(429), 'hubspot_429'], [down, 'hubspot_unreachable']]) { const c = fakeFetch({ patch }); assert.equal((await send()).status, 201); assert.deepEqual(c.of('sync')[0].body, { hubspot_sync_status: 'failed', hubspot_sync_error: code }); } });
test('no email: saved as skipped, HubSpot never called', async () => { const c = fakeFetch(), r = await send({ ...good, email: '' }); assert.equal(r.status, 201); assert.equal(r.background, 0); assert.equal(c.of('insert')[0].body.hubspot_sync_status, 'skipped_missing_email'); assert.equal(c.filter(x => x.url.includes('hubapi')).length, 0); });
test('logs never hold form contents or keys', () => { const all = JSON.stringify(logs.mock.calls.map(c => c.arguments)); for (const x of ['Asha', '98765', 'asha+x', 'Bookings', '-fake', 'sb_secret']) assert.ok(!all.includes(x), x); });
