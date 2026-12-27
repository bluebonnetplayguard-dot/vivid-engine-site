// Serves the static site and saves quote requests. Runs on Cloudflare Workers (free plan is enough).
// Bindings: ASSETS (the site), LEADS (KV, where every request is saved).
// Optional: SENDGRID_API_KEY (secret), LEAD_FROM, LEAD_TO to also email each request.
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, max);
const MAX_BODY_BYTES = 20000;
const FIELDS = { name: 100, business: 120, phone: 40, email: 160, service: 60, reach: 20, message: 2000 };

export function readLead(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { lead: {}, bad: true, bot: false };
  if ([...Object.keys(FIELDS), 'website'].some(k => input[k] != null && typeof input[k] !== 'string')) return { lead: {}, bad: true, bot: false };
  const lead = {}; for (const [k, max] of Object.entries(FIELDS)) lead[k] = clean(input[k], max);
  const bad = !lead.name || (!lead.phone && !lead.email) || (lead.email && !/^\S+@\S+\.\S+$/.test(lead.email));
  return { lead, bad, bot: Boolean(clean(input.website, 50)) };
}

// Enforce the actual body size even when no Content-Length is supplied.
async function readBody(request) {
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader(), chunks = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_BODY_BYTES) { await reader.cancel(); return null; }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(length);
  let pos = 0;
  for (const chunk of chunks) { bytes.set(chunk, pos); pos += chunk.byteLength; }
  return bytes;
}

async function quote(request, env, ctx) {
  const json = (request.headers.get('content-type') || '').includes('application/json');
  const done = (status, ok, leadId) => json ? Response.json(ok ? { ok, leadId } : { ok }, { status, headers: { 'cache-control': 'no-store' } })
    : ok ? Response.redirect(new URL('/thanks', request.url), 303) : new Response('Your request did not go through. Please text or email us instead.', { status });
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return done(403, false);
  if (Number(request.headers.get('content-length') || 0) > MAX_BODY_BYTES) return done(413, false);
  let input;
  try {
    const bytes = await readBody(request);
    if (!bytes) return done(413, false);
    const body = new Response(bytes, { headers: { 'content-type': request.headers.get('content-type') || '' } });
    input = json ? await body.json() : Object.fromEntries(await body.formData());
  } catch { return done(400, false); }
  const { lead, bad, bot } = readLead(input || {});
  if (bot) return done(422, false);             // never report a lead was received without saving it
  if (bad) return done(422, false);
  if (!env.LEADS) return done(503, false);      // never say "received" when nothing was saved
  const at = new Date().toISOString(), leadId = crypto.randomUUID();
  const key = 'lead:' + at + ':' + leadId;
  const configured = Boolean(env.SENDGRID_API_KEY && env.LEAD_FROM && env.LEAD_TO);
  const record = { at, leadId, ...lead, emailNotification: configured ? 'pending' : 'not-configured' };
  try { await env.LEADS.put(key, JSON.stringify(record)); }
  catch { return done(503, false); }
  if (configured) ctx.waitUntil((async () => {
    try { await notify(env, lead); record.emailNotification = 'accepted-by-provider'; }
    catch { record.emailNotification = 'failed'; console.error('lead email provider request failed', leadId); }
    try {
      // Write delivery status separately (KV has per-key write limits and lead data stays immutable).
      await env.LEADS.put('notification:' + leadId, JSON.stringify({ leadId, emailNotification: record.emailNotification, at: new Date().toISOString() }));
    } catch { console.error('lead notification status update failed', leadId); }
  })());
  return done(200, true, leadId);
}

async function notify(env, lead) {
  const r = await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST', headers: { authorization: `Bearer ${env.SENDGRID_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ personalizations: [{ to: [{ email: env.LEAD_TO }] }], from: { email: env.LEAD_FROM, name: 'Vivid Engine website' },
      ...(lead.email ? { reply_to: { email: lead.email } } : {}), subject: `Quote request: ${lead.name}`,
      content: [{ type: 'text/plain', value: Object.entries(lead).map(([k, v]) => `${k}: ${v || '-'}`).join('\n') }] }),
  });
  if (!r.ok) throw new Error('SendGrid ' + r.status);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/quote') return request.method === 'POST' ? quote(request, env, ctx) : new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
    if (url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    return env.ASSETS.fetch(request);
  },
};
