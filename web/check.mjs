// Checks the built site: every internal link and file exists, one h1, titles and descriptions unique, no leftovers.
// node web/check.mjs [public|preview]
import { readdir, readFile, access } from 'node:fs/promises'; import { join, dirname, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
const mode = process.argv[2] || 'public', root = join(dirname(fileURLToPath(import.meta.url)), mode), bad = [], seen = { title: new Map(), desc: new Map() };
const files = (await readdir(root, { recursive: true })).filter(f => f.endsWith('.html') && !/^google[0-9a-f]+\.html$/.test(f)); let links = 0;
const ids = {}; for (const f of files) ids[resolve(root, f)] = [...(await readFile(join(root, f), 'utf8')).matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
for (const f of files) {
  const h = await readFile(join(root, f), 'utf8'), me = resolve(root, f);
  if ((h.match(/<h1/g) || []).length !== 1) bad.push(`${f}: not exactly one h1`);
  if (new Set(ids[me]).size !== ids[me].length) bad.push(`${f}: repeated id`);
  for (const [k, re] of [['title', /<title>(.*?)<\/title>/], ['desc', /name="description" content="(.*?)"/]]) { const v = h.match(re)?.[1]; if (!v) bad.push(`${f}: no ${k}`); if (seen[k].has(v)) bad.push(`${f}: same ${k} as ${seen[k].get(v)}`); seen[k].set(v, f); if (k === 'desc' && v.length > 170) bad.push(`${f}: description ${v.length} characters`); }
  if (/<img(?![^>]*\salt=)/.test(h)) bad.push(`${f}: picture without alt`);
  if (/undefined|\[object|\bNaN\b|—|lorem|TODO/.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) bad.push(`${f}: leftover text`);
  if (/\$49\b|Basic Care|Turnkey Care|Full Engine|Starter site|\$999\b/.test(h)) bad.push(`${f}: old plan name or price`);
  for (const m of h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(m[1]);
  for (const [, u] of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:|sms:|data:)/.test(u)) continue; links++;
    let [p, hash] = u.split('#'); let t = p === '' ? me : p.startsWith('/') ? join(root, p === '/' ? 'index.html' : p) : resolve(dirname(me), p);
    if (!/\.\w+$/.test(t)) t += '.html';
    try { await access(t); } catch { bad.push(`${f}: broken link ${u}`); continue; }
    if (hash && p === '' && !ids[t].includes(hash)) bad.push(`${f}: missing #${hash}`);
  }
}
console.log(`${mode}: ${files.length} pages, ${links} links and files checked, ${bad.length} problems`); bad.forEach(b => console.log(' - ' + b)); process.exit(bad.length ? 1 : 0);
