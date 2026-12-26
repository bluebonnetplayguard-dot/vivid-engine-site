# Vivid Engine website (December 2026 redesign)

A plain static site plus one small Worker for the quote form. It needs no packages and no paid hosting. The old app in `site/` and `backend/` is untouched.

| What | Where |
| --- | --- |
| Services, areas, prices, business name, phone | `site/src/config/` (one source, shared with the old app) |
| Extra wording, about, privacy, terms | `web/src/content.mjs` |
| Pages and layout | `web/build.mjs` |
| Look | `web/src/style.css` |
| Pictures, icons, font | `web/assets/` |
| Quote form storage and email | `web/worker.js` |

## Build and check
```
node --experimental-strip-types web/build.mjs            # the real site, into web/public
node --experimental-strip-types web/build.mjs preview    # the private preview, into web/preview (not committed)
node web/check.mjs && node --test web/worker.test.mjs
```
Commit `web/public` after building. It is what gets served.

## The look
Gulf blue `#0025D5`, night water `#090E2E`, morning sky `#CDE3FD`, spoonbill pink `#FF4F86`, white. Typeface: Red Hat Display (SIL Open Font License, copy in `web/assets`). Pink never carries small text on blue or white: contrast is too low.

The pictures were made with Canva's AI image tool for this site. They are illustrations. The footer says so, and they must not be presented as client work. The files here are Canva previews enlarged to twice their size. For the sharpest result, download the full-size pages from the Canva design and replace `town.webp` (1200x1200), `websites.webp`, `drone.webp` and `ads.webp` (1200x900).

## Before going live (owner decides each one)
1. Confirm the phone number (`site/src/config/business.ts`).
2. Read the privacy and terms pages. They are cut down from earlier drafts that were never marked as reviewed.
3. Create the free KV storage for quote requests, then add its id to `wrangler.jsonc`. Without it the form does not claim success. It offers WhatsApp instead.
4. Optional: set `SENDGRID_API_KEY`, `LEAD_FROM` and `LEAD_TO` so each request is also emailed.
5. Merge to `main`. The Cloudflare Worker `vivid-engine-site` builds from `main`.
6. Attach `vividenginesolutions.com` to that Worker. This replaces the old server address in DNS. Leave the mail (MX) and other text records alone. Add a free redirect rule from `www` to the main address.
7. Send a test request, check it is saved, then check the site on a phone.

## What the old app did that this site does not
Client sign-in and portal, AI search, video studio, online checkout, and any leads or accounts saved in the old database. Those need the old backend and its data.

## Rolling back
- Bad content: Cloudflare dashboard, Workers, `vivid-engine-site`, Deployments, pick the previous version, Rollback.
- Whole launch: detach the domain from the Worker. The earlier DNS values were A records for the main address and `www` (proxied) to the old server, which no longer exists.
- The code before this redesign is on the branch `claude/services-drone-ads`.

## Content still needed
Real drone clips and photos, any drone licence and insurance to list, sample ads, client reviews with permission, and prices for drone and ad work. Pages work without them and make no claims about them.
