// Serves the static site and saves quote requests. Runs on Cloudflare Workers (free plan is enough).
// Bindings: ASSETS (the site), LEADS (KV, where every request is saved), FORMS (the owner's inquiry server, which saves
// a second copy and sends the alert at once), PER_VISITOR (rate limit). Without FORMS the server still collects from LEADS every 5 minutes.
// Optional: SENDGRID_API_KEY (secret), LEAD_FROM, LEAD_TO to also email each request.
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, max);
const FIELDS = { name: 100, business: 120, phone: 40, email: 160, service: 60, city: 80, reach: 20, message: 2000, source: 300 };

export function readLead(input) {
  const lead = {}; for (const [k, max] of Object.entries(FIELDS)) lead[k] = clean(input[k], max);
  const bad = !lead.name || (!lead.phone && !lead.email) || (lead.email && !/^\S+@\S+\.\S+$/.test(lead.email));
  return { lead, bad, bot: clean(input._gotcha, 50) };
}
const soon = (work, ms) => { let t; return Promise.race([work, new Promise((_, no) => { t = setTimeout(() => no(new Error('too slow')), ms); })]).finally(() => clearTimeout(t)); };

async function quote(request, env, ctx) {
  const json = (request.headers.get('content-type') || '').includes('application/json');
  const done = (status, ok, more) => json ? Response.json({ ok, ...more }, { status })
    : ok ? Response.redirect(new URL('/thanks', request.url), 303) : new Response('Your request did not go through. Please text or email us instead.', { status });
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return done(403, false);
  if (Number(request.headers.get('content-length') || 0) > 20000) return done(413, false);
  let input; try { input = json ? await request.json() : Object.fromEntries(await request.formData()); } catch { return done(400, false); }
  const { lead, bad, bot } = readLead(input || {});
  if (bad) return done(422, false);
  const room = env.PER_VISITOR ? await env.PER_VISITOR.limit({ key: request.headers.get('cf-connecting-ip') || 'none' }).catch(() => ({ success: true })) : { success: true };
  if (!room.success) return done(429, false);
  const at = new Date().toISOString(), ref = crypto.randomUUID().slice(0, 8), key = `lead:${at}:${ref}`;
  // Someone who fills the hidden box is probably a bot, but it is saved and marked, never thrown away: phones can fill boxes by themselves.
  const raw = JSON.stringify({ at, ...lead, ...(bot ? { _gotcha: bot } : {}) });
  // Two separate places. The person hears "we have it" if either one saved it, and never when both failed.
  const [kept, sent] = await Promise.allSettled([
    env.LEADS ? soon(env.LEADS.put(key, raw), 8000) : Promise.reject(new Error('no storage')),
    env.FORMS ? soon(env.FORMS.take('vivid', key, raw), 8000) : Promise.reject(new Error('no inquiry server')),
  ]);
  for (const [name, r] of [['storage', kept], ['inquiry server', sent]]) if (r.status === 'rejected') console.error(JSON.stringify({ event: 'save-failed', where: name, ref, why: String(r.reason?.message || r.reason).slice(0, 100) }));
  if (kept.status === 'rejected' && sent.status === 'rejected') return done(503, false);
  const repeat = sent.status === 'fulfilled' && Boolean(sent.value?.repeat);
  if (!bot && !repeat && env.SENDGRID_API_KEY && env.LEAD_FROM && env.LEAD_TO) ctx.waitUntil(notify(env, lead).catch(err => console.error('lead email failed', err.message)));
  return done(200, true, { ref: repeat && sent.value.ref || ref.toUpperCase(), counted: !bot && !repeat }); // counted: a new saved request, the only thing worth calling a conversion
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
