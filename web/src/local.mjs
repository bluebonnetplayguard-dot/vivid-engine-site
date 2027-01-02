// Southeast Texas and Southwest Louisiana: regions, towns and guides. Facts here carry a source; keep it that way.
// Rules for this file: no invented office, client, review or result. We are based in Tomball and drive to meetings.
const FRED = ['U.S. Bureau of Labor Statistics, Jefferson County, Q2 2026', 'https://fred.stlouisfed.org/series/ENU4824520510'];
const FREDO = ['U.S. Bureau of Labor Statistics, Orange County, Q1 2026', 'https://fred.stlouisfed.org/data/ENU4836120510'];
const DREW = ['McNeese State University, Drew Center quarterly data, August 2026', 'https://www.mcneesedrewecon.org/wp-content/uploads/2026/08/Drew-CBEA-Quarterly-Data-August-2026.pdf'];
const SCOTT = ['American Press, October 7, 2026', 'https://americanpress.com/2026/10/07/economist-warns-tariffs-war-offsetting-us-economic-momentum/'];
const LAMAR = ['Lamar University SBDC', 'https://www.sbdc.uh.edu/sbdc/Lamar_University_SBDC.asp'];
const MCN = ['Louisiana SBDC at McNeese', 'https://louisianasbdc.org/lsbdc-at-mcneese-state-university'];
const TXSOS = ['Texas Secretary of State, name filings', 'https://www.sos.texas.gov/corp/namefilingsfaqs.shtml'];
const LASOS = ['Louisiana Secretary of State, trade names', 'https://www.sos.la.gov/BusinessServices/HTMLPages/TradeNameTrademarkAndServiceMarkFilingInstructions.htm'];
const PADATA = ['Data USA, Port Arthur, 2024', 'https://datausa.io/profile/geo/port-arthur-tx/'];

// New area pages. Same shape as site/src/config/areas.ts, plus the parts in LOCAL below.
export const NEW_AREAS = [
  { slug: 'port-arthur', city: 'Port Arthur', state: 'TX', county: 'Jefferson County', region: 'Southeast Texas', lat: 29.885, lng: -93.94, offMap: true, nearby: ['Nederland', 'Groves', 'Port Neches', 'Beaumont'] },
  { slug: 'orange', city: 'Orange', state: 'TX', county: 'Orange County', region: 'Southeast Texas', lat: 30.093, lng: -93.7366, offMap: true, nearby: ['Vidor', 'Bridge City', 'West Orange', 'Beaumont'] },
  { slug: 'sulphur', city: 'Sulphur', state: 'LA', county: 'Calcasieu Parish', region: 'Southwest Louisiana', lat: 30.2366, lng: -93.3774, offMap: true, nearby: ['Westlake', 'Carlyss', 'Vinton', 'Lake Charles'] },
];

export const LOCAL = {
  beaumont: {
    title: 'Website Designer in Beaumont, TX', h1: 'Website design in Beaumont, Texas',
    description: 'Websites, apps, SEO and ads for Beaumont businesses. We drive over and plan it with you in person. New websites from $499.',
    lead: 'We sit down with you at your business, plan the site together, and can build a free demo preview for you to try on your own phone.',
    h2: 'Built around how Beaumont buys',
    intro: [
      'Jefferson County has about 5,600 private business locations, so most customers here have a choice. They look you up on a phone, often between shifts, and call the business that answers first: are you open, do you come to my side of town, and what does it cost.',
      'We build Beaumont sites to answer those three questions on the first screen, with a call button, a text button and a short form. The services you want more of get their own page, because one page called "Services" rarely shows up for anything.',
    ],
    plan: { h: 'Pages we would start a Beaumont business with', items: [
      { title: 'One page per money-making service', text: 'An air conditioning company needs repair, replacement and maintenance on separate pages, each with a price range if you can give one.' },
      { title: 'A real service area page', text: 'Name the places you truly go, such as the West End, Lumberton or Nederland, and say what a trip outside town costs.' },
      { title: 'A storm page you can switch on', text: 'Hours, emergency number and what you can do before and after a hurricane. Written now, ready to publish when it matters.' },
      { title: 'Work for plants and contractors', text: 'If you bid industrial jobs, a page with your trades, insurance and safety paperwork saves the buyer a phone call.' },
    ] },
    faqs: [
      { q: 'Do you have an office in Beaumont?', a: 'No. We are based in Tomball, Texas, about 100 miles away, and we drive to Beaumont for meetings. You get a person at your table, not a call center.' },
      { q: 'How much does a website cost for a Beaumont business?', a: 'New Business Launch is $499 for up to 3 pages, Professional is $995 for up to 5 and Complete is $1,495 for up to 8 with booking. All are one-time prices. Your domain and mailbox are billed at cost, and Website Care with hosting is optional at $99 a month. You see the full price in writing before we start.' },
      { q: 'Can you help my Google listing too?', a: 'Yes. Google Business Profile setup comes with a Business site, and we match the name, phone, hours and services on both so they do not disagree.' },
      { q: 'Is there free help for new businesses in Beaumont?', a: 'Yes. The Small Business Development Center at Lamar University gives no-cost, confidential advice to businesses in Hardin, Jasper, Newton and northern Jefferson counties. It is a good first stop for a plan or a loan.' },
    ],
    sources: [FRED, LAMAR],
  },
  'port-arthur': {
    title: 'Website Design in Port Arthur & Mid-County, TX', h1: 'Website design for Port Arthur and Mid-County',
    description: 'Websites, apps and local search help for Port Arthur, Nederland, Groves and Port Neches. In-person planning and clear one-time prices from $499.',
    lead: 'For Port Arthur, Nederland, Groves and Port Neches. We come to you, plan it at your counter or kitchen table, and put the price in writing.',
    h2: 'One area, four towns, two kinds of customer',
    intro: [
      'South Jefferson County businesses serve neighbors who have known them for years and crews who arrived last month for a project. The neighbor already has your number. The newcomer has a phone, a lunch break and a map.',
      'A good site here serves both. It says which of the four towns you cover, shows early and late hours plainly, and takes an order or a booking without a call. About one in five Port Arthur residents was born outside the United States, so we also ask which languages your customers read before we write a word.',
    ],
    plan: { h: 'What we would build first here', items: [
      { title: 'Order ahead, by the crew', text: 'For restaurants and food trucks: a menu that loads fast, group orders and a pickup time.' },
      { title: 'Rooms, rentals and RV spots', text: 'Photos, weekly and monthly rates, and how close you are, in minutes, to where people work.' },
      { title: 'A second language, done properly', text: 'If your customers read Spanish or Vietnamese, we plan separate pages for them instead of a translate button.' },
      { title: 'Four towns, one honest page', text: 'Mid-County customers search by their own town. We name each place you serve and what you do there, once, without copied pages.' },
    ] },
    faqs: [
      { q: 'Which towns do you cover around Port Arthur?', a: 'Port Arthur, Nederland, Groves, Port Neches and Sabine Pass, plus Beaumont and Orange. We meet in person across all of them.' },
      { q: 'Can customers order or book on the site?', a: 'Yes. Online booking with calendar sync is a $299 setup, or included in the Complete package, and online payments or a small store start at $499. Card payments run through your own Square account.' },
      { q: 'I only have a Facebook page. Is that enough?', a: 'It is a fine start, but people without Facebook see very little of it, and it is hard for Google to show one post for a search. A small website gives both a clear place to send people.' },
    ],
    sources: [PADATA],
  },
  orange: {
    title: 'Website Design in Orange, Vidor & Bridge City, TX', h1: 'Website design for Orange County, Texas',
    description: 'Websites, apps, SEO and ads for Orange, Vidor and Bridge City businesses, including those that work in Louisiana too. In-person planning, from $499.',
    lead: 'For Orange, Vidor, Bridge City and businesses that cross the Sabine every week. Planned in person, priced in writing.',
    h2: 'A border town needs a site that knows both sides',
    intro: [
      'Orange County has about 1,360 private business locations, and Louisiana is just across the river. If you work on both sides, your website has to say so. Licenses, sales tax and even the word people search for, county or parish, change at the state line.',
      'We build Orange County sites that state where you are licensed, which towns you reach, and how to get a price. If you serve Louisiana too, that gets its own page with its own details, not a second website.',
    ],
    plan: { h: 'Good first pages for an Orange County business', items: [
      { title: 'Texas work and Louisiana work', text: 'Two clear pages, each listing the license, towns and services that apply on that side.' },
      { title: 'Before and after photos', text: 'For roofing, tree, fence and dirt work, eight real photos with the town named beat any slogan.' },
      { title: 'Directions people can use', text: 'Exit number, landmark, parking and hours for shops along I-10 and Highway 87.' },
      { title: 'A quote form with the right questions', text: 'Address, photo upload and best time to call, so your first conversation is about the job.' },
    ] },
    faqs: [
      { q: 'I work in Texas and Louisiana. Do I need two websites?', a: 'No. One site with a page for each state is easier to keep up and keeps your reviews and links in one place.' },
      { q: 'Do you meet in Vidor and Bridge City?', a: 'Yes. We meet at your business, your home office or a job site anywhere in Orange County.' },
      { q: 'How long does a small site take?', a: 'A simple one-page site may be ready in one day once we have your words and photos. Larger sites usually take 2 to 4 weeks. The biggest factor is how fast photos, services and prices come together, so we gather most of that at the first meeting.' },
    ],
    sources: [FREDO],
  },
  'lake-charles': {
    title: 'Website Design in Lake Charles, LA', h1: 'Website design in Lake Charles, Louisiana',
    description: 'Web designer for Lake Charles businesses: websites, apps, SEO and ads, planned with you in person. New websites from $499.',
    lead: 'We drive over, sit down with you, and can build a free demo preview of your site before you commit to the full build.',
    h2: 'A lot of new businesses are opening here',
    intro: [
      'Calcasieu Parish recorded 1,253 new business filings in the first half of 2026, 216 more than a year before. Economist Loren Scott expects Southwest Louisiana to add about 6,000 jobs in the next two years. New customers are coming, and so is new competition.',
      'When someone new to town searches, they do not know your name yet. They type what they need and look at three results. We build Lake Charles sites so your page says exactly what you do, in which part of the parish, with a price or a price range where you can give one.',
    ],
    plan: { h: 'What we would put on a Lake Charles site first', items: [
      { title: 'A page for people who just moved here', text: 'Hours, parking, what a first visit is like and how to pay. Regulars know this. New arrivals do not.' },
      { title: 'Bookings around events and seasons', text: 'For lodging, charters, catering and entertainment: live dates, deposits and a clear cancellation rule.' },
      { title: 'Industrial and service work', text: 'Trades, coverage area, insurance and a person to call for bids.' },
      { title: 'Storm season page', text: 'What you do before and after a storm, ready to publish when the parish needs it.' },
    ] },
    faqs: [
      { q: 'Are you a Lake Charles company?', a: 'We are a small, locally owned team based in Tomball, Texas, and we work across Southwest Louisiana. We do not have a Lake Charles office. We come to yours.' },
      { q: 'Can I see my site before I pay for all of it?', a: 'Yes, ask for a free demo preview. After we meet, we put together a working preview on a private link so you can open it on your own phone and decide.' },
      { q: 'Do I need to register my business name before the website?', a: 'It helps. Louisiana trade names are registered with the Louisiana Secretary of State. Settle the name first, then choose a web address that matches it.' },
      { q: 'Who gives free business advice in Lake Charles?', a: 'The Louisiana Small Business Development Center at McNeese offers free, confidential consulting for Allen, Beauregard, Calcasieu, Cameron and Jefferson Davis parishes.' },
    ],
    sources: [DREW, SCOTT, LASOS, MCN],
  },
  sulphur: {
    title: 'Website Design in Sulphur & Westlake, LA', h1: 'Website design for Sulphur and Westlake',
    description: 'Websites, apps and Google help for Sulphur, Westlake, Carlyss and Vinton businesses. Local, in-person planning and written prices, from $499.',
    lead: 'For Sulphur, Westlake, Carlyss and Vinton. A small team you can meet, with a price you can read before you say yes.',
    h2: 'Do not let the city across the bridge get your customers',
    intro: [
      'Search for a service in Sulphur and much of what comes back can be Lake Charles companies. If your own website never says you are in Sulphur, Google and your neighbors have to guess.',
      'We fix the simple things first. Your town goes in the page title, the first sentence and your Google listing. Your hours match everywhere. Then each main service gets a page that a neighbor would find useful.',
    ],
    plan: { h: 'First steps for a West Calcasieu business', items: [
      { title: 'Say where you are', text: 'Town, cross street and the areas you reach, written the way people here say it.' },
      { title: 'Work done west of the river', text: 'Real job photos with the town named, added a few at a time, show Google and customers you are close.' },
      { title: 'Shift-friendly contact', text: 'A text button and online booking for customers who cannot call during the day.' },
      { title: 'Bridge and road notes', text: 'If traffic changes your arrival times, one line on the booking page prevents a bad review.' },
    ] },
    faqs: [
      { q: 'My shop is in Sulphur. Can I show up for Lake Charles searches?', a: 'Sometimes, on the regular results and with ads. On the map, Google leans toward businesses close to the person searching, so we make sure you are strong in Sulphur first.' },
      { q: 'Do you handle upkeep after launch?', a: 'Yes. Website Care is $99 a month, month to month, with hosting, security updates, daily backups, monitoring and up to an hour of edits.' },
      { q: 'Can you run ads just for West Calcasieu?', a: 'Yes. We can limit ads to the towns you choose. You set the ad budget and it goes straight to Google or Facebook.' },
    ],
    sources: [],
  },
};

const COMPARE = 'You sit across from the person doing the work. You see the price in writing. When something breaks, you text the same number you texted the first time.';
export const REGIONS = [
  { slug: 'southeast-texas', name: 'Southeast Texas', short: 'Beaumont, Port Arthur, Orange, Lumberton, Silsbee, Winnie and nearby towns.', state: 'TX',
    title: 'Website Design in Southeast Texas (SETX)', h1: 'Website design in Southeast Texas',
    description: 'Websites, apps, SEO, ads and upkeep for Southeast Texas businesses from Winnie to Orange. Local, in person, with written prices from $499.',
    lead: 'Websites, apps, local search and ads for businesses from Winnie to the Sabine. We are a small, locally owned team, not a giant corporation, and we plan every project in person.',
    counties: ['Jefferson County, Texas', 'Orange County, Texas', 'Hardin County, Texas', 'Chambers County, Texas'], towns: ['beaumont', 'port-arthur', 'orange', 'winnie'],
    answer: { q: 'Who builds websites for small businesses in Southeast Texas?', a: `Vivid Engine Solutions builds custom websites and apps for small businesses in Beaumont, Port Arthur, Orange, Nederland, Vidor, Lumberton, Silsbee and Winnie. We are based in Tomball, Texas, and meet clients in person. A New Business Launch site with up to 3 pages is $499 and a Professional site with up to 5 is $995, both one time. Your domain is billed at cost. Website Care is optional at $99 a month.` },
    parts: [
      ['Lumberton, Silsbee and Kountze', 'Hardin County customers often drive to Beaumont for things they could buy closer to home, because the closer business did not show up. A short site that names your town, your hours and what you stock can change that. We meet in Hardin County too.'],
      ['Registering the name first', 'In Texas, an LLC or corporation using another name files an assumed name certificate with the Secretary of State, for $25. A sole owner files with the county clerk. Do this before you print a sign or pick a web address.'],
      ['Local, not corporate', COMPARE],
    ],
    faqs: [
      { q: 'How far do you travel in Southeast Texas?', a: 'Across Jefferson, Orange, Hardin and Chambers counties. We sit down with you at your business, or talk by phone, and plan around your goals.' },
      { q: 'What else do you do besides websites?', a: 'Apps, local SEO, visibility in AI answers, Google and other ad campaigns, drone and ground video, and monthly website care.' },
      { q: 'Can you take over a website someone else built?', a: 'Often, yes. Bring what you have to the first meeting: the web address, who you pay for it, and any logins you know of. We will tell you if it is worth keeping.' },
    ], sources: [TXSOS] },
  { slug: 'southwest-louisiana', name: 'Southwest Louisiana', short: 'Lake Charles, Sulphur, Westlake, Moss Bluff, DeRidder, Jennings and nearby towns.', state: 'LA',
    title: 'Website Design in Southwest Louisiana (SWLA)', h1: 'Website design in Southwest Louisiana',
    description: 'Websites, apps, SEO, ads and upkeep for Southwest Louisiana businesses from Vinton to Jennings. In-person planning and written prices from $499.',
    lead: 'Websites, apps, local search and ads for businesses from Vinton to Jennings and north to DeRidder. A small team that comes to you, not a giant corporation.',
    counties: ['Calcasieu Parish, Louisiana', 'Cameron Parish, Louisiana', 'Beauregard Parish, Louisiana', 'Jefferson Davis Parish, Louisiana', 'Allen Parish, Louisiana'], towns: ['lake-charles', 'sulphur', 'lafayette'],
    answer: { q: 'Who builds websites for small businesses in Southwest Louisiana?', a: `Vivid Engine Solutions builds custom websites and apps for small businesses in Lake Charles, Sulphur, Westlake, Moss Bluff, DeRidder and Jennings. We are based in Tomball, Texas, and drive over to meet clients in person. A New Business Launch site with up to 3 pages is $499 and a Professional site with up to 5 is $995, both one time. Your domain is billed at cost. Website Care is optional at $99 a month.` },
    parts: [
      ['DeRidder and Beauregard Parish', 'Beauregard had 122 new business filings in the second quarter of 2026, 28 more than a year earlier. With Fort Polk to the north, there are always people new to the area searching for the basics: a mechanic, a dentist, a place to eat. Clear hours and directions win those searches.'],
      ['Jennings and Jefferson Davis Parish', 'On I-10 between Lake Charles and Lafayette, a business can serve locals and travelers. We build for both: a quick answer for the driver, and the fuller story for people who live here.'],
      ['Local, not corporate', COMPARE],
    ],
    faqs: [
      { q: 'You are in Texas. How do in-person meetings work?', a: 'We drive to you. Tell us early if you need a certain date. In between, we work by phone and text.' },
      { q: 'Do you build apps for Louisiana businesses?', a: 'Yes. Installable apps with a Google Play listing start at $1,500, and full custom apps start at $3,500.' },
      { q: 'Can you run my Google and Facebook ads?', a: 'Yes. Google Ads management is $299 a month plus the ad spend you choose. Other platforms are quoted after we talk.' },
    ], sources: [DREW] },
];

export const GUIDES = [
  { slug: 'website-cost', name: 'What a small business website costs', short: 'Real prices, what changes them, and the monthly costs people forget.',
    title: 'What Does a Small Business Website Cost in SETX & SWLA?', h1: 'What does a small business website cost here?',
    description: 'Straight prices for small business websites in Southeast Texas and Southwest Louisiana: the build, the monthly costs, and what makes the price go up.',
    lead: 'Short answer: with us, $499 one time for up to 3 pages, $995 for up to 5 or $1,495 for up to 8 with booking, plus $99 a month if you want us to look after it.',
    parts: [
      ['What you pay once', ['The build covers planning, design, writing the page titles, the contact form and launch. New Business Launch is $499 for up to 3 pages. Professional is $995 for up to 5, with the words written for you. Complete is $1,495 for up to 8 with booking and inquiry tracking. Custom apps and client portals start at $3,500.', 'Extra pages are $150 each. Add up what you need before you pick the bigger package.']],
      ['What you pay every month or year', ['Every website needs hosting, a web address, security updates and backups, whoever builds it. Ask any designer for the total per year, not only the build price. Website Care is $99 a month and optional.']],
      ['What makes the price go up', ['Online payments (from $499), booking with calendar sync ($299), a logo and brand kit ($299), and anything with logins. Rush delivery adds 25%.']],
      ['When you should build it yourself', ['If you need one page with your hours and a phone number, and you like doing this kind of thing, a do-it-yourself builder is fine. Hire someone when the site has to bring in calls, take money or be looked after while you work.']],
      ['Five questions to ask any web designer', ['What is the total for the first year? Who is the web address registered to, and what happens to it if I leave? Can I get a copy of my content? Who answers when it breaks? Can I see it on my phone before it goes live?', 'Ask us these too. We put the answers in your written agreement.']],
    ] },
  { slug: 'new-business-online', name: 'New business? Get online in this order', short: 'Name, web address, Google listing, website, reviews. For Texas and Louisiana.',
    title: 'New Business Checklist: Get Online in Texas or Louisiana', h1: 'New business? Get online in this order',
    description: 'A plain checklist for new businesses in Southeast Texas and Southwest Louisiana: name filing, web address, Google listing, website and first reviews.',
    lead: 'Seven steps that save you from paying twice for signs, cards and websites.',
    parts: [
      ['1. Settle the legal name', ['Texas: an LLC or corporation using another name files an assumed name certificate with the Secretary of State, $25. A sole owner files with the county clerk. Louisiana: trade names are registered with the Secretary of State.', 'A filing does not by itself give you the only right to a name, so search for it first.']],
      ['2. Choose a web address that matches', ['Short, easy to say over the phone, and close to your business name. Know who it is registered to and what happens to it if you change providers. Get that in writing.']],
      ['3. Set up a business email', ['An address that matches your web address looks established on a quote. It also keeps business mail out of your personal inbox.']],
      ['4. Claim your Google Business Profile', ['It is free. Google allows it for businesses that customers visit or that travel to customers. If you work from home and go to customers, hide your address and list the areas you serve. Use your real business name with no extra words. Google will ask you to verify, often with a short video.']],
      ['5. Put up a small, complete website', ['Five good pages beat twenty thin ones: home, main services, about, area served and contact. Match the name, phone and hours to your Google listing exactly.']],
      ['6. Ask for your first reviews', ['Ask every real customer, the same day, with a direct link. Never pay for reviews or write your own.']],
      ['7. Then think about ads', ['Ads work best once the page they land on answers the question and someone picks up the phone.']],
      ['Free help nearby', ['In Southeast Texas, the Small Business Development Center at Lamar University gives no-cost advice. In Southwest Louisiana, the center at McNeese does the same.']],
    ], sources: [TXSOS, LASOS, ['Google Business Profile guidelines', 'https://support.google.com/business/answer/3038177?hl=en'], LAMAR, MCN] },
];
