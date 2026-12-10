import { SEARCH_PLANS, formatUsd, planPrice } from './pricing-catalog.ts';

// The services. Some already have their own long-standing pages (path points there); the rest are
// rendered from this file at /services/<slug>. The menu, footer, Services page, area pages and sitemap all
// list them from here, in this order.
//
// CONTENT NEEDED (marked below): Drone Video and Custom Ads go live with no prices, no sample work and no
// credentials listed. Fill in samples, credentials and priceNote when the real content is ready; empty
// sections stay hidden, so nothing unproven shows on the site.

export interface ServiceSample {
  title: string;                 // what the clip or photo shows, e.g. "Home listing flyover, Tomball"
  kind: 'video' | 'image';
  src: string;                   // a file in site/public (e.g. '/media/drone/listing.mp4') or a full https link
  poster?: string;               // still image shown before a video plays
  alt?: string;                  // describe an image for screen readers (videos use the title)
}

export interface Service {
  slug: string; path: string; name: string; nameEs: string; short: string;
  ownPage: boolean;              // true = rendered from this file at /services/<slug>
  title?: string; description?: string; h1?: string; intro?: string[];
  points?: { title: string; text: string }[];
  priceNote?: string;            // leave out to show "quoted after a free consultation" (no prices are claimed)
  pricingPath?: string;          // leave out when the service has no pricing page yet
  steps?: { title: string; text: string }[];   // "How it works"
  samples?: ServiceSample[];     // "Recent work": the section stays hidden until at least one is added
  credentials?: string[];        // licenses, certificates, insurance: hidden until filled in, list only what you can show
  faqs?: { q: string; a: string }[];
  related?: string[];            // slugs of other services to suggest at the bottom of the page
}

export const SERVICES: Service[] = [
  { slug: 'website-design', path: '/services/website-design', ownPage: true, name: 'Website Design', nameEs: 'Diseño web',
    short: 'Custom, mobile-first websites. No drag-and-drop templates.',
    title: 'Custom Website Design for Small Businesses', h1: 'Custom website design',
    description: 'Custom, mobile-first websites for small businesses in Greater Houston, SE Texas and SW Louisiana. Sites from $999, with optional monthly care.',
    intro: ['We design and build each site around your business: what customers need to know, what you want them to do, and how you want to look. Every site is built mobile-first and set up so search engines understand it.'],
    points: [
      { title: 'Planned with you', text: 'We start with a free consultation, in person or by phone, and write down the pages and features before any work starts.' },
      { title: 'Built to be found', text: 'Page titles, descriptions, structured data and a matching Google Business Profile.' },
      { title: 'Yours to grow', text: 'Add booking, payments, a blog or a client portal when you need them.' },
    ],
    priceNote: 'Starter sites from $999, Launch sites $1,500.', pricingPath: '/pricing/custom-builds',
    related: ['drone-video', 'custom-ads', 'local-seo'] },
  { slug: 'drone-video', path: '/services/drone-video', ownPage: true, name: 'Drone Video & Aerial Photos', nameEs: 'Video con dron y fotos aéreas',
    short: 'Aerial video and photos for properties, job sites, businesses and events.',
    title: 'Drone Video & Aerial Photos in Houston & SE Texas', h1: 'Drone video and aerial photography',
    description: 'Drone video and aerial photos for real estate, construction progress, local businesses and events across Greater Houston, SE Texas and SW Louisiana. Free quote.',
    intro: [
      'Show customers what a phone camera cannot: the whole property, the size of the job, the layout of the venue and where it sits in town. We plan each shoot around what the footage is for, then edit it into clips and photos sized for your website, Google listing, social channels and ads.',
      'We check the address, airspace, weather and site access before we quote. If a location cannot be flown, we tell you before any work starts.',
    ],
    points: [
      { title: 'Real estate and land', text: 'Aerial views of homes, acreage, lots and commercial buildings, with ground shots to match.' },
      { title: 'Construction progress', text: 'Flyovers from groundbreaking to finish for owners, lenders and your own marketing.' },
      { title: 'Business showcases', text: 'Your storefront, lot, shop or facility from above, and how easy it is to find.' },
      { title: 'Events and venues', text: 'Wide views of venues, grand openings and outdoor events where the location allows.' },
      { title: 'Edited and ready to post', text: 'Finished clips and still photos sized for your website, Google, social media and ads.' },
      { title: 'Built into your website', text: 'Use the footage as a homepage video on a new or existing site we build or maintain.' },
    ],
    steps: [
      { title: 'Free consultation', text: 'Tell us where, when and what the footage is for. We suggest shots and a plan.' },
      { title: 'Site and airspace check', text: 'We check the address and the rules for that spot, and give you a written quote.' },
      { title: 'Shoot day', text: 'We fly when the weather is right. If wind or rain moves the date, we reschedule with you.' },
      { title: 'Edit and deliver', text: 'You get edited video and photos, plus versions sized for each place you will use them.' },
    ],
    // CONTENT NEEDED: add your best clips and photos here, e.g.
    // { title: 'Home listing flyover, Tomball TX', kind: 'video', src: '/media/drone/tomball-listing.mp4', poster: '/media/drone/tomball-listing.jpg' },
    samples: [],
    // CONTENT NEEDED: list only what you hold and can show, e.g. 'FAA Part 107 Remote Pilot certificate' or insurance.
    credentials: [],
    // CONTENT NEEDED: add a priceNote (and a pricingPath) once drone pricing is set. Until then the page says quoted.
    faqs: [
      { q: 'Where do you fly?', a: 'We work across Greater Houston, SE Texas and SW Louisiana. Some spots near airports, heliports and stadiums need extra approval or cannot be flown at all, so we check every address before we quote.' },
      { q: 'What if the weather is bad?', a: 'Drones need calm, dry weather for safe flights and clean footage. We watch the forecast and move the shoot to the next good day with you.' },
      { q: 'Can you turn the footage into ads or a website video?', a: 'Yes. We can edit it into a homepage video, social clips and ad cuts, and use it in a website or ad campaign we build for you.' },
      { q: 'How much does a drone shoot cost?', a: 'Every shoot is quoted after a free consultation, based on the location, time on site and how much editing you need.' },
    ],
    related: ['custom-ads', 'video-production', 'website-design'] },
  { slug: 'custom-ads', path: '/services/custom-ads', ownPage: true, name: 'Custom Ads', nameEs: 'Anuncios personalizados',
    short: 'Ads designed for your business: social, video, Google and print.',
    title: 'Custom Ads Built for Your Business', h1: 'Custom ads, built for your business',
    description: 'Custom ads designed for your business: social and video ads, Google ads, flyers and print. Made by a local team serving Houston, SE Texas and SW Louisiana.',
    intro: [
      'No stock template with your logo dropped in. We learn what you sell, who buys it and what sets you apart, then design ads that look and sound like your business, in every size each platform needs.',
      'Run them yourself, or have us place and manage them. Google Ads management is part of our Local SEO service.',
    ],
    points: [
      { title: 'Social media ads', text: 'Image, carousel and short video ads for Facebook, Instagram and TikTok.' },
      { title: 'Video ads', text: 'Short ads cut from your own footage, our drone video or a new shoot.' },
      { title: 'Google ads', text: 'Search ad copy and display graphics that match your website.' },
      { title: 'Print and local', text: 'Print-ready flyers, door hangers, postcards, banners, yard signs and vehicle graphics.' },
      { title: 'Landing pages', text: 'A page on your site made for the ad, so a click turns into a call or a quote request.' },
      { title: 'Promotions and seasons', text: 'Ads for sales, holidays, grand openings and events.' },
    ],
    steps: [
      { title: 'Free consultation', text: 'Your business, your customers, your offer and where you want to advertise.' },
      { title: 'Concepts you approve', text: 'We write the copy and design the first ads. Nothing runs until you say so.' },
      { title: 'Every size and format', text: 'Each ad is made in the shapes and lengths every platform asks for.' },
      { title: 'Launch and adjust', text: 'Run them yourself or let us manage them. You always control the ad spend.' },
    ],
    // CONTENT NEEDED: add sample ads here (images or short videos), e.g.
    // { title: 'Facebook ad, landscaping company', kind: 'image', src: '/media/ads/landscaping-fb.jpg', alt: 'Before and after lawn photo with a spring discount' },
    samples: [],
    credentials: [],
    // CONTENT NEEDED: add a priceNote (and a pricingPath) once ad design pricing is set.
    faqs: [
      { q: 'Who pays for the ad placement?', a: 'Ad spend goes to the platform, such as Google, Meta or TikTok, from an account in your business name, and you set the budget. Our design and management are quoted separately.' },
      { q: 'Can you match my brand?', a: 'Yes. Send your logo, colors, photos and any past ads, and every new ad will match them.' },
      { q: 'Do you make the video for video ads?', a: 'We can cut ads from footage you already have, or shoot new video and drone footage for them.' },
      { q: 'How much do custom ads cost?', a: 'Every ad project is quoted after a free consultation, based on how many ads, sizes and platforms you need.' },
    ],
    related: ['drone-video', 'local-seo', 'website-design'] },
  { slug: 'website-maintenance', path: '/maintenance', ownPage: false, name: 'Website Maintenance', nameEs: 'Mantenimiento web',
    short: 'Hosting, security, backups, monitoring and edits every month.' },
  { slug: 'custom-app-development', path: '/services/custom-app-development', ownPage: false, name: 'Custom App Development', nameEs: 'Desarrollo de aplicaciones',
    short: 'Web and Google Play apps, client portals and secure logins.' },
  { slug: 'domain-leasing', path: '/domain-leasing', ownPage: false, name: 'Domain Leasing', nameEs: 'Arrendamiento de dominios',
    short: 'We register and manage your web address, DNS and email setup.' },
  { slug: 'business-solutions', path: '/services/business-solutions', ownPage: true, name: 'POS, CRM & Business Tools', nameEs: 'Punto de venta y CRM',
    short: 'Custom Square POS and a CRM with calendar sync.',
    title: 'Square POS, CRM and Business Tools', h1: 'POS, CRM and business tools',
    description: 'Custom point of sale on Square, a CRM with Google Calendar sync, invoicing and inventory for small businesses. Quoted after a free consultation.',
    intro: ['Run the front counter and the back office from one place. We build on Square for payments, then add the pieces your business needs: client records, jobs, invoices, inventory and bookings.'],
    points: [
      { title: 'Square payments', text: 'In-person and online payments with the processor many local businesses already use.' },
      { title: 'Client records and jobs', text: 'A simple CRM with Google Calendar sync so appointments and follow-ups do not slip.' },
      { title: 'Invoices and inventory', text: 'Send invoices, take deposits and keep stock counts in one system.' },
    ],
    priceNote: 'Custom POS from $1,500 and custom CRM from $2,500, quoted by scope.', pricingPath: '/pricing/custom-builds' },
  { slug: 'local-seo', path: '/services/local-seo', ownPage: true, name: 'Local SEO & Google Ads', nameEs: 'SEO local y anuncios',
    short: 'Google Business Profile, on-page SEO and managed ad campaigns.',
    title: 'Local SEO, Google Profile & Google Ads', h1: 'Local SEO and Google Ads',
    description: 'Google Business Profile setup, on-page SEO and managed Google Ads for local businesses. Monthly local SEO from $249; ads management from $299 plus ad spend.',
    intro: ['Most local customers start on Google. We make sure your listing, your website and your ads tell the same clear story, and we report each month on what changed. No one can promise rankings; we focus on the work that gives you the best chance.'],
    points: [
      { title: 'Google Business Profile', text: 'Complete, accurate listings with the right categories, photos, hours and service areas.' },
      { title: 'On-page SEO', text: 'Clear page titles, descriptions, headings and structured data on your site.' },
      { title: 'Managed ads', text: 'Google Ads campaigns set up and watched by a person, with spend you control.' },
    ],
    priceNote: 'Local SEO growth $249/mo. Google Ads management $299/mo plus ad spend.', pricingPath: '/pricing/custom-builds' },
  { slug: 'video-production', path: '/services/video-production', ownPage: true, name: 'Video Production', nameEs: 'Producción de video',
    short: 'Owner spotlights, promo videos and social clips, made by people.',
    title: 'Video Production for Local Businesses', h1: 'Video production',
    description: 'Owner Spotlight videos from $1,495, full promos, ads and social clips from $350 for local businesses. Or make your own in Video Studio.',
    intro: ['A short video of you and your team can do what a page of text cannot. We plan, shoot and edit videos for your website, Google listing and social channels, and you can make quick edits yourself in Vivid Video Studio.'],
    points: [
      { title: 'Owner Spotlight', text: 'A short, polished video about you and your business.' },
      { title: 'Promos and ads', text: 'Scripted promos and ad cuts sized for each platform.' },
      { title: 'Social clips', text: 'Vertical clips for Reels, TikTok and Shorts, one at a time or as a monthly plan.' },
    ],
    priceNote: 'Owner Spotlight from $1,495. Social clips $350 each or 5 for $1,500.', pricingPath: '/pricing/production' },
  { slug: 'ai-business-help', path: '/services/ai-business-help', ownPage: true, name: 'AI Search & Business Help', nameEs: 'Búsqueda con IA y ayuda',
    short: 'Answers with sources from Perplexity, Claude and Gemini, plus help running your business.',
    title: 'AI Search and Business Help', h1: 'AI search and business help',
    description: 'Vivid AI Search answers with numbered sources from Perplexity, Claude and Gemini, and helps with pricing, marketing, Google listings and reviews. Free plan available.',
    intro: ['Ask a question and get an answer you can check, with numbered sources. Then use the same place to write a price list, plan a promotion, or answer a review, and hand anything bigger to our local team.'],
    points: [
      { title: 'Answers you can check', text: 'Live web search with numbered sources, from the engine best suited to the question.' },
      { title: 'Business help', text: 'Marketing ideas, Google Business Profile tips, review replies and simple business plans.' },
      { title: 'A person when you need one', text: 'When a task needs real work, we can build it for you. WhatsApp us any time.' },
    ],
    priceNote: `Free plan available. Search Pro from ${formatUsd(planPrice(SEARCH_PLANS[1], 'annual'))}/mo billed yearly.`, pricingPath: '/pricing/search' },
];

export const serviceBySlug = (slug: string) => SERVICES.find(s => s.slug === slug && s.ownPage) ?? null;
