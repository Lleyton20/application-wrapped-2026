// Core primitive: Netlify Database (Postgres via @netlify/database).
// Deploying with @netlify/database in package.json provisions the database;
// migrations in netlify/database/migrations/ create the table.
// Without NETLIFY_DB_URL (local/static preview) this returns 501 and the
// client honestly falls back to localStorage — it never fakes a save.
import { randomUUID } from "node:crypto";

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const clean = (input = {}) => {
  const n = (v) => Math.min(100000, Math.max(0, Math.floor(Number(v)) || 0));
  const s = (v, m = 120) => String(v ?? "").trim().slice(0, m);
  return { name: s(input.name, 60) || "Anonymous Seeker", applications: n(input.applications), responses: n(input.responses),
    interviews: n(input.interviews), offers: n(input.offers), rejections: n(input.rejections), referrals: n(input.referrals),
    months: Math.min(36, Math.max(1, n(input.months) || 1)), streak: n(input.streak), bestDay: n(input.bestDay),
    tracks: { swe: n(input.tracks?.swe), ds: n(input.tracks?.ds), ml: n(input.tracks?.ml), security: n(input.tracks?.security) },
    topRole: s(input.topRole), dreamCompany: s(input.dreamCompany),
    proud: s(input.proud, 180), lesson: s(input.lesson, 180), demo: !!input.demo, sample: !!input.sample };
};

export default async (req) => {
  if (!process.env.NETLIFY_DB_URL) return json({ error: "Netlify Database not provisioned in this environment" }, 501);
  let db;
  try { const { getDatabase } = await import("@netlify/database"); db = getDatabase(); }
  catch { return json({ error: "@netlify/database unavailable" }, 501); }

  if (req.method === "POST") {
    const text = await req.text();
    if (text.length > 8192) return json({ error: "Payload too large" }, 413);
    let payload; try { payload = clean(JSON.parse(text)); } catch { return json({ error: "Invalid JSON" }, 400); }
    const id = randomUUID().slice(0, 12);
    await db.sql`INSERT INTO wrapped_cards (id, payload) VALUES (${id}, ${JSON.stringify(payload)}::jsonb)`;
    return json({ id }, 201);
  }
  if (req.method === "GET") {
    const params = new URL(req.url).searchParams;
    if (params.get("gallery")) {
      // Public gallery/leaderboard: aggregates only — no proud/lesson/dream
      // company, no ids beyond the share id the owner already published.
      const rows = await db.sql`SELECT id, payload, created_at FROM wrapped_cards ORDER BY created_at DESC LIMIT 50`;
      const gallery = rows.map((r) => { const p = r.payload || {}; return {
        id: r.id, name: s(p.name, 60) || "Anonymous Seeker", applications: n(p.applications),
        interviews: n(p.interviews), offers: n(p.offers), bestDay: n(p.bestDay),
        tracks: p.tracks || {}, sample: !!p.sample, createdAt: r.created_at }; })
        .sort((a, b) => b.applications - a.applications).slice(0, 20);
      return json({ gallery });
    }
    const id = params.get("id") || "";
    if (!/^[a-z0-9-]{6,40}$/i.test(id)) return json({ error: "Bad id" }, 400);
    const rows = await db.sql`SELECT payload FROM wrapped_cards WHERE id = ${id}`;
    if (!rows.length) return json({ error: "Not found" }, 404);
    return json({ wrapped: rows[0].payload });
  }
  return json({ error: "Method not allowed" }, 405);
};
export const config = { path: "/.netlify/functions/wrapped" };
