// Serves the static site and saves quote requests. Runs on Cloudflare Workers (free plan is enough).
// Bindings: ASSETS (the site), LEADS (KV, where every request is saved).
// Optional: SENDGRID_API_KEY (secret), LEAD_FROM, LEAD_TO to also email each request.
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, max);
const FIELDS = { name: 100, business: 120, phone: 40, email: 160, service: 60, city: 80, reach: 20, message: 2000, source: 300 };

export function readLead(input) {
  const lead = {}; for (const [k, max] of Object.entries(FIELDS)) lead[k] = clean(input[k], max);
  const bad = !lead.name || (!lead.phone && !lead.email) || (lead.email && !/^\S+@\S+\.\S+$/.test(lead.email));
  return { lead, bad, bot: Boolean(clean(input.website, 50)) };
}

async function quote(request, env, ctx) {
  const json = (request.headers.get('content-type') || '').includes('application/json');
  const done = (status, ok) => json ? Response.json({ ok }, { status })
    : ok ? Response.redirect(new URL('/thanks', request.url), 303) : new Response('Your request did not go through. Please text or email us instead.', { status });
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return done(403, false);
  if (Number(request.headers.get('content-length') || 0) > 20000) return done(413, false);
  let input; try { input = json ? await request.json() : Object.fromEntries(await request.formData()); } catch { return done(400, false); }
  const { lead, bad, bot } = readLead(input || {});
  if (bot) return done(200, true);              // pretend success, save nothing
  if (bad) return done(422, false);
  if (!env.LEADS) return done(503, false);      // never say "received" when nothing was saved
  const at = new Date().toISOString();
  try { await env.LEADS.put(`lead:${at}:${crypto.randomUUID().slice(0, 8)}`, JSON.stringify({ at, ...lead })); }
  catch { return done(503, false); }
  if (env.SENDGRID_API_KEY && env.LEAD_FROM && env.LEAD_TO) ctx.waitUntil(notify(env, lead).catch(err => console.error('lead email failed', err.message)));
  return done(200, true);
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
