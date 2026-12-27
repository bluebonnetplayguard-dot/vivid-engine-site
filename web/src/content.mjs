// Wording for the new site. Services, areas, prices, FAQ and the business name still come from ../site/src (one source).
import { readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
const cfg = f => new URL('../../site/src/' + f, import.meta.url);
export const { BUSINESS } = await import(cfg('config/business.ts'));
export const { AREAS } = await import(cfg('config/areas.ts'));
export const { PLANS, ADD_ONS } = await import(cfg('config/pricing.js'));
const { SERVICES: RAW } = await import(cfg('config/services.ts'));
const { default: APP } = await import(cfg('data/regional/appDevelopment.js'));

// seoFaqs.js uses the app's "@/" shortcut, so load a copy with the full path.
const tmp = fileURLToPath(new URL('./.faqs.tmp.mjs', import.meta.url));
await writeFile(tmp, (await readFile(cfg('data/seoFaqs.js'), 'utf8')).replace("'@/config/pricing'", `'${cfg('config/pricing.js').href}'`));
const { FAQS: RAWFAQ } = await import(pathToFileURL(tmp).href); await rm(tmp);

export const EMAIL = 'info@vividenginesolutions.com';
// CONFIRM WITH OWNER: this is the number the old site showed. One place to change it: site/src/config/business.ts
// The phone number on the whole site. Change it here only, then rebuild. Text and call, no WhatsApp on this line.
export const PHONE = '(346) 913-1275';
export const PHONE_E164 = '+1' + PHONE.replace(/\D/g, '');
export const usd = n => '$' + n.toLocaleString('en-US');

export const FAQS = RAWFAQ.map(f => ({ q: f.q, a: f.a.replace('Yes — that’s the point. One vendor', 'Yes. One vendor') }));

const by = Object.fromEntries(RAW.map(s => [s.slug, s]));
const pick = (slug, extra = {}) => ({ ...by[slug], ...extra });
// Left out on purpose: "AI Search & Business Help" needs the old app and database, which are offline.
export const SERVICES = [
  pick('website-design', { related: ['drone-video', 'custom-ads', 'local-seo'],
    steps: [
      { title: 'Free consultation', text: 'We look at your current site if you have one, and at what your customers need to find.' },
      { title: 'Written quote', text: 'You see the pages, the features and the price before any work starts.' },
      { title: 'Design and build', text: 'You see it on your own phone as we go and tell us what to change.' },
      { title: 'Launch', text: 'We connect your domain and go live. Monthly care is separate and up to you.' },
    ],
    faqs: [RAWFAQ[1], RAWFAQ[3], RAWFAQ[5], RAWFAQ[7]] }),
  pick('drone-video'), pick('custom-ads'),
  pick('video-production', { intro: ['A short video of you and your team can do what a page of text cannot. We plan, shoot and edit videos for your website, Google listing and social channels.'],
    description: 'Owner Spotlight videos from $1,495, full promos, ads and social clips from $350 for local businesses in Houston, SE Texas and SW Louisiana.',
    faqs: [
      { q: 'Can you add drone footage?', a: 'Yes. We can plan a drone shoot for the same day where the location allows it, and cut the two together.' },
      { q: 'Where can I use the videos?', a: 'On your website, your Google listing, social channels and in ads. We size the cuts for each one.' },
    ], related: ['drone-video', 'custom-ads', 'website-design'] }),
  pick('local-seo', { priceNote: 'Local SEO growth is $249 a month. Google Ads management is $299 a month plus ad spend.',
    faqs: [
      { q: 'Can you promise a top spot on Google?', a: 'No, and no one can. We focus on the work that gives you the best chance and report each month on what changed.' },
      { q: 'Who pays for the ads?', a: 'You set the ad budget and it goes to Google. Our management fee is separate.' },
    ], related: ['custom-ads', 'website-design', 'business-solutions'] }),
  pick('website-maintenance', { title: 'Website Maintenance Plans', h1: 'Website maintenance',
    description: 'Website maintenance for small businesses: hosting, security, backups, monitoring and edits. Basic Care $49/mo, Turnkey Care $99/mo.',
    intro: ['Hosting, security, updates, backups and monitoring for your business website, so you can run your business instead of watching your site.'],
    points: [
      { title: 'Updates and security', text: 'We keep the website software current and apply security updates.' },
      { title: 'Backups and monitoring', text: 'Daily backups and uptime monitoring, with a person looking at anything that needs attention.' },
      { title: 'Edits and support', text: 'Turnkey Care includes up to one hour of edits each month for hours, photos, services and offers.' },
    ],
    priceNote: 'Basic Care is $49 a month. Turnkey Care is $99 a month.', faqs: [RAWFAQ[4], RAWFAQ[6], RAWFAQ[7]], related: ['website-design', 'domain-leasing', 'local-seo'] }),
  pick('custom-app-development', { title: 'Custom App Development', h1: 'Custom app development', description: APP.description.replace('SETX & SWLA', 'SE Texas and SW Louisiana'),
    intro: ['Apps built around how your business runs: customer apps, booking, point of sale, client portals and staff tools. Planned with you in person and maintained by the same local team.'],
    points: APP.sections[0].cards.map(c => ({ title: c.title.replace('&', 'and'), text: c.paragraphs[0] })),
    steps: APP.sections[3].steps.map(([title, text]) => ({ title: title.replace('&', 'and'), text })),
    priceNote: 'An installable app with a Google Play listing starts at $1,500. Full custom apps start at $3,500.',
    faqs: APP.faqs.map(([q, a]) => ({ q, a: a.replace(', and larger projects can be financed', '') })), related: ['business-solutions', 'website-design', 'website-maintenance'] }),
  pick('business-solutions', { faqs: [
      { q: 'Do I have to use Square?', a: 'Our point of sale work is built on Square, so card payments run through your own Square account.' },
      { q: 'What does it cost?', a: 'Custom POS starts at $1,500 and a custom CRM at $2,500. You get a written quote based on what you need.' },
    ], related: ['custom-app-development', 'website-design', 'local-seo'] }),
  pick('domain-leasing', { title: 'Domain Leasing', h1: 'Domain leasing',
    description: 'Lease a business web address for $9.95 a month. We handle registration, DNS, SSL and renewals. Leasing does not transfer ownership.',
    intro: ['We find, register and look after your web address, including the technical settings and renewals, for one monthly price.'],
    points: [
      { title: 'A name that fits', text: 'A web address that matches your business name.' },
      { title: 'Setup handled', text: 'DNS settings, SSL certificate and the connection to your website.' },
      { title: 'Renewals handled', text: 'We renew it, so it does not lapse.' },
      { title: 'Email forwarding', text: 'Mail to your new address lands in the inbox you already use.' },
    ],
    priceNote: '$9.95 a month per domain. Leasing does not transfer ownership of the domain to you.', faqs: [RAWFAQ[9], RAWFAQ[10]], related: ['website-design', 'website-maintenance', 'local-seo'] }),
];
export const svc = slug => SERVICES.find(s => s.slug === slug);

// The old area titles mention AI search, which this site does not offer.
const AREA_FIX = {
  houston: { title: 'Website Design, Drone Video & Ads in Houston, TX', description: 'Custom websites, drone video and ads for Houston small businesses, from the Heights to the Energy Corridor. Free consultation, in person or by phone.' },
  lafayette: { title: 'Lafayette, LA Web Design, Drone Video & Ads', description: 'Custom websites, drone video and ads for Lafayette and Acadiana businesses. Mobile-first sites, online payments and monthly care plans.' },
};
for (const a of AREAS) Object.assign(a, AREA_FIX[a.slug]);

export const ABOUT = [
  'Vivid Engine Solutions is a locally owned web, video and advertising team based in Tomball, Texas. We work with small and mid-sized businesses from the Houston area through Beaumont and Lake Charles to Lafayette.',
  'We build custom websites and apps, shoot drone and ground video, and design ads. Because one team does all three, your website, your footage and your ads look like they belong to the same business.',
  'We meet in person when we can. You get a written quote before work starts, you see the work as it is made, and we can look after the site once it is live.',
];

// Privacy and terms: only the parts of the old drafts that apply to a site with a quote form and no accounts.
// REVIEW NEEDED: the old drafts were marked "not reviewed", and so are these.
const entity = `${BUSINESS.brandName}, a d/b/a of ${BUSINESS.legalName}`;
export const LEGAL = {
  privacy: { title: 'Privacy policy', description: 'What Vivid Engine Solutions collects when you ask for a quote, how it is used, and your choices.',
    intro: `This policy explains what ${entity}, collects through vividenginesolutions.com, how we use it, and your choices. We do not sell personal information.`,
    parts: [
      ['What we collect', ['When you ask for a quote we collect what you type in the form: your name, business, phone, email, city and message. We also note which ad or link brought you to the site. If you contact us by phone, text or email, we keep that conversation to help you.', 'Our hosting provider, Cloudflare, processes basic technical data such as your browser type and IP address to deliver the site and protect it from abuse.']],
      ['How we use it', ['To answer you, prepare quotes, do the work you hire us for, and keep the records the law requires.']],
      ['Cookies', ['This website does not set advertising or analytics cookies.']],
      ['Client systems we build', ['Data you or your customers enter into a website, CRM or POS we build for you belongs to you and is used only to run and support those tools.']],
      ['Your choices', ['You can ask to see, correct or delete your information. We respond within 30 days. Some records, such as invoices, are kept as the law requires.']],
      ['Children', ['Our services are not directed to children under 13, and we do not knowingly collect their information.']],
      ['Contact', [`Questions about privacy: ${EMAIL} or ${PHONE}.`]],
    ] },
  terms: { title: 'Terms', description: 'The terms for using vividenginesolutions.com and for projects with Vivid Engine Solutions.',
    intro: `These terms apply when you use vividenginesolutions.com and the services offered there by ${entity}.`,
    parts: [
      ['Projects we build for you', ['Custom work is governed by the written quote or agreement you approve. Monthly care plans are separate from one-time builds.']],
      ['Prices on this site', ['Prices that say "from" are starting prices. Your written quote has the final price. Sales tax may apply.']],
      ['Using this site', ['Use the site for lawful purposes, and do not try to disrupt it or get around its security.']],
      ['Limits of liability', ['To the extent the law allows, our total liability for any claim is limited to the amount you paid us in the 12 months before the claim. We are not liable for indirect or consequential losses.']],
      ['Changes and contact', [`We may update these terms and will change the date above when we do. Questions: ${EMAIL} or ${PHONE}. These terms are governed by the laws of Texas.`]],
    ] },
};
