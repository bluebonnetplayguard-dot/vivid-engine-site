// node --test web/worker.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import worker from './worker.js';
const kv = () => { const m = new Map(); return { m, put: async (k, v) => void m.set(k, v) }; };
const ctx = { waitUntil() {} }, assets = { fetch: async () => new Response('page') };
const post = (body, env, headers = {}) => worker.fetch(new Request('https://x.test/api/quote', { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) }), { ASSETS: assets, ...env }, ctx);
const good = { name: 'Test Person', phone: '555-0100', message: 'Hello' };
test('saves a good request', async () => { const LEADS = kv(); assert.equal((await post(good, { LEADS })).status, 200); assert.equal(LEADS.m.size, 1); assert.equal(JSON.parse([...LEADS.m.values()][0]).name, 'Test Person'); });
test('refuses a request with no way to reply', async () => { const LEADS = kv(); assert.equal((await post({ name: 'A' }, { LEADS })).status, 422); assert.equal(LEADS.m.size, 0); });
test('refuses a bad email', async () => assert.equal((await post({ name: 'A', email: 'nope' }, { LEADS: kv() })).status, 422));
test('drops bots quietly', async () => { const LEADS = kv(); assert.equal((await post({ ...good, website: 'spam' }, { LEADS })).status, 200); assert.equal(LEADS.m.size, 0); });
test('never says received when storage is missing or failing', async () => { assert.equal((await post(good, {})).status, 503); assert.equal((await post(good, { LEADS: { put: async () => { throw new Error('down'); } } })).status, 503); });
test('refuses other sites', async () => assert.equal((await post(good, { LEADS: kv() }, { origin: 'https://evil.test' })).status, 403));
test('works without JavaScript', async () => { const LEADS = kv(); const r = await worker.fetch(new Request('https://x.test/api/quote', { method: 'POST', body: new URLSearchParams(good) }), { ASSETS: assets, LEADS }, ctx); assert.equal(r.status, 303); assert.equal(new URL(r.headers.get('location')).pathname, '/thanks'); });
test('only POST, and unknown api paths are 404', async () => { assert.equal((await worker.fetch(new Request('https://x.test/api/quote'), { ASSETS: assets }, ctx)).status, 405); assert.equal((await worker.fetch(new Request('https://x.test/api/x'), { ASSETS: assets }, ctx)).status, 404); });

test('keeps the town and which ad sent them', async () => { const LEADS = kv(); await post({ ...good, city: 'Sulphur', source: '/consultation source=google campaign=setx-swla gclid=abc' }, { LEADS }); const l = JSON.parse([...LEADS.m.values()][0]); assert.equal(l.city, 'Sulphur'); assert.match(l.source, /campaign=setx-swla/); });
