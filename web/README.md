# Vivid Engine website (December 2026 redesign)

A plain static site plus one small Worker for the quote form. It needs no packages and no paid hosting. The old app in `site/` and `backend/` is untouched.

| What | Where |
| --- | --- |
| Services, areas, prices, business name, phone | `site/src/config/` (one source, shared with the old app) |
| Extra wording, about, privacy, terms | `web/src/content.mjs` |
| Local search pages: towns, regions, guides, with sources | `web/src/local.mjs` |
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

## How it is live
Launched December 26, 2026 on the owner's word. A push to `main` builds and publishes through the Cloudflare Worker `vivid-engine-site`.
- `vividenginesolutions.com` is attached to that Worker. One redirect rule sends `www` and plain http to the https address. Mail records were left alone.
- Quote requests are saved in the KV storage `vivid-engine-leads`, one entry each, named by time (Cloudflare dashboard, Storage and databases, KV).
- No alert goes out yet. To email each request, set `SENDGRID_API_KEY` (secret), `LEAD_FROM` and `LEAD_TO` on the Worker.

Phone: (346) 913-1275 since December 26, 2026, on the owner's word. It is set once, as `PHONE` in `web/src/content.mjs`. The old app in `site/` and `backend/` still holds the earlier number and is not live.

Still for the owner: read the privacy and terms pages, which are cut down from drafts that were never marked as reviewed.

## What the old app did that this site does not
Client sign-in and portal, AI search, video studio, online checkout, and any leads or accounts saved in the old database. Those need the old backend and its data.

## Local search pages (SETX and SWLA)
- Each town page carries facts that are only true of that town, with sources. Do not copy one page and swap the name: Google treats that as spam. Check the dated figures every few months and update `LASTMOD` in `web/build.mjs`.
- The base is Tomball, Texas. The pages say there is no office in Beaumont or Lake Charles. Keep that true.
- `/consultation` is the landing page for ads. A visit from an ad link keeps its tags (utm, gclid and so on) in that tab only, no cookie, and the quote request saves them as `source`.
- `google621812b5c4c51961.html` and the tag on the home page prove the site to Google Search Console. Do not remove them.

## Rolling back
- Bad content: Cloudflare dashboard, Workers, `vivid-engine-site`, Deployments, pick the previous version, Rollback.
- Whole launch: detach the domain from the Worker. The earlier DNS values were A records for the main address and `www` (proxied) to the old server, which no longer exists.
- The code before this redesign is on the branch `claude/services-drone-ads`.

## Content still needed
Real drone clips and photos, any drone licence and insurance to list, sample ads, client reviews with permission, and prices for drone and ad work. Pages work without them and make no claims about them.
