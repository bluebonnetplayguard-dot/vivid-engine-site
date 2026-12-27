// node --test web/worker.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import worker from './worker.js';
const kv = () => { const m = new Map(); return { m, put: async (k, v) => void m.set(k, v) }; };
const ctx = { waitUntil() {} }, assets = { fetch: async () => new Response('page') };
const post = (body, env, headers = {}) => worker.fetch(new Request('https://x.test/api/quote', { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) }), { ASSETS: assets, ...env }, ctx);
const good = { name: 'Test Person', phone: '555-0100', message: 'Hello' };
test('saves a good request', async () => { const LEADS = kv(); const r = await post(good, { LEADS }); assert.equal(r.status, 200); const receipt = await r.json(); assert.equal(receipt.ok, true); assert.match(receipt.leadId, /^[0-9a-f-]{36}$/i); assert.equal(LEADS.m.size, 1); const stored = JSON.parse([...LEADS.m.values()][0]); assert.equal(stored.name, 'Test Person'); assert.equal(stored.leadId, receipt.leadId); assert.equal(stored.emailNotification, 'not-configured'); });
test('refuses a request with no way to reply', async () => { const LEADS = kv(); assert.equal((await post({ name: 'A' }, { LEADS })).status, 422); assert.equal(LEADS.m.size, 0); });
test('refuses a bad email', async () => assert.equal((await post({ name: 'A', email: 'nope' }, { LEADS: kv() })).status, 422));
test('rejects a filled honeypot without false success', async () => { const LEADS = kv(); assert.equal((await post({ ...good, website: 'spam' }, { LEADS })).status, 422); assert.equal(LEADS.m.size, 0); });
test('never says received when storage is missing or failing', async () => { assert.equal((await post(good, {})).status, 503); assert.equal((await post(good, { LEADS: { put: async () => { throw new Error('down'); } } })).status, 503); });
test('refuses other sites', async () => assert.equal((await post(good, { LEADS: kv() }, { origin: 'https://evil.test' })).status, 403));
test('works without JavaScript', async () => { const LEADS = kv(); const r = await worker.fetch(new Request('https://x.test/api/quote', { method: 'POST', body: new URLSearchParams(good) }), { ASSETS: assets, LEADS }, ctx); assert.equal(r.status, 303); assert.equal(new URL(r.headers.get('location')).pathname, '/thanks'); });
test('only POST, and unknown api paths are 404', async () => { assert.equal((await worker.fetch(new Request('https://x.test/api/quote'), { ASSETS: assets }, ctx)).status, 405); assert.equal((await worker.fetch(new Request('https://x.test/api/x'), { ASSETS: assets }, ctx)).status, 404); });

test('rejects invalid shapes and non-string fields', async () => {
  const LEADS = kv();
  for (const body of [null, [], 'bad', { name: {}, phone: '555-0100' }]) {
    assert.equal((await post(body, { LEADS })).status, 422);
  }
  assert.equal(LEADS.m.size, 0);
});
test('rejects oversized body without Content-Length', async () => {
  const LEADS = kv();
  assert.equal((await post({ ...good, message: 'x'.repeat(21000) }, { LEADS })).status, 413);
  assert.equal(LEADS.m.size, 0);
});
test('provider outage leaves the inquiry stored and marks notification failed', async () => {
  const LEADS = kv(); const waits = [];
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response('', { status: 503 });
  try {
    const r = await worker.fetch(new Request('https://x.test/api/quote', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(good) }), { ASSETS: assets, LEADS, SENDGRID_API_KEY: 'test-only', LEAD_FROM: 'from@example.test', LEAD_TO: 'to@example.test' }, { waitUntil(p) { waits.push(p); } });
    assert.equal(r.status, 200); const receipt = await r.json();
    await Promise.all(waits);
    assert.equal(LEADS.m.size, 2); const stored = JSON.parse([...LEADS.m.values()][0]);
    assert.equal(stored.leadId, receipt.leadId);
    assert.equal(stored.emailNotification, 'pending');
    assert.equal(JSON.parse(LEADS.m.get('notification:' + receipt.leadId)).emailNotification, 'failed');
  } finally { globalThis.fetch = original; }
});
test('provider acceptance is recorded but not claimed as delivery', async () => {
  const LEADS = kv(); const waits = [];
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response(null, { status: 202 });
  try {
    const r = await worker.fetch(new Request('https://x.test/api/quote', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(good) }), { ASSETS: assets, LEADS, SENDGRID_API_KEY: 'test-only', LEAD_FROM: 'from@example.test', LEAD_TO: 'to@example.test' }, { waitUntil(p) { waits.push(p); } });
    assert.equal(r.status, 200); const receipt = await r.json(); await Promise.all(waits);
    assert.equal(JSON.parse(LEADS.m.get('notification:' + receipt.leadId)).emailNotification, 'accepted-by-provider');
  } finally { globalThis.fetch = original; }
});
