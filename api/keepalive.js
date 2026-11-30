// Weekly Vercel Cron target: one tiny query so a free Supabase project never hits its inactivity pause.
// Reads whichever env var names the Vercel/Supabase integration or our own build uses.
export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ ok: false });

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return res.status(500).json({ ok: false, error: "Supabase env vars missing" });

  try {
    // RLS returns [] for the anon role; the request still reaches the database, which is what counts as activity.
    // New sb_publishable_ keys are not JWTs, so they go in `apikey` only; legacy anon keys are JWTs and also work as Bearer.
    const headers = key.startsWith("sb_") ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` };
    const r = await fetch(`${url}/rest/v1/progress?select=user_id&limit=1`, { headers });
    return res.status(r.ok ? 200 : 502).json({ ok: r.ok, status: r.status });
  } catch (e) {
    return res.status(502).json({ ok: false, error: String(e?.message || e) });
  }
}
