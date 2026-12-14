# 🎁 Application Wrapped 2026

**Your job search, wrapped.** Turn a year of applications, rejections, referrals, interviews and offers into a shareable year-in-review card — with a persona, honest stats, and a PNG you can post.

Built by **Lleyton Magama** for [Netlify Unwrapped](https://www.netlify.com/unwrapped/) **Track 2: Year in Review** (Dec 8–14, 2026).

## Demo
- Click **“See demo Wrapped”** — demo data is clearly labeled `DEMO DATA`.
- Click **“Use my numbers”**, type your stats (the card updates live), or import JSON/CSV:
  ```json
  {"name":"Ada","applications":120,"responses":30,"interviews":9,"offers":1,"rejections":80,"referrals":5,"months":7}
  ```
- **Download PNG card** exports a 1080×1350 share image. **Copy summary** gives a post-ready line.
- **Save & share** stores your Wrapped and copies a `?id=` link (see primitive below).

## Netlify primitive: Netlify Database (core feature)
Saving/sharing is powered by **Netlify Database** (managed Postgres):
- `@netlify/database` is in `package.json` — its presence triggers provisioning on deploy.
- Migration: `netlify/database/migrations/20261214120000_create_wrapped_cards.sql` creates `wrapped_cards`.
- `netlify/functions/wrapped.mjs` uses `getDatabase()` + parameterized `db.sql` to insert/fetch cards; payloads are validated, clamped and size-capped server-side.
- **Honest fallback:** where `NETLIFY_DB_URL` isn't provisioned (local static preview), the function returns `501` and the UI says so and saves to `localStorage` instead. It never fakes a database save.

## Run locally
```bash
npm install
npm test          # 7 tests, node --test
npm run dev       # static preview on :4173 (DB save falls back locally)
# Full stack with Database: netlify dev   (Netlify CLI 26+, logged in)
```

## Deploy (Netlify)
```bash
npm i -g netlify-cli
netlify login
netlify init        # or: netlify sites:create --name application-wrapped-2026
netlify deploy --prod
```
Deploying provisions Netlify Database and applies the migration automatically. Verify: open the site, enter numbers, **Save & share**, open the copied `?id=` link in a private window.

## Design notes
- Stats are deterministic (response/interview/offer rates, pace, persona) — computed in `public/logic.mjs`, shared by UI and tests. No invented metrics.
- No account, no scraping; numbers stay in the browser until you explicitly save.
- Vanilla HTML/CSS/JS, no build step — deploys in seconds.

## Submission (Netlify Unwrapped)
Submit at https://www.netlify.com/unwrapped/submit before **Dec 14, 2026 11:59pm PT** with: name/email, app name “Application Wrapped 2026”, one-liner below, live Netlify URL, Netlify team slug, theme **Year in Review**, primitive **Netlify Database**, and: “Save & share stores each Wrapped card in Netlify Database via a Function and returns a shareable link.”
One-liner: *Your job search, wrapped — applications, interviews and offers turned into a shareable year-in-review card.*
After submitting: no new production deploys until winners are announced Dec 18.
