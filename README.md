# 🎁 Application Wrapped 2026

**Your job search, wrapped.** A Spotify-Wrapped-style year-in-review for job seekers: tap through your story — total applications, the funnel, track breakdown, busiest day, your personality archetype ("The Volume Sniper"), percentile vs the average seeker, and a 2027 prediction — then get an AI roast, save it, and share one link.

Built by **Lleyton Magama** for [Netlify Unwrapped](https://www.netlify.com/unwrapped/) **Track 2: Year in Review** (Dec 8–14, 2026). Live: https://application-wrapped-2026.netlify.app

## Why it hits
- **Starts with a real search, not fake demo data.** The default card is an anonymized aggregate from a real Dec 2026 campaign: **63 applications in one day across Software Engineering (14), ML/AI (21), Data Science (14) and Security (14)**, each verified open and eligibility-checked. Outcomes still pending are shown as pending — nothing invented. Clearly-labeled demo data is one click away.
- **Story mode** — 8 tap-through slides with progress bars, keyboard/tap navigation, confetti finale, and a downloadable PNG per slide.
- **Bouncy crazy UI** — spring-physics animations with overshoot everywhere: animated gradient-mesh/blob background, floating stickers, marquee tickers, giant outlined display type, neo-brutalist + glass cards with 3D tilt, elastic count-ups, directional slide transitions, confetti bursts and a cursor sparkle trail (all disabled under `prefers-reduced-motion`; tilt/sparkles desktop-only).
- **Archetype engine** — behaviour-based personalities (The Volume Sniper, Four-Track Explorer, Referral Royalty, Rejection-Proof…) with a strength and a watch-out.
- **Honest stats** — percentile and compare-vs-average use a labeled illustrative benchmark (~25 applications = typical seeker); the 2027 prediction is projected from your own funnel rates (pace-capped) and says so.
- **Public gallery / leaderboard** of saved Wraps (aggregates only).

## Netlify primitives (two, both core)
1. **Netlify Database** (managed Postgres) — `@netlify/database` in `package.json` triggers provisioning; migration `netlify/database/migrations/20261214120000_create_wrapped_cards.sql` creates `wrapped_cards`. `netlify/functions/wrapped.mjs` inserts/fetches cards with parameterized `db.sql`, validates/clamps/size-caps payloads, and serves the anonymous gallery (`?gallery=1`, aggregates only — no proud/lesson/dream-company). Without `NETLIFY_DB_URL` it returns `501` and the UI honestly falls back to `localStorage`.
2. **Netlify AI Gateway** — `netlify/functions/insights.mjs` instantiates the OpenAI SDK with **no arguments**; Netlify auto-injects `OPENAI_API_KEY` + `OPENAI_BASE_URL` at runtime (no key in code or browser). It generates a headline, gentle roast, 3 insights and 3 next moves from your stats. If the gateway is unavailable (local preview, credits), deterministic built-in insights are returned with `source:"fallback"` and the UI labels them — fallback text is never passed off as AI.

## Use it
- **▶ Play the Wrapped story**, or edit the numbers (card, charts, archetype and prediction update live), or import JSON/CSV including a `tracks` breakdown.
- **Generate my insights** for the AI roast. **Download PNG card** (1080×1350) or per-slide PNGs. **Copy summary** for a post-ready line.
- **Save & share** stores your Wrapped in Netlify Database, copies a `?id=` link, and puts you on the leaderboard.

## Run locally
```bash
npm install
npm test          # 17 tests, node --test
npm run dev       # static preview on :4173 (DB/AI fall back honestly)
# Full stack: netlify dev   (Netlify CLI 26+, logged in; AI Gateway needs one production deploy first)
```

## Deploy (Netlify)
```bash
netlify deploy --prod   # provisions Database, applies migration, activates AI Gateway
```
Verify: open the site → Play story → Generate insights (should say "Generated via Netlify AI Gateway") → Save & share → open the `?id=` link in a private window → check the leaderboard.

## Design notes
- Vanilla HTML/CSS/JS, no build step, no framework — instant load, deploys in seconds. Deterministic stats live in `public/logic.mjs`, shared by UI and tests.
- No account, no scraping; numbers stay in the browser until you explicitly save or request AI insights. `prefers-reduced-motion` respected.

## Submission (Netlify Unwrapped)
- **App:** Application Wrapped 2026 · **Theme:** Year in Review (Track 2) · **Primitives:** Netlify Database + Netlify AI Gateway
- **One-liner:** *Your job search, wrapped — 63 real applications, four tracks, one archetype, an AI roast and a 2027 prediction, in a tap-through story you can share.*
- **Description:** Application Wrapped turns a year of job hunting into a Spotify-Wrapped-style story. It opens on a real anonymized search (63 applications in a day across SWE/ML/Data/Security, outcomes honestly pending), then lets anyone wrap their own: funnel, track charts, streaks, busiest day, a behaviour-based archetype, percentile vs the average seeker, and a pace-based 2027 prediction. A Netlify Function calls Netlify AI Gateway for a personalised headline, gentle roast, insights and next moves (with a labeled deterministic fallback). Save & share stores each card in Netlify Database (Postgres via @netlify/database + migration) and returns a shareable link; saved Wraps join a public aggregates-only leaderboard. Per-slide PNG export, confetti, keyboard navigation, zero build step.
- Submit before **Dec 14, 2026 11:59pm PT**; after the deadline, no production deploys until winners are announced Dec 18.
