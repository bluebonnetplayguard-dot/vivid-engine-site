// Builds the static site. No packages needed:
//   node --experimental-strip-types web/build.mjs            -> web/public  (the real site)
//   node --experimental-strip-types web/build.mjs preview    -> web/preview (private preview: .html links, preview strip, noindex)
import { mkdir, writeFile, cp, rm, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUSINESS, AREAS, LOCAL, REGIONS, GUIDES, DOMAIN_FAQ, PACKAGES, CARE, APP_PLAN as APP, EXTRA_COSTS, PUBLIC_ADD_ONS as ADD_ONS, SERVICES, FAQS, ABOUT, LEGAL, EMAIL, PHONE, PHONE_E164, usd, svc } from './src/content.mjs';

const PREVIEW = process.argv[2] === 'preview';
const here = dirname(fileURLToPath(import.meta.url)), out = join(here, PREVIEW ? 'preview' : 'public');
const ORIGIN = BUSINESS.domain, SMS = 'sms:' + PHONE_E164, TEL = 'tel:' + PHONE_E164;
const UPDATED = 'December 26, 2026', LASTMOD = '2026-12-26';
// Facebook's counter for ads. Empty means off: no script loads and the privacy policy says so. Put the number here only after the owner approves the campaign.
const META_PIXEL = '';
const GOOGLE_VERIFY = 'oGxBUB5jaD7PPQU8dZCvdb4MuF65vvFE7iKbIjoa9o4'; // keeps the owner's Google Search Console access
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let depth = 0; // folders above the page being written, for relative links in the preview
const up = () => '../'.repeat(depth);
const href = path => {
  if (!path.startsWith('/')) return path;
  if (!PREVIEW) return path;
  const [p, hash] = path.split('#'); const f = p === '/' ? 'index.html' : p.slice(1) + '.html';
  return up() + f + (hash ? '#' + hash : '');
};
let here404 = false; // the 404 page can appear at any depth, so it needs absolute paths
const file = f => (PREVIEW || !here404 ? up() || './' : '/') + f;
const a = (path, text, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${href(path)}">${text}</a>`;

const V = 'M0 0H105L225 210 345 0H450L225 393Z', E = 'M429 83H595L554 155H491L462.5 205H530L489 277H421.5L395 323H523L483 393H251.5Z';
const mark = (v, x) => `<svg viewBox="0 0 595 393" aria-hidden="true"><path fill="${v}" d="${V}"/><path fill="${x}" d="${E}"/></svg>`;
const NAV = [['/services', 'Services'], ['/pricing', 'Pricing'], ['/areas', 'Areas'], ['/about', 'About'], ['/contact', 'Contact']];
const quote = (slug = '', cls = 'btn') => a('/contact' + (slug ? '#' + slug : ''), 'Get a free quote', cls);
const CTA = 'Schedule your journey today';
const meet = (cls = 'btn') => a('/consultation', CTA, cls);

const pages = [];
function page({ path, title, desc, body, ld = [], index = true, bodyClass = '', crumbs = [], crumbName = title }) {
  depth = path.split('/').length - 2; here404 = path === '/404';
  const html = typeof body === 'function' ? body() : body;
  const nav = NAV.map(([p, t]) => `<a href="${href(p)}"${path === p || path.startsWith(p + '/') ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  const full = title.includes('Vivid Engine') ? title : `${title} | Vivid Engine`;
  const lds = [...ld]; if (crumbs.length) lds.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['/', 'Home'], ...crumbs, [path, crumbName]].map(([p, n], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: ORIGIN + p })) });
  pages.push({ path, index, title: full, desc, html: `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${e(PREVIEW && path === '/' ? 'Vivid Engine website preview' : full)}</title>
${PREVIEW ? `<meta name="claude:search" content="Private preview of the redesigned Vivid Engine website, with an aerial illustration of a Gulf Coast town. Also known as: agency website redesign. Page: ${e(title)}.">\n` : ''}<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${e(desc)}">
${path === '/' && !PREVIEW ? `<meta name="google-site-verification" content="${GOOGLE_VERIFY}">\n` : ''}${PREVIEW || !index ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${ORIGIN}${path === '/' ? '/' : path}">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="Vivid Engine Solutions">
<meta property="og:title" content="${e(full)}"><meta property="og:description" content="${e(desc)}">
<meta property="og:url" content="${ORIGIN}${path}"><meta property="og:image" content="${ORIGIN}/social.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Vivid Engine. Websites, apps, ads and drone video for local businesses.">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0025D5">
<link rel="icon" href="${file('favicon.svg')}" type="image/svg+xml"><link rel="apple-touch-icon" href="${file('apple-touch-icon.png')}">
<link rel="preload" href="${file('red-hat-display.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${file('style.css')}">
${lds.map(x => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}${PREVIEW ? ' data-preview="1"' : ''}${!PREVIEW && META_PIXEL ? ` data-pixel="${META_PIXEL}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
${PREVIEW ? `<div class="strip"><span>Private preview of the local search pages. Nothing here is live yet.</span><fieldset><legend>Logo</legend><button type="button" data-pick-logo="new" aria-pressed="true">New</button><button type="button" data-pick-logo="current" aria-pressed="false">Current</button></fieldset></div>` : ''}
<header class="top"><div class="wrap">
<a class="brand" href="${href('/')}">${mark('#090E2E', '#0025D5')}${PREVIEW ? `<img src="${file('logo-current.webp')}" alt="" width="52" height="52">` : ''}Vivid Engine</a>
<nav class="nav" aria-label="Main">${nav}</nav>
${meet()}
<details class="menu"><summary>Menu</summary><nav aria-label="Main, phone">${nav}<a href="${href('/demo-preview')}">Demo previews</a><a href="${href('/consultation')}">${CTA}</a></nav></details>
</div></header>
<main id="main">
${html}
</main>
<footer><div class="wrap"><div class="cols">
<div>${mark('#fff', '#FF4F86')}<p>${e(BUSINESS.regionLine)}.<br>${e(BUSINESS.brandLine)}</p></div>
<div><h2>Services</h2><ul>${SERVICES.map(s => `<li>${a(s.path, e(s.name))}</li>`).join('')}</ul></div>
<div><h2>Areas</h2><ul>${REGIONS.map(x => `<li>${a('/areas/' + x.slug, x.name)}</li>`).join('')}${AREAS.map(x => `<li>${a('/areas/' + x.slug, `${x.city}, ${x.state}`)}</li>`).join('')}</ul></div>
<div><h2>Contact</h2><ul><li><a href="${SMS}">Text ${PHONE}</a></li><li><a href="${TEL}">Call us</a></li><li><a href="mailto:${EMAIL}">Email us</a></li><li>${a('/consultation', CTA)}</li><li>${a('/demo-preview', 'Demo previews')}</li><li>${a('/contact', 'Get a free quote')}</li><li>${a('/pricing', 'Pricing')}</li><li>${a('/launch', 'Help for new owners')}</li>${GUIDES.map(g => `<li>${a('/guides/' + g.slug, g.name)}</li>`).join('')}<li>${a('/faq', 'Questions')}</li><li>${a('/about', 'About')}</li></ul></div>
</div><div class="fine"><p>${e(BUSINESS.legalLine)} ${a('/privacy', 'Privacy')} and ${a('/terms', 'terms')}.</p><p>The pictures on this site are illustrations, not photos of client projects.</p></div></div></footer>
<script src="${file('site.js')}"></script>${PREVIEW && path === '/contact' ? '\n' + HOT : ''}
</body>
</html>
` });
}
const HOT = PREVIEW ? await readFile(join(here, 'src/preview-keep-form.html'), 'utf8').catch(() => '') : '';

// ---------- shared pieces ----------
const crumb = (trail, here) => `<nav class="crumb" aria-label="Breadcrumb">${[['/', 'Home'], ...trail].map(([p, t]) => a(p, t) + '<span aria-hidden="true">/</span>').join('')}<span aria-current="page">${e(here)}</span></nav>`;
const head = (trail, h1, lead, extra = '') => `<section class="blue"><div class="wrap head">${crumb(trail, h1)}<h1>${e(h1)}</h1><p class="lead">${e(lead)}</p>${extra}</div></section>`;
const close = (h = 'Tell us what you want people to see.', p = 'Tell us where you want your business to go, and we will help you map the way there. You get a written quote before any work starts.', slug = '') =>
  `<section class="close"><div class="wrap"><h2>${e(h)}</h2><div><p>${e(p)}</p><div class="row">${slug ? quote(slug, 'btn ink') : meet('btn ink')}<a class="btn line" href="${SMS}">Text us</a></div></div></div></section>`;
const faq = list => `<div class="faq">${list.map(f => `<details><summary>${e(f.q)}</summary><p>${e(f.a)}</p></details>`).join('')}</div>`;
const faqLd = list => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: list.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
const ticks = list => `<ul class="ticks">${list.map(t => `<li>${e(t)}</li>`).join('')}</ul>`;
const listLinks = list => `<ul class="list">${list.map(s => `<li>${a(s.path, `<b>${e(s.name)}</b><span>${e(s.short)}</span>`)}</li>`).join('')}</ul>`;
const steps = list => `<ol class="steps">${list.map(s => `<li><h3>${e(s.title)}</h3><p>${e(s.text)}</p></li>`).join('')}</ol>`;
const pts = list => `<div class="pts">${list.map(s => `<div><h3>${e(s.title)}</h3><p>${e(s.text)}</p></div>`).join('')}</div>`;
const img = (f, alt, w, h, lazy = true) => `<img src="${file(f)}" alt="${e(alt)}" width="${w}" height="${h}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'}>`;
const plan = (p, go = '/launch#' + p.id) => `<div${p.best ? ' class="best"' : ''}><h3>${e(p.name)}</h3><p class="fig">${p.startingFrom ? '<small style="margin:0 8px 0 0">from</small>' : ''}${usd(p.price)}<small>${p.billing === 'monthly' ? 'a month' : 'one time'}</small></p><p>${e(p.tagline)}</p>${ticks(p.includes)}<p class="limit">${e(p.limit)}</p>${a(go, p.id === 'rescue' ? 'Fix my website' : 'Ask about ' + p.name.replace(/^(New Business|Complete Digital|Professional).*/, m => ({ N: 'Launch', C: 'Complete', P: 'Professional' })[m[0]]), p.best ? 'btn' : 'btn ink')}</div>`;

// The nine cities at their real positions, with the I-10 cities joined.
const LNG = [-96.35, -91.7], LAT = [30.42, 29.38];
const at = c => [(c.lng - LNG[0]) / (LNG[1] - LNG[0]) * 100, (LAT[0] - c.lat) / (LAT[0] - LAT[1]) * 100];
const side = { katy: 'l', 'sugar-land': 'l', winnie: 'd', houston: 'u', beaumont: 'u', 'lake-charles': 'u', lafayette: 'u' };
const onMap = AREAS.filter(x => !x.offMap);
const map = now => {
  const road = ['katy', 'houston', 'winnie', 'beaumont', 'lake-charles', 'lafayette'].map(s => at(AREAS.find(x => x.slug === s)).map(n => n.toFixed(2)).join(','));
  const cur = x => x.slug === now ? ' aria-current="page"' : '';
  return `<nav aria-label="Cities we serve"><div class="map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${road.join(' ')}" fill="none" stroke="#0025D5" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>${onMap.map(x => { const [l, t] = at(x); return `<a class="${side[x.slug] || ''}" style="left:${l.toFixed(2)}%;top:${t.toFixed(2)}%" href="${href('/areas/' + x.slug)}"${cur(x)}>${x.city}</a>`; }).join('')}</div><ul class="towns">${[...AREAS].sort((p, q) => p.lng - q.lng).map(x => `<li><a href="${href('/areas/' + x.slug)}"${cur(x)}>${x.city}, ${x.state}</a></li>`).join('')}</ul></nav>`;
};

const bodyD = (c1, c2, c3, c4) => { // the drone, drawn to match the Canva artwork
  const rot = (x, y) => `<g class="r"><path d="M${x - 30} ${y - 9}Q${x} ${y - 5} ${x + 30} ${y - 9}L${x + 30} ${y - 1}Q${x} ${y + 9} ${x - 30} ${y - 1}Z" transform="rotate(${x > 100 ? 40 : -40} ${x} ${y})" fill="${c1}"/><circle cx="${x}" cy="${y}" r="8" fill="${c3}"/><circle cx="${x}" cy="${y}" r="3" fill="${c4}"/></g>`;
  return `<path d="M52 50L148 148M148 50L52 148" stroke="${c1}" stroke-width="13" stroke-linecap="round"/><path d="M80 64Q100 54 120 64L126 128Q100 146 74 128Z" fill="${c1}"/><path d="M80 64L92 60 88 134 74 128ZM120 64L108 60 112 134 126 128Z" fill="${c2}"/><circle cx="100" cy="141" r="11" fill="${c2}"/><circle cx="100" cy="142" r="6.5" fill="${c4}"/>${rot(52, 50)}${rot(148, 50)}${rot(52, 148)}${rot(148, 148)}`;
};
const D = '#090E2E';
const drone = `<div class="drone" style="--x:36%;--y:58%" aria-hidden="true"><svg class="shade" viewBox="0 0 200 200">${bodyD(D, D, D, D)}</svg><svg viewBox="0 0 200 200" style="position:relative">${bodyD('#fff', '#9DBEF2', '#FF4F86', D)}</svg></div>`;

const careRow = () => `<div class="care"><h3>${e(CARE.name)}</h3><p class="fig">${usd(CARE.price)}<small>a month</small></p><p>Hosting and SSL, security updates, daily backups, uptime monitoring and up to 1 hour of edits each month. ${e(CARE.limit)}</p></div><p class="extra">${e(EXTRA_COSTS)}</p>`;

// ---------- home ----------
const EG = [
  { id: 'cafe', pin: 'The café', x: 73, y: 24, dx: 57, dy: 12, slug: 'website-design', h: 'Someone looks up a café nearby.', p: 'They want the hours, the menu and a table. The website answers in one screen.', link: 'See website design',
    mock: '<div class="mock m-site" role="img" aria-label="Example phone website for a made-up café, with buttons for the menu and booking a table"><div class="phone" aria-hidden="true"><b>Coffee by the water</b><span>Open until 9 tonight</span><i>Book a table</i><i>See the menu</i></div></div>' },
  { id: 'marina', pin: 'The marina', x: 30, y: 85, dx: 20, dy: 66, slug: 'drone-video', h: 'The marina wants to show the whole dock.', p: 'A drone gets every slip and the way in from the water in a single shot.', link: 'See drone video',
    mock: '<div class="mock m-clip" role="img" aria-label="Example drone framing over the illustrated marina"></div>' },
  { id: 'road', pin: 'The road', x: 81, y: 60, dx: 92, dy: 46, slug: 'custom-ads', h: 'Cars pass all day without stopping.', p: 'One ad, cut to fit a banner, a phone and a yard sign, gives them a reason to turn in.', link: 'See custom ads',
    mock: '<div class="mock m-ads" role="img" aria-label="One made-up café ad shown in three shapes: banner, square and yard sign"><div aria-hidden="true">Turn in. Coffee’s on.</div><div aria-hidden="true">Coffee’s on.</div><div aria-hidden="true">Next right</div></div>' },
];
const main3 = [
  { s: svc('website-design'), f: 'websites.webp', c: 'b-sky', alt: 'Illustration: a website open on a laptop and a phone on a café counter, seen from above', h: 'Websites people can use from the parking lot', p: 'Custom pages that load fast, say what you do and where, and make the next step easy. No drag-and-drop templates.', list: ['Planned with you before any work starts', 'Built for phones first', 'Set up so Google understands it'], more: 'New websites start at $499.' },
  { s: svc('drone-video'), f: 'drone.webp', c: 'b-water', flip: 1, alt: 'Illustration: a white drone flying over blue water beside a beach, seen from above', h: 'Drone video that shows the whole place', p: 'Homes and land, job sites, storefronts and events, from above and from the ground, edited and sized for wherever you will use it.', list: ['We check the address and airspace before we quote', 'Bad weather moves the date', 'Clips and photos for your site, Google and ads'], more: 'Every shoot is quoted for the job.' },
  { s: svc('custom-ads'), f: 'ads.webp', c: 'b-ink', alt: 'Illustration: a billboard beside a coastal road and a pink-roofed building, seen from above', h: 'Ads that look and sound like you', p: 'We learn what you sell and who buys it, then design ads in every size each platform needs. Nothing runs until you approve it.', list: ['Facebook, Instagram, TikTok and Google', 'Flyers, banners, yard signs and vehicles', 'You set the ad budget'], more: 'Quoted for your job, in writing.' },
];
const LOCAL3 = () => [
  { title: 'We meet you in person', text: 'At your shop, office or job site. You talk to the people who do the work, about where you want to go next.' },
  { title: 'See a free demo preview', text: 'We can build a working preview on a private link, so you see it on your own phone before you approve the full build.' },
  { title: 'A custom domain', text: 'A web address and email that match your business name, set up for you, so you look established from day one.' },
  { title: 'Care that fits', text: 'Hosting, security, backups, monitoring and small edits for $99 a month. Month to month.' },
];
const business = {
  '@context': 'https://schema.org', '@type': 'ProfessionalService', '@id': ORIGIN + '/#business', name: BUSINESS.brandName, legalName: BUSINESS.legalName, url: ORIGIN + '/',
  image: ORIGIN + '/social.jpg', logo: ORIGIN + '/icon-512.png', email: EMAIL, telephone: PHONE_E164,
  address: { '@type': 'PostalAddress', addressLocality: 'Tomball', addressRegion: 'TX', addressCountry: 'US' },
  description: 'Locally owned web, app and advertising team based in Tomball, Texas. Custom websites, apps, local SEO, AI search visibility, ad management and website care for businesses in Southeast Texas and Southwest Louisiana, planned in person.',
  areaServed: [...REGIONS.flatMap(g => g.counties).map(name => ({ '@type': 'AdministrativeArea', name })), ...AREAS.map(x => ({ '@type': 'City', name: `${x.city}, ${x.state === 'TX' ? 'Texas' : 'Louisiana'}` }))],
  contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: PHONE_E164, email: EMAIL, availableLanguage: 'English' },
  knowsAbout: ['Website design', 'Custom app development', 'Local SEO', 'Generative engine optimization', 'Google Ads management', 'Website maintenance', 'Drone video'],
  makesOffer: SERVICES.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: ORIGIN + s.path } })),
};
page({ path: '/', title: 'Website Design & Apps in SE Texas & SW Louisiana | Vivid Engine', desc: 'Custom websites, apps, SEO and ads for local businesses in Southeast Texas and Southwest Louisiana. In-person consultations. New websites from $499.', ld: [business], body: () => `
<section class="hero"><div class="wrap">
<div class="say"><h1>Give your business a professional look, with a custom domain.</h1><p class="lead">Websites, apps and ads for Southeast Texas and Southwest Louisiana, planned with you in person. We are a local team, not a giant corporation.</p><div class="row">${meet()}${a('/demo-preview', 'Ask for a free demo preview', 'btn line')}</div></div>
<div class="town">${img('town.webp', 'Illustration of a Gulf Coast town from above: a café, a small marina, a road and pink spoonbills flying over blue water', 1200, 1200, false)}${drone}
<div role="tablist" aria-label="Pick a place in town">${EG.map((g, i) => `<button class="pin" type="button" role="tab" id="t-${g.id}" aria-controls="p-${g.id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-dx="${g.dx}" data-dy="${g.dy}" style="left:${g.x}%;top:${g.y}%">${g.pin}</button>`).join('')}</div></div>
<div class="eg">${EG.map((g, i) => `<div role="tabpanel" id="p-${g.id}" aria-labelledby="t-${g.id}"${i ? ' hidden' : ''}>${g.mock}<div><h2>${g.h}</h2><p>${g.p}</p>${a(svc(g.slug).path, g.link)}<p class="note">Made-up business, to show the idea.</p></div></div>`).join('')}</div>
</div></section>
<section class="skyb sec"><div class="wrap"><h2>Local people. Not a giant corporation.</h2>${pts(LOCAL3())}<div class="row" style="margin-top:36px">${a('/areas/southeast-texas', 'Southeast Texas', 'btn ink')}${a('/areas/southwest-louisiana', 'Southwest Louisiana', 'btn ink')}</div></div></section>
${main3.map(m => `<section class="band ${m.c}${m.flip ? ' flip' : ''}"><div class="pic ${m.c}">${img(m.f, m.alt, 1200, 900)}</div><div class="txt"><h2>${m.h}</h2><p class="lead">${m.p}</p>${ticks(m.list)}<div class="row">${a(m.s.path, 'More about ' + { 'website-design': 'websites', 'drone-video': 'drone video', 'custom-ads': 'custom ads' }[m.s.slug], m.c === 'b-sky' ? 'btn ink' : 'btn')}</div><p>${m.more}</p></div></section>`).join('\n')}
<section class="sec"><div class="wrap split"><div><h2>And the parts behind them</h2></div>${listLinks(SERVICES.filter(s => !['website-design', 'drone-video', 'custom-ads'].includes(s.slug)))}</div></section>
<section class="skyb sec"><div class="wrap"><h2>What a website costs</h2><p class="lead" style="margin-top:18px">One-time prices, with a written quote before any work starts.</p><div class="prices four">${PACKAGES.map(p => plan(p)).join('')}</div>${careRow()}<p style="margin-top:28px">${a('/pricing', 'See add-ons and app prices')}</p></div></section>
<section class="sec"><div class="wrap"><h2>How a project goes</h2>${steps([{ title: 'We meet', text: 'At your business or by phone. We look at what you have now and what you want.' }, { title: 'You get a written quote', text: 'The pages, shots or ads we will make, and the price. No work starts before you approve it.' }, { title: 'We make it', text: 'You see it as we go, on your own phone, and tell us what to change.' }, { title: 'It goes live', text: 'We launch the site, hand over the clips or place the ads. We can look after it after that.' }])}</div></section>
<section class="skyb sec"><div class="wrap"><h2>Based in Tomball, working along I-10</h2><p class="lead" style="margin-top:18px">Pick your city to see how we work there.</p>${map()}</div></section>
<section class="sec"><div class="wrap split"><div><h2>Questions people ask first</h2><p style="margin-top:18px">${a('/faq', 'All questions')}</p></div>${faq([FAQS[10], FAQS[11], FAQS[1], FAQS[3], FAQS[9]])}</div></section>
${close()}` });

// ---------- services ----------
page({ path: '/services', title: 'Services: Websites, Apps, SEO, Ads and Care', desc: 'Everything Vivid Engine does for local businesses: websites, apps, local SEO, AI search visibility, ad campaigns, video and website care.', crumbs: [], body: () => `
${head([], 'Services', 'One local team for how your business looks online, on video and in ads.')}
<section class="sec"><div class="wrap">${listLinks(SERVICES)}</div></section>${close()}` });
const art = { 'website-design': main3[0], 'drone-video': main3[1], 'custom-ads': main3[2] };
for (const s of SERVICES) page({ path: s.path, title: s.title, desc: s.description, crumbs: [['/services', 'Services']],
  ld: [{ '@context': 'https://schema.org', '@type': 'Service', name: s.name, description: s.description, url: ORIGIN + s.path, provider: { '@id': ORIGIN + '/#business', '@type': 'ProfessionalService', name: BUSINESS.brandName }, areaServed: AREAS.map(x => x.city + ', ' + x.state) }, ...(s.faqs?.length ? [faqLd(s.faqs)] : [])],
  body: () => { const m = art[s.slug]; return `
${m ? `<section class="band flip ${m.c === 'b-ink' ? 'b-ink' : m.c}"><div class="pic ${m.c}">${img(m.f, m.alt, 1200, 900, false)}</div><div class="txt">${crumb([['/services', 'Services']], s.h1)}<h1>${e(s.h1)}</h1><p class="lead">${e(s.intro[0])}</p><div class="row" style="margin-top:28px">${quote(s.slug, m.c === 'b-sky' ? 'btn ink' : 'btn')}</div></div></section>` : head([['/services', 'Services']], s.h1, s.intro[0], `<div class="row">${quote(s.slug)}</div>`)}
<section class="sec"><div class="wrap"><h2>What you get</h2>${s.intro[1] ? `<p class="lead" style="margin-top:18px">${e(s.intro[1])}</p>` : ''}${pts(s.points)}</div></section>
<section class="skyb sec"><div class="wrap split"><h2>What it costs</h2><div><p class="price">${e(s.priceNote || 'Quoted for your job, in writing.')}</p><p style="margin-top:16px">You get a written quote before any work starts. ${a('/pricing', 'See all prices')}</p></div></div></section>
${s.steps ? `<section class="sec"><div class="wrap"><h2>How it works</h2>${steps(s.steps)}</div></section>` : ''}
${s.faqs?.length ? `<section class="sec"${s.steps ? ' style="padding-top:0"' : ''}><div class="wrap split"><h2>Good to know</h2>${faq(s.faqs)}</div></section>` : ''}
${s.related ? `<section class="sec" style="padding-top:0"><div class="wrap split"><h2>Goes well with</h2>${listLinks(s.related.map(svc))}</div></section>` : ''}
${close(undefined, undefined, s.slug)}`; } });

// ---------- pricing ----------
const groups = [...new Set(ADD_ONS.map(x => x.group))];
page({ path: '/pricing', title: 'Website Prices, Website Care and Add-Ons', desc: 'Website Rescue $199, New Business Launch $499, Professional $995, Complete $1,495. Website Care $99 a month. Custom apps from $3,500. Written quote first.', body: () => `
${head([], 'Pricing', 'Builds are one-time. Website Care starts after launch and is optional. Every project gets a written quote before work starts.')}
<section class="sec"><div class="wrap"><h2>Websites</h2><div class="prices four">${PACKAGES.map(p => plan(p)).join('')}</div>${careRow()}</div></section>
<section class="skyb sec"><div class="wrap split"><div><h2>${e(APP.name)}</h2><p class="price" style="margin-top:14px">From ${usd(APP.price)}</p></div><div><p class="lead">${e(APP.tagline)}</p>${ticks(APP.includes)}<p style="margin:14px 0 22px">${e(APP.limit)}</p>${quote('custom-app-development', 'btn ink')}</div></div></section>
<section class="sec"><div class="wrap split"><div><h2>Add-ons</h2><p style="margin-top:18px">Add what you need, when you need it.</p></div><div>${groups.map((g, i) => `<table${i ? ' style="margin-top:52px"' : ''}><caption>${e(g.replace('&', 'and'))}</caption><tbody>${ADD_ONS.filter(x => x.group === g).map(x => `<tr><th scope="row">${e(x.name)}</th><td class="d">${e(x.detail)}</td><td>${e(x.display)}</td></tr>`).join('')}</tbody></table>`).join('')}</div></div></section>
<section class="skyb sec"><div class="wrap split"><h2>Drone video, custom ads and video</h2><div><p class="lead">Drone shoots and ad design are quoted for each job, in writing.</p><p style="margin-top:16px">${e(svc('video-production').priceNote)}</p></div></div></section>
${close()}` });

// ---------- areas ----------
const facts = list => list?.length ? `<section class="sec" style="padding-top:0"><div class="wrap"><p class="src">Sources: ${list.map(([n, u]) => `<a href="${u}" rel="noopener">${e(n)}</a>`).join('; ')}.</p></div></section>` : '';
const areaLinks = list => listLinks(list.map(x => ({ path: '/areas/' + x.slug, name: `${x.city}, ${x.state}`, short: x.h2 + '.' })));
const tx = x => ({ 'TX': 'Texas', 'LA': 'Louisiana' })[x];
const localLd = (name, path, served) => ({ '@context': 'https://schema.org', '@type': 'Service', name, serviceType: 'Website design', url: ORIGIN + path, areaServed: served, provider: { '@id': ORIGIN + '/#business', '@type': 'ProfessionalService', name: BUSINESS.brandName, url: ORIGIN + '/', telephone: PHONE_E164 } });
const region = slug => REGIONS.find(g => g.slug === slug);
page({ path: '/areas', title: 'Areas We Serve in Texas and Louisiana', desc: 'We meet businesses in person across Southeast Texas, Southwest Louisiana and Greater Houston. Based in Tomball, Texas.', body: () => `
${head([], 'Where we work', 'Based in Tomball, Texas. We drive to you, from Greater Houston through Southeast Texas to Southwest Louisiana.', `<div class="row">${meet()}</div>`)}
<section class="skyb sec"><div class="wrap">${map()}</div></section>
${REGIONS.map((g, i) => `<section class="sec"${i ? ' style="padding-top:0"' : ''}><div class="wrap split"><div><h2>${g.name}</h2><p style="margin-top:18px">${a('/areas/' + g.slug, 'More about ' + g.name)}</p></div>${areaLinks(AREAS.filter(x => x.region === g.name))}</div></section>`).join('\n')}
<section class="sec" style="padding-top:0"><div class="wrap split"><h2>Greater Houston</h2>${areaLinks(AREAS.filter(x => x.region === 'Greater Houston'))}</div></section>${close()}` });
for (const g of REGIONS) page({ path: '/areas/' + g.slug, title: g.title, crumbName: g.name, desc: g.description, crumbs: [['/areas', 'Areas']],
  ld: [localLd(`Website design in ${g.name}`, '/areas/' + g.slug, g.counties.map(name => ({ '@type': 'AdministrativeArea', name }))), faqLd([g.answer, ...g.faqs])],
  body: () => `
${head([['/areas', 'Areas']], g.h1, g.lead, `<div class="row">${meet()}${a('/demo-preview', 'Ask for a free demo preview', 'btn line')}</div>`)}
<section class="sec"><div class="wrap split"><h2>${e(g.answer.q)}</h2><p class="lead">${e(g.answer.a)}</p></div></section>
<section class="sec" style="padding-top:0"><div class="wrap split"><h2>Towns with their own page</h2>${areaLinks(g.towns.map(t => AREAS.find(x => x.slug === t)))}</div></section>
<section class="skyb sec"><div class="wrap"><h2>Good to know around here</h2>${pts(g.parts.map(([title, text]) => ({ title, text })))}</div></section>
<section class="sec"><div class="wrap split"><h2>What we can do for you</h2>${listLinks(['website-design', 'custom-app-development', 'local-seo', 'ai-search-visibility', 'ad-management', 'website-maintenance', 'custom-domains'].map(svc))}</div></section>
<section class="sec" style="padding-top:0"><div class="wrap split"><h2>Questions we hear</h2>${faq(g.faqs)}</div></section>
<section class="sec" style="padding-top:0"><div class="wrap split"><h2>Before you spend a dollar</h2>${listLinks(GUIDES.map(x => ({ path: '/guides/' + x.slug, name: x.name, short: x.short })))}</div></section>
${facts(g.sources)}${close(`Let’s sit down and talk about your business.`)}` });
for (const x of AREAS) { const L = LOCAL[x.slug], g = REGIONS.find(r => r.name === x.region); page({ path: '/areas/' + x.slug, title: x.title, crumbName: `${x.city}, ${x.state}`, desc: x.description, crumbs: [['/areas', 'Areas'], ...(g ? [['/areas/' + g.slug, g.name]] : [])],
  ld: [localLd(`Website design in ${x.city}, ${x.state}`, '/areas/' + x.slug, { '@type': 'City', name: `${x.city}, ${tx(x.state)}` }), ...(L ? [faqLd(L.faqs)] : [])],
  body: () => `
${head([['/areas', 'Areas'], ...(g ? [['/areas/' + g.slug, g.name]] : [])], L ? x.h1 : `${x.city}, ${x.state}`, L ? x.lead : 'Websites, apps, drone video and ads for local businesses.', `<div class="row">${meet()}${L ? a('/demo-preview', 'Ask for a free demo preview', 'btn line') : ''}</div>`)}
<section class="sec"><div class="wrap split"><h2>${e(x.h2)}</h2><div>${x.intro.map((t, i) => `<p${i ? ' style="margin-top:18px"' : ' class="lead"'}>${e(t)}</p>`).join('')}</div></div></section>
${L ? `<section class="skyb sec"><div class="wrap"><h2>${e(L.plan.h)}</h2>${pts(L.plan.items)}</div></section>
<section class="sec"><div class="wrap split"><h2>What we can do for you here</h2>${listLinks(['website-design', 'custom-app-development', 'local-seo', 'ad-management', 'website-maintenance'].map(svc))}</div></section>
<section class="sec" style="padding-top:0"><div class="wrap split"><h2>Questions from ${x.city}</h2>${faq(L.faqs)}</div></section>` : `<section class="sec" style="padding-top:0"><div class="wrap split"><h2>What we can do for you here</h2>${listLinks([svc('website-design'), svc('custom-app-development'), svc('ad-management'), svc('local-seo')])}</div></section>
<section class="sec" style="padding-top:0"><div class="wrap split"><h2>Who we work well with</h2><div>${ticks(x.focus)}</div></div></section>`}
<section class="${L ? 'sec" style="padding-top:0' : 'skyb sec'}"><div class="wrap split"><h2>Nearby</h2><div><p class="lead">We also work in ${x.nearby.slice(0, -1).join(', ')} and ${x.nearby.at(-1)}.</p><p style="margin-top:14px">${g ? a('/areas/' + g.slug, 'All of ' + g.name) : a('/areas', 'All areas')}</p></div></div></section>
${facts(L?.sources)}${close(`Let’s talk about your ${x.city} business.`)}` }); }

// ---------- consultation, demo preview, guides ----------
const PKG_SLUG = { rescue: 'website-rescue', launch: 'new-business-launch', professional: 'professional-website', complete: 'complete-digital-launch' };
const form = (preset, button, landing = false) => `<form id="quote" action="/api/quote" method="post" novalidate data-sms="${SMS}">
<label for="name">Your name<input id="name" name="name" autocomplete="name" required aria-describedby="name-err"><span class="err" id="name-err" role="alert"></span></label>
<label for="business">Business name<input id="business" name="business" autocomplete="organization"></label>
<label for="phone">Phone<input id="phone" name="phone" type="tel" autocomplete="tel" aria-describedby="phone-err"><span class="err" id="phone-err" role="alert"></span></label>
<label for="email">Email<input id="email" name="email" type="email" autocomplete="email" aria-describedby="email-err"><span class="err" id="email-err" role="alert"></span></label>
<label for="city">Your town<input id="city" name="city" autocomplete="address-level2"></label>
<label for="service">What do you need?<select id="service" name="service">${[['not-sure', 'Not sure yet'], ...(landing ? PACKAGES.map(p => [PKG_SLUG[p.id], `${p.name}, ${usd(p.price)}`]) : []), ['consultation', 'An in-person consultation'], ['demo-preview', 'A demo preview build'], ...SERVICES.map(s => [s.slug, s.name])].map(([v, t]) => `<option value="${v}"${v === preset ? ' selected' : ''}>${e(t)}</option>`).join('')}</select></label>
<label for="reach">Best way to reach you<select id="reach" name="reach"><option value="phone">Phone call</option><option value="text">Text</option><option value="email">Email</option></select></label>
${landing ? `<label for="now_site">Your website now, if you have one<input id="now_site" name="now_site" autocomplete="url" inputmode="url"></label>
<label for="best_time">Best time to talk<select id="best_time" name="best_time"><option value="">Any time</option><option>Weekday morning</option><option>Weekday afternoon</option><option>Weekday evening</option><option>Saturday</option></select></label>` : ''}
<label class="full" for="message">Tell us about it<textarea id="message" name="message" maxlength="2000"></textarea></label>
<div class="hp" aria-hidden="true"><label for="leave-empty">Leave this empty<input id="leave-empty" name="_gotcha" tabindex="-1" autocomplete="off"></label></div>
<div class="full"><button class="btn" type="submit">${button}</button></div>
<p class="said" role="status" aria-live="polite"></p>
<p class="full">We use your details only to answer you. ${a('/privacy', 'Privacy policy')}</p>
</form>`;
const consult = [FAQS[10], FAQS[11],
  { q: 'What should I bring?', a: 'Nothing special. If you have them: your logo, a few photos, your prices, and the names of two websites you like.' },
  { q: 'What happens after we meet?', a: 'You get a written quote with the pages, features and price. No work starts, and nothing is charged, before you approve it.' }, FAQS[9]];
page({ path: '/consultation', title: 'Schedule a Website Consultation', desc: 'Meet with a local web team at your business in Southeast Texas or Southwest Louisiana. Talk through your goals, see free demo previews, get a written quote.', ld: [faqLd(consult)], body: () => `
${head([], CTA, 'Sit down with a local web team and tell us where you want your business to go. We listen first, then guide you to the option that suits you best, with the price in writing. We are a local team, not a giant corporation.', `<div class="row"><a class="btn" href="${TEL}">Call ${PHONE}</a><a class="btn line" href="${SMS}">Text us</a></div>`)}
<section class="sec"><div class="wrap split wide"><div><h2 style="margin-bottom:28px">Pick a way to start</h2>${form('consultation', 'Ask for my consultation')}</div>
<div><h2 style="font-size:1.6rem">What you can ask for</h2>${ticks(['A new website, from $499', 'Help with one you started, $199', 'An app, from $1,500', 'A free demo preview you open on your phone', 'Local SEO and visibility in AI answers', 'Google, Facebook and other ad campaigns, run for you', 'Website Care after launch, $99 a month'])}</div></div></section>
<section class="skyb sec"><div class="wrap"><h2>How it goes</h2>${steps([{ title: 'We come to you', text: 'Your shop, office, job site or kitchen table, anywhere from Greater Houston to Southwest Louisiana.' }, { title: 'You get it in writing', text: 'Pages, features and price. You decide in your own time.' }, { title: 'See a demo preview', text: 'If you want one, we build a working preview on a private link so you can try it first.' }, { title: 'We build and look after it', text: 'You approve it on your phone, we launch, and we can keep caring for it.' }])}</div></section>
<section class="sec"><div class="wrap split"><h2>Good to know</h2>${faq(consult)}</div></section>` });
const demo = [FAQS[11],
  { q: 'Will the public see my demo?', a: 'No. It sits on a private link and is hidden from search engines. It goes public only if you approve the full build.' },
  { q: 'Can I change things after I see it?', a: 'Yes, that is the point. Tell us what is wrong and what you like, and we use it to write the final plan and quote.' },
  { q: 'Can you make a demo of an app?', a: 'Yes. For apps we can show a clickable version of the main screens, so you can test the idea before paying to build all of it.' }];
page({ path: '/demo-preview', title: 'Demo Preview Builds: See Your Website First', desc: 'See your website or app idea working on your own phone before you approve the full build. Free demo previews for SETX and SWLA businesses.', ld: [faqLd(demo)], body: () => `
${head([], 'See it on your phone before you say yes', 'It is hard to picture a website from a quote. So after we meet, we can build a free demo preview: a working first version with your name, your services and your photos, on a private link.', `<div class="row">${a('/contact#demo-preview', 'Ask for a free demo preview', 'btn')}<a class="btn line" href="${SMS}">Text us</a></div>`)}
<section class="sec"><div class="wrap"><h2>What a demo shows you</h2>${pts([{ title: 'Your first screen', text: 'What a customer sees in the first five seconds, with your name and what you do.' }, { title: 'How it feels on a phone', text: 'Tap the call button, open the menu, read a service page. You will know quickly if it is right.' }, { title: 'Your own look', text: 'Your colors, logo and real photos where you have them. We do not show you someone else’s site with your name on it.' }])}</div></section>
<section class="skyb sec"><div class="wrap"><h2>How to get one</h2>${steps([{ title: 'Meet', text: 'We talk through your business and your goals, in person or by phone.' }, { title: 'Agree what it covers', text: 'Which page or screens we build for the demo, and when you will have it.' }, { title: 'Open the link', text: 'On your phone, with your partner, at your own speed.' }, { title: 'Decide', text: 'Approve the full build from the written quote, ask for changes, or stop there.' }])}</div></section>
<section class="sec"><div class="wrap split"><h2>Good to know</h2>${faq(demo)}</div></section>
${close('Want to see yours?', 'Tell us your business and your town. We will set up a time to talk.', 'demo-preview')}` });
// ---------- /launch: the page the ads point to ----------
const STUCK = [
  { id: 'rescue', ask: 'I started on Wix, Squarespace or GoDaddy and stopped', h: 'Let us finish what you started.', t: 'We fix up to 5 things on the site you already have: the form, the phone layout, the domain, the email. If starting over makes more sense, your $199 comes off a new site within 30 days.' },
  { id: 'launch', ask: 'I just opened and have no website', h: 'Get open online.', t: 'Up to 3 pages that say what you do, where, and how to reach you, with a custom domain and one business mailbox set up. You send words and photos, we do the rest.' },
  { id: 'professional', ask: 'I have a site, but it doesn’t look like my work', h: 'Look like the business you already are.', t: 'Up to 5 pages with the words written for you, set up for local search, with visitor counts so you can see what people do.' },
  { id: 'complete', ask: 'I need booking and a way to keep up with inquiries', h: 'Stop losing track of people.', t: 'Up to 8 pages with online booking, and every inquiry saved in one list so nobody waits on a lost text.' },
];
const landFaq = [FAQS[6], FAQS[1],
  { q: 'Can you promise customers or a Google ranking?', a: 'No, and nobody honest can. We build a site that is quick, clear and easy to act on, set it up so search engines can read it, and show you what visitors do.' },
  { q: 'What do you need from me?', a: 'What you do, where you work, how people should reach you, and any photos you have. If you don’t have words or a logo yet, tell us and we will plan around it.' },
  FAQS[9], FAQS[7],
  { q: 'Is the sample site a real customer?', a: 'No. Gumbo & Grade is a made-up business we built to show our work. We label our samples so you always know.' }];
const pkg = id => PACKAGES.find(p => p.id === id);
const demoLink = (text, cls) => `<a class="${cls}" href="${PREVIEW ? up() + 'demo/gumbo-and-grade.html' : '/demo/gumbo-and-grade'}">${text}</a>`;
page({ path: '/launch', title: 'Website Help for New Business Owners', desc: 'Stuck building your own website? A local Tomball team fixes it or builds a new one. Website Rescue $199, New Business Launch $499. Free written quote.', ld: [faqLd(landFaq)], bodyClass: 'landing', body: () => `
<section class="blue open"><div class="wrap">
<div><h1>Building a business is hard enough. Your website shouldn’t be.</h1><p class="lead">Frustrated trying to build your own website? Vivid Engine Solutions provides professional website development, business automation and real local support.</p><div class="row"><a class="btn" href="#quote-form">${CTA}</a><a class="btn line" href="${TEL}">Call ${PHONE}</a></div></div>
<figure><img src="${file('demo-phone.webp')}" alt="A phone showing our sample contractor website, with a lit job site at night and a button to build a quote" width="640" height="1271" fetchpriority="high"><figcaption>Our sample site. The business is made up.</figcaption></figure>
</div></section>
<section class="sec"><div class="wrap"><h2>Where are you stuck?</h2>
<div class="stuck"><fieldset><legend class="vh">Pick the one that sounds like you</legend>${STUCK.map((s, i) => `<label><input type="radio" name="stuck" value="${s.id}"${i ? '' : ' checked'}><span>${e(s.ask)}</span></label>`).join('')}</fieldset>
<div class="fits">${STUCK.map(s => `<div class="fit" data-fit="${s.id}"><h3>${e(s.h)}</h3><p>${e(s.t)}</p><p class="fig">${usd(pkg(s.id).price)}<small>${e(pkg(s.id).name)}</small></p><a class="btn" href="#quote-form" data-want="${PKG_SLUG[s.id]}">${s.id === 'rescue' ? 'Get professional help with your website' : 'Start building your business today'}</a></div>`).join('')}</div></div></div></section>
<section class="shown"><div class="wrap"><div><h2>Want a website like this?</h2><p class="lead">We made up a contractor called Gumbo &amp; Grade to show you how we build. Walk the job site, regrade a wet yard and put together a quote. Try it on your phone.</p><div class="row">${demoLink('Open the sample site', 'btn')}<a class="btn line" href="#quote-form">Talk to us about yours</a></div></div>
${demoLink(`<img src="${file('demo-wide.webp')}" alt="The sample site on a computer: a night job site with a house, wet concrete and an excavator, and the headline We move dirt so water moves on" width="1440" height="860" loading="lazy">`, 'wide')}</div></section>
<section class="skyb sec" id="prices"><div class="wrap"><h2>Prices you can see before you call</h2><p class="lead" style="margin-top:18px">One time, with the limits written down.</p><div class="prices four">${PACKAGES.map(p => plan(p, '#quote-form').replace('href="', `data-want="${PKG_SLUG[p.id]}" href="`)).join('')}</div>${careRow()}</div></section>
<section class="sec"><div class="wrap"><h2>What happens next</h2>${steps([{ title: 'We talk', text: 'At your business, over coffee or by phone. Tell us where you want to go, and bring whatever you have, even if it’s half a Wix site.' }, { title: 'You get it in writing', text: 'Pages, price and date. Nothing starts and nothing is charged until you say yes.' }, { title: 'You see it on your phone', text: 'We send a private link while we build, and you tell us what to change.' }, { title: 'It goes live', text: 'We launch it, show you how it works, and stay around if you want Website Care.' }])}</div></section>
<section class="skyb sec"><div class="wrap split"><h2>A real person, close by</h2><div><p class="lead">We’re based in Tomball. We meet owners in person in Tomball, Magnolia, Cypress, Spring, The Woodlands, Conroe and across Greater Houston, and we drive to Southeast Texas and Southwest Louisiana.</p><p style="margin-top:16px">When something breaks, you call or text the people who built it. ${a('/areas', 'See where we work')}</p></div></div></section>
<section class="sec" id="quote-form"><div class="wrap split wide"><div><h2 style="margin-bottom:12px">${CTA}</h2><p style="margin-bottom:28px">Tell us how to reach you and when suits you. We reply within one business day to set the time.</p>${form('not-sure', 'Ask for my consultation', true)}</div>
<div><h2 style="font-size:1.6rem">Rather talk now?</h2><dl class="ways"><dt>Call or text</dt><dd><a href="${TEL}">${PHONE}</a><br><a href="${SMS}">Send a text</a></dd><dt>Email</dt><dd><a href="mailto:${EMAIL}" style="overflow-wrap:anywhere">${EMAIL}</a></dd></dl></div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap split"><h2>Good to know</h2>${faq(landFaq)}</div></section>
<div class="stick"><a href="${TEL}">Call</a><a href="#quote-form">Schedule your journey</a></div>` });
page({ path: '/guides', title: 'Guides for Local Business Owners', desc: 'Plain guides for business owners in Southeast Texas and Southwest Louisiana: website costs and getting a new business online.', body: () => `
${head([], 'Guides', 'Plain answers for people who own a business here and would rather be running it.')}
<section class="sec"><div class="wrap">${listLinks(GUIDES.map(x => ({ path: '/guides/' + x.slug, name: x.name, short: x.short })))}</div></section>${close()}` });
for (const g of GUIDES) page({ path: '/guides/' + g.slug, title: g.title, crumbName: g.name, desc: g.description, crumbs: [['/guides', 'Guides']],
  ld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.description, datePublished: LASTMOD, dateModified: LASTMOD, mainEntityOfPage: ORIGIN + '/guides/' + g.slug, image: ORIGIN + '/social.jpg', author: { '@type': 'Organization', name: BUSINESS.brandName, url: ORIGIN + '/' }, publisher: { '@id': ORIGIN + '/#business', '@type': 'Organization', name: BUSINESS.brandName } }],
  body: () => `
${head([['/guides', 'Guides']], g.h1, g.lead)}
<section class="sec" style="padding-top:clamp(28px,4vw,48px)"><div class="wrap"><div class="prose"><p>Updated ${UPDATED}</p>${g.parts.map(([h, ps]) => `<h2>${e(h)}</h2>${ps.map(p => `<p>${e(p)}</p>`).join('')}`).join('')}</div></div></section>
${facts(g.sources)}<section class="sec" style="padding-top:0"><div class="wrap split"><h2>Where to next</h2>${listLinks([...GUIDES.filter(x => x !== g).map(x => ({ path: '/guides/' + x.slug, name: x.name, short: x.short })), ...REGIONS.map(x => ({ path: '/areas/' + x.slug, name: x.name, short: x.short })), svc('website-design')])}</div></section>${close()}` });

// ---------- about, faq, contact, legal, thanks, 404 ----------
page({ path: '/about', title: 'About Us', desc: 'Vivid Engine Solutions is a small, locally owned web, app and advertising team based in Tomball, Texas. We meet clients in person.', body: () => `
${head([], 'About Vivid Engine', ABOUT[0])}
<section class="sec"><div class="wrap split"><h2>One team, so it all matches</h2><div>${ABOUT.slice(1).map((t, i) => `<p class="${i ? '' : 'lead'}"${i ? ' style="margin-top:18px"' : ''}>${e(t)}</p>`).join('')}</div></div></section>
<section class="skyb sec"><div class="wrap"><h2>What you can count on</h2>${pts([{ title: 'A person you can meet', text: 'We come to your business when we can. Phone works too.' }, { title: 'A price in writing', text: 'You approve the scope and the cost before we start.' }, { title: 'No false promises', text: 'We will not promise a Google ranking or a number of customers. We will tell you what we plan to do and why.' }])}</div></section>${close()}` });
page({ path: '/faq', title: 'Questions and Answers', desc: 'Answers about website cost, timing, demo previews, custom domains, maintenance, drone video and ads from Vivid Engine Solutions.', ld: [faqLd([...FAQS, ...svc('drone-video').faqs, ...svc('custom-ads').faqs])], body: () => `
${head([], 'Questions and answers', 'Straight answers on cost, timing and how we work.')}
<section class="sec"><div class="wrap split"><h2>Websites and care</h2>${faq(FAQS)}</div></section>
<section class="sec" style="padding-top:0"><div class="wrap split"><h2>Drone video</h2>${faq(svc('drone-video').faqs)}</div></section>
<section class="sec" style="padding-top:0"><div class="wrap split"><h2>Custom ads</h2>${faq(svc('custom-ads').faqs)}</div></section>${close('Still have a question?')}` });
page({ path: '/contact', title: 'Get a Free Quote', desc: 'Ask for a free quote on a website, app, SEO, ads or video. In person or by phone, from Greater Houston to SW Louisiana.', body: () => `
${head([], 'Get a free quote', 'Tell us a little about your business. We reply within one business day.')}
<section class="sec"><div class="wrap split wide">
${form('not-sure', 'Send my request')}
<div><h2 style="font-size:1.6rem">Other ways to reach us</h2><dl class="ways"><dt>Text or call</dt><dd><a href="${SMS}">Text us</a> or call <a href="${TEL}">${PHONE}</a></dd><dt>Email</dt><dd><a href="mailto:${EMAIL}" style="overflow-wrap:anywhere">${EMAIL}</a></dd><dt>Based in</dt><dd>Tomball, Texas. We come to you across our service area.</dd></dl></div>
</div></section>` });
if (META_PIXEL) LEGAL.privacy.parts.find(([h]) => h === 'Cookies')[1][0] = 'This website uses a small counter from Meta, the company behind Facebook and Instagram. It sets a cookie and tells Meta that a page was opened or a request was sent, so we know which ads work. It never gets what you type in a form. If your browser sends a Global Privacy Control signal, the counter stays off.';
for (const [k, d] of Object.entries(LEGAL)) page({ path: '/' + k, title: d.title, desc: d.description, body: () => `
${head([], d.title, d.intro)}
<section class="sec" style="padding-top:clamp(28px,4vw,48px)"><div class="wrap"><div class="prose"><p>Last updated ${UPDATED}</p>${d.parts.map(([h, ps]) => `<h2>${e(h)}</h2>${ps.map(p => `<p>${e(p)}</p>`).join('')}`).join('')}</div></div></section>` });
page({ path: '/thanks', title: 'Request received', desc: 'We have your request.', index: false, body: () => head([], 'We have your request', 'Thanks. We will reply within one business day.', `<div class="row">${a('/', 'Back to the homepage', 'btn')}</div>`) });
page({ path: '/404', title: 'Page not found', desc: 'That page is not here.', index: false, body: () => head([], 'That page is not here', 'It may have moved when we rebuilt the site. These links cover most things.', `<div class="row">${a('/', 'Go to the homepage', 'btn')}${a('/services', 'See services', 'btn line')}${a('/contact', 'Contact us', 'btn line')}</div>`) });

// ---------- write ----------
await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true });
for (const p of pages) { const f = join(out, p.path === '/' ? 'index.html' : p.path.slice(1) + '.html'); await mkdir(dirname(f), { recursive: true }); await writeFile(f, p.html); }
await cp(join(here, 'assets'), out, { recursive: true });
if (!PREVIEW) await rm(join(out, 'logo-current.webp'));
for (const f of ['style.css', 'site.js']) await cp(join(here, 'src', f), join(out, f));
// The sample contractor site is its own small site, copied as it is with its two links filled in.
await cp(join(here, 'demo'), join(out, 'demo'), { recursive: true });
{ const f = join(out, 'demo/gumbo-and-grade.html'), t = await readFile(f, 'utf8'); await writeFile(f, t.replaceAll('{{LAUNCH}}', PREVIEW ? '../launch.html#quote-form' : '/launch#quote-form').replaceAll('{{HOME}}', PREVIEW ? '../index.html' : '/')); }
if (!PREVIEW) {
  const list = pages.filter(p => p.index);
  await writeFile(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map(p => `<url><loc>${ORIGIN}${p.path}</loc><lastmod>${LASTMOD}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  await writeFile(join(out, 'robots.txt'), `User-agent: *\nDisallow: /api/\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
  // Old addresses that people or Google may still have.
  // Short plain-text summary for AI tools that look for it. Google does not use it; it costs nothing to keep correct.
  await writeFile(join(out, 'llms.txt'), `# ${BUSINESS.brandName}\n\n> ${business.description}\n\nContact: ${PHONE} (call or text), ${EMAIL}. Based in Tomball, Texas. Meets clients in person from Greater Houston through Southeast Texas to Southwest Louisiana. No office in Beaumont or Lake Charles.\n\nPrices: ${PACKAGES.map(p => `${p.name} ${usd(p.price)} one time (${p.includes[0].toLowerCase()})`).join('; ')}; ${CARE.name} ${usd(CARE.price)} a month; ${APP.name} from ${usd(APP.price)}. Written quote before any work starts.\n\n## Pages\n${list.filter(p => !['/privacy', '/terms'].includes(p.path)).map(p => `- [${p.title}](${ORIGIN}${p.path}): ${p.desc}`).join('\n')}\n`);
  const R = { '/quote': '/contact', '/start': '/consultation', '/demo': '/demo-preview', '/starter-website': '/launch', '/new-business': '/launch', '/website-help': '/launch', '/domain-leasing': '/custom-domains', '/domains': '/custom-domains', '/setx': '/areas/southeast-texas', '/swla': '/areas/southwest-louisiana', '/support': '/contact', '/help': '/faq', '/process': '/', '/portfolio': '/services', '/privacy-policy': '/privacy', '/legal': '/terms', '/legal/privacy': '/privacy', '/legal/*': '/terms',
    '/service-areas': '/areas', '/service-areas/beaumont-tx': '/areas/beaumont', '/service-areas/lake-charles-la': '/areas/lake-charles', '/service-areas/*': '/areas', '/locations/beaumont-web-design': '/areas/beaumont', '/locations/lake-charles-app-development': '/areas/lake-charles',
    '/services/website-maintenance': '/maintenance', '/services/domain-leasing': '/custom-domains', '/services/google-ads': '/services/ad-management', '/services/website-care': '/maintenance', '/services/ai-business-help': '/services', '/pricing/*': '/pricing', '/video': '/services/video-production', '/video/*': '/services/video-production', '/build': '/services/website-design', '/build/*': '/services/website-design', '/business/*': '/services', '/vivid-estimator': '/pricing' };
  await writeFile(join(out, '_redirects'), Object.entries(R).map(([k, v]) => `${k} ${v} 301`).join('\n') + '\n');
  await writeFile(join(out, '_headers'), `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Strict-Transport-Security: max-age=31536000\n  Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:${META_PIXEL ? ' https://www.facebook.com' : ''};${META_PIXEL ? " script-src 'self' https://connect.facebook.net; connect-src 'self' https://www.facebook.com https://connect.facebook.net;" : ''} form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'\n/*.woff2\n  Cache-Control: public, max-age=31536000, immutable\n/*.webp\n  Cache-Control: public, max-age=604800\n`);
}
console.log(`${pages.length} pages -> ${out}`);
