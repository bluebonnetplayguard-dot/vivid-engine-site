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
test('a box an old page called website is just ignored', async () => { const LEADS = kv(); assert.equal((await post({ ...good, website: 'https://mine.test' }, { LEADS })).status, 200); assert.equal(LEADS.m.size, 1); });
test('never says received when storage is missing or failing', async () => { assert.equal((await post(good, {})).status, 503); assert.equal((await post(good, { LEADS: { put: async () => { throw new Error('down'); } } })).status, 503); });
test('refuses other sites', async () => assert.equal((await post(good, { LEADS: kv() }, { origin: 'https://evil.test' })).status, 403));
test('works without JavaScript', async () => { const LEADS = kv(); const r = await worker.fetch(new Request('https://x.test/api/quote', { method: 'POST', body: new URLSearchParams(good) }), { ASSETS: assets, LEADS }, ctx); assert.equal(r.status, 303); assert.equal(new URL(r.headers.get('location')).pathname, '/thanks'); });
test('only POST, and unknown api paths are 404', async () => { assert.equal((await worker.fetch(new Request('https://x.test/api/quote'), { ASSETS: assets }, ctx)).status, 405); assert.equal((await worker.fetch(new Request('https://x.test/api/x'), { ASSETS: assets }, ctx)).status, 404); });

// Added with the direct hand-off to the inquiry server.
const srv = (over = {}) => { const got = []; return { got, take: async (site, key, raw) => { got.push([site, key, JSON.parse(raw)]); return { ref: '11112222', repeat: false, spam: false }; }, ...over }; };
const down = { put: async () => { throw new Error('down'); } }, no = { take: async () => { throw new Error('down'); } };
test('hands the same request to both places and gives a reference', async () => { const LEADS = kv(), FORMS = srv(); const r = await (await post(good, { LEADS, FORMS })).json(); const [k, v] = [...LEADS.m][0]; assert.equal(r.ok, true); assert.equal(r.counted, true); assert.match(r.ref, /^[0-9A-F]{8}$/); assert.ok(k.endsWith(r.ref.toLowerCase())); assert.equal(FORMS.got[0][1], k); assert.deepEqual(FORMS.got[0][2], JSON.parse(v)); });
test('one place down is still a saved request, both down is never "received"', async () => { assert.equal((await post(good, { LEADS: down, FORMS: srv() })).status, 200); assert.equal((await post(good, { LEADS: kv(), FORMS: no })).status, 200); assert.equal((await post(good, { LEADS: down, FORMS: no })).status, 503); });
test('a repeat gets the first reference and is not counted again', async () => { const r = await (await post(good, { LEADS: kv(), FORMS: srv({ take: async () => ({ ref: 'AAAA1111', repeat: true }) }) })).json(); assert.equal(r.ref, 'AAAA1111'); assert.equal(r.counted, false); });
test('the hidden box marks a request and never throws it away', async () => { const LEADS = kv(); const r = await (await post({ ...good, _gotcha: 'x' }, { LEADS })).json(); assert.equal(r.counted, false); assert.equal(JSON.parse([...LEADS.m.values()][0])._gotcha, 'x'); });
test('too many in a minute are told to text instead, and a broken limiter lets people through', async () => { assert.equal((await post(good, { LEADS: kv(), PER_VISITOR: { limit: async () => ({ success: false }) } })).status, 429); assert.equal((await post(good, { LEADS: kv(), PER_VISITOR: { limit: async () => { throw new Error('x'); } } })).status, 200); });
test('keeps the town and which ad sent them', async () => { const LEADS = kv(); await post({ ...good, city: 'Sulphur', source: '/consultation source=google campaign=setx-swla gclid=abc' }, { LEADS }); const l = JSON.parse([...LEADS.m.values()][0]); assert.equal(l.city, 'Sulphur'); assert.match(l.source, /campaign=setx-swla/); });
