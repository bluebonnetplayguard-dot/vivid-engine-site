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

import { NEW_AREAS, LOCAL } from './local.mjs';
export { LOCAL, REGIONS, GUIDES } from './local.mjs';

export const EMAIL = 'info@vividenginesolutions.com';
// The phone number on the whole site. Change it here only, then rebuild. Text and call, no WhatsApp on this line.
export const PHONE = '(346) 913-1275';
export const PHONE_E164 = '+1' + PHONE.replace(/\D/g, '');
export const usd = n => '$' + n.toLocaleString('en-US');

// The owner asked (Dec 26, 2026) to keep the domain lease plan and its price off the public site. Who holds a domain must still be
// clear to a customer before they sign, so the public answer points to the written agreement. Do not remove that sentence.
export const DOMAIN_FAQ = { q: 'Who is the domain registered to?', a: 'It depends on the plan you choose, and your written agreement says so before you sign: who the domain is registered to, what it costs, and what happens to it if you leave. Already own a domain? Keep it, and we will connect it.' };
export const FAQS = [...RAWFAQ.slice(0, 9).map(f => ({ q: f.q, a: f.a.replace('Yes — that’s the point. One vendor', 'Yes. One vendor').replace('adds one domain,', 'adds care of one custom domain,').replace('backups, a domain,', 'backups, care of one custom domain,').replace('Starter is $999 one-time for up to 5 pages.', 'A one-page Starter website is $299 one-time. Business is $999 for up to 5 pages.').replace('A typical small business site launches in 2 to 4 weeks.', 'A simple one-page site may be ready in one day once we have your words and photos. A typical larger site launches in 2 to 4 weeks.') })),
  DOMAIN_FAQ,
  { q: 'Do you really meet in person?', a: 'Yes. We come to your business anywhere from Greater Houston through Southeast Texas to Southwest Louisiana. The first consultation is free, in person or by phone.' },
  { q: 'What is a demo preview build?', a: 'After we meet, we can build a working preview of your site on a private link. You open it on your own phone before you approve the full build. The demo preview is free. We agree at the consultation what it covers.' },
];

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
    faqs: [FAQS[1], FAQS[3], FAQS[5], FAQS[7]] }),
  pick('custom-app-development', { title: 'Custom App Development', h1: 'Custom app development', description: APP.description.replace('SETX & SWLA', 'SE Texas and SW Louisiana'),
    intro: ['Apps built around how your business runs: customer apps, booking, point of sale, client portals and staff tools. Planned with you in person and maintained by the same local team.'],
    points: APP.sections[0].cards.map(c => ({ title: c.title.replace('&', 'and'), text: c.paragraphs[0] })),
    steps: APP.sections[3].steps.map(([title, text]) => ({ title: title.replace('&', 'and'), text })),
    priceNote: 'An installable app with a Google Play listing starts at $1,500. Full custom apps start at $3,500.',
    faqs: APP.faqs.map(([q, a]) => ({ q, a: a.replace(', and larger projects can be financed', '') })), related: ['business-solutions', 'website-design', 'website-maintenance'] }),
  pick('local-seo', { name: 'Local SEO', short: 'Show up when people nearby search for what you do.', title: 'Local SEO for SETX & SWLA Businesses', h1: 'Local SEO',
    description: 'Local SEO for Southeast Texas and Southwest Louisiana businesses: Google Business Profile, useful pages, titles and monthly work. $249 a month.',
    points: [...by['local-seo'].points.slice(0, 2), { title: 'Pages for your towns', text: 'Useful pages for the places you really serve, each with its own details. Never the same page copied ten times.' }, { title: 'Reviews, the right way', text: 'A simple habit and a direct link for asking real customers. No paid or made-up reviews.' }],
    priceNote: 'Local SEO growth is $249 a month.',
    faqs: [
      { q: 'Can you promise a top spot on Google?', a: 'No, and no one can. We focus on the work that gives you the best chance and report each month on what changed.' },
      { q: 'How soon will I see traffic from SEO?', a: 'Plan on months, not days, above all for a new website. If you need calls now, ads can run while the SEO work builds.' },
    ], related: ['ai-search-visibility', 'ad-management', 'website-design'] }),
  { slug: 'ai-search-visibility', path: '/services/ai-search-visibility', name: 'AI Search Visibility (GEO)', short: 'Help ChatGPT, Google AI and other assistants find and describe you correctly.',
    title: 'AI Search Visibility (GEO) for Local Businesses', h1: 'Get found in AI answers',
    description: 'GEO for local businesses in Southeast Texas and Southwest Louisiana: clear facts, useful pages and listings that AI search can read and quote.',
    intro: ['People now ask ChatGPT, Google and Siri who to call. This work, often called generative engine optimization or GEO, makes sure the facts about your business are easy to find, easy to read and the same everywhere.', 'There is no secret file or trick. Google says its AI features need no special markup, and that original, useful content matters most. So that is where we spend the time.'],
    points: [
      { title: 'Facts that match', text: 'Your name, phone, hours, services and towns, written the same on your site, Google listing and main directories.' },
      { title: 'Pages that answer', text: 'Real questions from your customers with a direct answer first: what it costs, how long it takes, where you go.' },
      { title: 'Something only you can say', text: 'Your prices, your process and your own job photos. Copied text gives an assistant no reason to mention you.' },
      { title: 'Open to the right crawlers', text: 'We check that search engines and AI assistants are not blocked by accident, and that pages load without scripts.' },
      { title: 'Labels for machines', text: 'Structured data that states who you are, what you do and where, matching what people see on the page.' },
      { title: 'A monthly check', text: 'We ask the main assistants the questions your customers ask, and show you what they said.' },
    ],
    priceNote: 'Quoted with local SEO after a free consultation.',
    faqs: [
      { q: 'Can you promise that ChatGPT will recommend me?', a: 'No, and be careful with anyone who does. The answers change by person and by day. We can fix what keeps you out and show you what changes.' },
      { q: 'Is GEO different from SEO?', a: 'Mostly it is good SEO done with care. AI search reads many of the same pages, so clear facts and useful pages help in both.' },
      { q: 'How long does it take?', a: 'Corrections to your own site and listings can show within weeks. Being mentioned more often usually takes months.' },
    ], related: ['local-seo', 'ad-management', 'website-design'] },
  { slug: 'ad-management', path: '/services/ad-management', name: 'Google & Other Ad Campaigns', short: 'Google, Facebook, Instagram and more, set up and watched by a person.',
    title: 'Google Ads & Social Ad Management for Local Businesses', h1: 'Ad campaigns, run for you',
    description: 'Google, Facebook and Instagram ad campaigns set up and managed for SETX and SWLA businesses. Your budget, your towns. From $299 a month plus ad spend.',
    intro: ['When you need calls this month, ads are the fastest tool. We pick the searches and towns worth paying for, write the ads, build the page they land on and watch the spend.', 'You approve the budget before anything runs, and the ad money goes to the platform from an account in your business name.'],
    points: [
      { title: 'Google search ads', text: 'Show up when someone nearby types what you sell. We block the searches that waste money.' },
      { title: 'Facebook and Instagram', text: 'Reach people in the towns you serve before they search. Good for new businesses and offers.' },
      { title: 'Other platforms', text: 'TikTok, YouTube, Nextdoor and Bing when your customers are there.' },
      { title: 'A page made for the ad', text: 'One offer, one form, one phone number, and it loads fast on a phone.' },
      { title: 'Calls and forms counted', text: 'You see which ad brought each request, not only how many people clicked.' },
      { title: 'A plain monthly report', text: 'What you spent, what came in, and what we will change next.' },
    ],
    priceNote: 'Google Ads management is $299 a month plus ad spend. Other platforms are quoted after a free consultation.',
    faqs: [
      { q: 'How much should I spend on ads?', a: 'Start with an amount you can lose while you learn, for a set number of weeks. We look up what your searches cost in your towns first, and tell you if the numbers do not work.' },
      { q: 'Who owns the ad account?', a: 'You do. It is opened in your business name and stays with you if you stop working with us.' },
      { q: 'Do you design the ads too?', a: 'Yes. Search ads are part of management. Image and video ads are quoted by the piece.' },
    ], related: ['custom-ads', 'local-seo', 'ai-search-visibility'] },
  pick('drone-video'), pick('custom-ads', { related: ['drone-video', 'ad-management', 'website-design'], intro: [by['custom-ads'].intro[0], 'Run them yourself, or have us place and manage them.'] }),
  pick('video-production', { intro: ['A short video of you and your team can do what a page of text cannot. We plan, shoot and edit videos for your website, Google listing and social channels.'],
    description: 'Owner Spotlight videos from $1,495, full promos, ads and social clips from $350 for local businesses in Houston, SE Texas and SW Louisiana.',
    faqs: [
      { q: 'Can you add drone footage?', a: 'Yes. We can plan a drone shoot for the same day where the location allows it, and cut the two together.' },
      { q: 'Where can I use the videos?', a: 'On your website, your Google listing, social channels and in ads. We size the cuts for each one.' },
    ], related: ['drone-video', 'custom-ads', 'website-design'] }),
  pick('website-maintenance', { title: 'Small Business Website Maintenance Plans', h1: 'Website care, from light upkeep to full monitoring', short: 'Light monthly upkeep to full monitoring, edits and reports.',
    description: 'Small business website maintenance, from light monthly upkeep at $49 to full care at $99 with monitoring, edits, a report and priority support.',
    intro: ['Hosting, security, updates, backups and monitoring for your business website, so you can run your business instead of watching your site.'],
    points: [
      { title: 'Updates and security', text: 'We keep the website software current and apply security updates.' },
      { title: 'Backups and monitoring', text: 'Daily backups and uptime monitoring, with a person looking at anything that needs attention.' },
      { title: 'Edits and support', text: 'Turnkey Care includes up to one hour of edits each month for hours, photos, services and offers.' },
    ],
    priceNote: 'Basic Care is $49 a month. Turnkey Care is $99 a month.', faqs: [FAQS[4], FAQS[6], FAQS[7]], related: ['website-design', 'custom-domains', 'local-seo'] }),
  pick('business-solutions', { faqs: [
      { q: 'Do I have to use Square?', a: 'Our point of sale work is built on Square, so card payments run through your own Square account.' },
      { q: 'What does it cost?', a: 'Custom POS starts at $1,500 and a custom CRM at $2,500. You get a written quote based on what you need.' },
    ], related: ['custom-app-development', 'website-design', 'local-seo'] }),
  { slug: 'custom-domains', path: '/custom-domains', name: 'Custom Domains & Business Email', short: 'Your business name as your web address, set up and looked after.',
    title: 'Custom Domains & Business Email', h1: 'Get a professional look with a custom domain',
    description: 'A custom web address and matching email for your business, set up and connected for you. Help choosing the name, DNS, SSL and renewals.',
    intro: ['yourbusiness.com on the truck, the card and the quote looks established. A free address with another company in the middle does not. We help you pick the name, set it up and connect it to your website and email.'],
    points: [
      { title: 'A name people can spell', text: 'We check what is available and suggest names that are short, clear and easy to say over the phone.' },
      { title: 'Setup handled', text: 'DNS settings, SSL certificate and the connection to your website, done for you.' },
      { title: 'Email that matches', text: 'Business email at your web address is $6 per person a month. Forwarding to the inbox you already use is available too.' },
      { title: 'Renewals watched', text: 'We keep track of the renewal date so your site and email do not go dark.' },
      { title: 'Already have a domain?', text: 'Keep it. We connect it to your new website and leave it registered where it is.' },
      { title: 'Everything in writing', text: DOMAIN_FAQ.a.split('. ')[0] + '.' },
    ],
    priceNote: 'Quoted with your website, in writing, before anything is registered.', faqs: [DOMAIN_FAQ, { q: 'Which ending should I use, .com or something else?', a: 'Use .com when a good one is available, because people type it out of habit. If it is taken, a clear name with another ending beats a long, confusing .com.' }], related: ['website-design', 'website-maintenance', 'local-seo'] },
];
export const svc = slug => SERVICES.find(s => s.slug === slug);

// The old area titles mention AI search, which this site does not offer.
const AREA_FIX = {
  houston: { title: 'Website Design, Drone Video & Ads in Houston, TX', description: 'Custom websites, drone video and ads for Houston small businesses, from the Heights to the Energy Corridor. Free consultation, in person or by phone.' },
  lafayette: { title: 'Lafayette, LA Web Design, Drone Video & Ads', description: 'Custom websites, drone video and ads for Lafayette and Acadiana businesses. Mobile-first sites, online payments and monthly care plans.' },
};
AREAS.push(...NEW_AREAS);
for (const a of AREAS) Object.assign(a, AREA_FIX[a.slug], LOCAL[a.slug]);

// Pricing rows for the public page. The domain lease row stays off the site (see DOMAIN_FAQ).
const hide = x => x.id !== 'domain';
export const PUBLIC_ADD_ONS = ADD_ONS.filter(hide);
for (const p of PLANS) p.includes = p.includes.map(t => t === '1 domain included' ? 'Care of 1 custom domain' : t === 'Everything in Starter' ? 'Everything in Business' : t);
// $299 Starter website: the owner's own ad text, Dec 27, 2026. What it includes is a SUGGESTION the owner still has to confirm.
// The $999 plan was also called Starter, so on this site it is shown as Business.
PLANS[0].name = 'Business'; PLANS[0].tagline = 'A full site for businesses that need more than one page.';
for (const x of SERVICES) for (const k of ['priceNote', 'description']) if (x[k]) x[k] = x[k].replace('Starter sites from $999, Launch sites $1,500.', 'Starter website $299. Business sites $999, Launch sites $1,500.').replace('Sites from $999', 'Sites from $299');
export const STARTER = { price: 299, path: '/starter-website',
  includes: ['One page with your name, services, photos, hours and service area', 'Clean, professional, mobile-friendly design', 'Tap-to-call and text buttons', 'Contact form'],
  extras: 'Domain registration, hosting and additional services are priced separately, and your written quote lists them.',
  time: 'A simple site may be ready in one day once we have your words and photos.' };

export const ABOUT = [
  'Vivid Engine Solutions is a locally owned web, video and advertising team based in Tomball, Texas. We work with small and mid-sized businesses from the Houston area through Beaumont and Lake Charles to Lafayette.',
  'We build custom websites and apps, run local SEO and ad campaigns, and shoot drone and ground video. Because one team does it all, your website, your footage and your ads look like they belong to the same business.',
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
      ['Cookies', ['This website does not set advertising or analytics cookies.', 'If you arrive from an ad, the ad adds a short tag to the web address. Your browser holds that tag until you close the tab, and if you send us a request we save it with your message so we know which ad worked.']],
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
