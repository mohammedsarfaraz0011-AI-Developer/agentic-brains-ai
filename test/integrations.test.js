import test from 'node:test'; import assert from 'node:assert/strict';
import { headers } from '../lib/supabase.js'; import { syncContact } from '../lib/hubspot.js'; import { retry } from '../scripts/retry-hubspot-sync.js';
import { env, fakeFetch, good, reply } from './helpers.js';

test('the Supabase secret key goes in apikey only', () => { const h = headers('k'); assert.equal(h.apikey, 'k'); assert.ok(!Object.keys(h).some(k => k.toLowerCase() === 'authorization')); });
test('existing contact: only the three enquiry fields are sent', async () => {
  const c = fakeFetch(); assert.deepEqual(await syncContact(good, env), { contactId: '501' }); assert.equal(c.length, 1);
  assert.ok(c[0].url.endsWith('/contacts/asha%2Bx%40b.in?idProperty=email')); assert.equal(c[0].headers.Authorization, 'Bearer hs-fake');
  assert.deepEqual(Object.keys(c[0].body.properties).sort(), ['website_enquiry_industry', 'website_enquiry_message', 'website_enquiry_page']);
});
test('new contact: created with every field that has a value', async () => {
  const c = fakeFetch({ patch: reply(404) }); assert.deepEqual(await syncContact({ ...good, business: '' }, env), { contactId: '900' });
  const p = c.of('post')[0].body.properties; assert.equal(p.firstname, 'Asha'); assert.equal(p.lastname, 'Devi Rao'); assert.equal(p.phone, good.phone); assert.ok(!('company' in p));
});
test('two requests racing to create the same contact: one update, no second create', async () => {
  const c = fakeFetch({ patch: [reply(404), reply(200, { id: '77' })], post: reply(409) }); assert.deepEqual(await syncContact(good, env), { contactId: '77' }); assert.equal(c.of('post').length, 1); assert.equal(c.of('patch').length, 2);
});
test('still missing after a 409: gives up with a short code', async () => { fakeFetch({ patch: reply(404), post: reply(409) }); assert.deepEqual(await syncContact(good, env), { error: 'hubspot_404' }); });

const lead = (id, email = 'a@b.in') => ({ ...good, id, email });
test('retry: resends, skips one replaced by a newer enquiry, then finds nothing', async () => {
  const c = fakeFetch({ select: [reply(200, [lead(1), lead(2, 'c@d.in')]), reply(200, [{ hubspot_contact_id: '55' }]), reply(200, []), reply(200, [])] });
  assert.deepEqual(await retry(env, { log() {}, pause: 0 }), { synced: 2, failed: 0 });
  assert.equal(c.of('patch').length, 1); assert.equal(c.of('sync')[0].body.hubspot_contact_id, '55'); assert.match(c.of('select').at(-1).url, /id=gt\.2&/);
});
test('retry: stops when HubSpot refuses', async () => { const c = fakeFetch({ select: [reply(200, [lead(1), lead(2)]), reply(200, [])], patch: reply(401) }); assert.deepEqual(await retry(env, { log() {}, pause: 0 }), { synced: 0, failed: 1 }); assert.equal(c.of('patch').length, 1); });
