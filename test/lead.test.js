import test from 'node:test'; import assert from 'node:assert/strict'; import handler from '../api/lead.js';
const call = async (body, { method = 'POST', ip = Math.random() + '', save = async () => {} } = {}) => { const out = {}; const res = { setHeader() {}, status(c) { out.code = c; return this; }, json(o) { out.body = o; return this; } }; await handler({ method, headers: { 'x-forwarded-for': ip }, body }, res, save); return out; };
const ok = { name: 'Asha Rao', phone: '+91 98765 43210', email: 'a@b.in', message: 'Bookings' };
test('saves a valid enquiry', async () => { let got; const r = await call(ok, { save: async l => { got = l; } }); assert.equal(r.code, 201); assert.equal(got.name, 'Asha Rao'); });
test('refuses missing name, short phone and bad email', async () => { for (const x of [{ name: '' }, { phone: '12' }, { email: 'nope' }]) assert.equal((await call({ ...ok, ...x })).code, 400); });
test('ignores bots and never saves them', async () => { let n = 0; await call({ ...ok, website: 'x' }, { save: async () => n++ }); assert.equal(n, 0); });
test('reports a database failure', async () => assert.equal((await call(ok, { save: async () => { throw new Error('down'); } })).code, 500));
test('limits repeats from one address', async () => { let r; for (let i = 0; i < 6; i++) r = await call(ok, { ip: 'same' }); assert.equal(r.code, 429); });
test('only accepts POST', async () => assert.equal((await call({}, { method: 'GET' })).code, 405));
