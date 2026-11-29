// Optional cloud sync via Supabase. Everything here is inert unless both
// VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set at build time.
// Setup + SQL: docs/sync.md
import { useSyncExternalStore } from "react";
import { getState, replaceState, subscribe } from "./store";
import { mergeStates } from "./merge";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const syncConfigured = Boolean(SUPABASE_URL && ANON_KEY);

const LAST_KEY = "deutsch-flashcard:lastSynced";
const DEBOUNCE_MS = 5000;

const readLast = () => {
  try {
    return Number(localStorage.getItem(LAST_KEY)) || null;
  } catch {
    return null;
  }
};

// ── Tiny observable status (for the Profile card) ──────────────────────
let status = { configured: syncConfigured, ready: !syncConfigured, email: null, syncing: false, lastSynced: readLast(), error: null, linkSent: false };
const subs = new Set();
function setStatus(patch) {
  status = { ...status, ...patch };
  subs.forEach((f) => f());
}
export const useSyncStatus = () => useSyncExternalStore((cb) => (subs.add(cb), () => subs.delete(cb)), () => status);

// ── Lazy client ────────────────────────────────────────────────────────
let clientPromise = null;
let session = null;

function getClient() {
  if (!syncConfigured) return Promise.resolve(null);
  clientPromise ??= import("@supabase/supabase-js").then(({ createClient }) => {
    // PKCE puts a ?code= in the magic link, so it can't clash with the #tab hash routing
    const client = createClient(SUPABASE_URL, ANON_KEY, { auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: true } });
    client.auth.onAuthStateChange((_event, s) => {
      const was = session?.user?.id;
      session = s;
      setStatus({ email: s?.user?.email ?? null, linkSent: false });
      if (s && s.user.id !== was) syncNow();
    });
    return client;
  });
  return clientPromise;
}

// ── Auth ───────────────────────────────────────────────────────────────
export async function sendMagicLink(email) {
  const client = await getClient();
  if (!client) return;
  setStatus({ error: null });
  const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } });
  if (error) setStatus({ error: error.message });
  else setStatus({ linkSent: true });
}

export async function signOut() {
  const client = await getClient();
  if (!client) return;
  await client.auth.signOut();
  session = null;
  setStatus({ email: null, error: null });
}

// ── Sync ───────────────────────────────────────────────────────────────
let inFlight = null;

/** pull → merge → replace local → push. Safe to call often; concurrent calls share one run. */
export function syncNow() {
  if (!syncConfigured) return Promise.resolve();
  inFlight ??= run().finally(() => (inFlight = null));
  return inFlight;
}

async function run() {
  const client = await getClient();
  if (!client) return;
  if (!session) {
    const { data } = await client.auth.getSession();
    session = data.session;
    setStatus({ email: session?.user?.email ?? null });
  }
  if (!session) return;
  setStatus({ syncing: true, error: null });
  try {
    const uid = session.user.id;
    const { data: row, error } = await client.from("progress").select("state").eq("user_id", uid).maybeSingle();
    if (error) throw error;
    const merged = mergeStates(getState(), row?.state ?? null);
    replaceState(merged);
    const { error: pushError } = await client.from("progress").upsert({ user_id: uid, state: merged, updated_at: new Date().toISOString() });
    if (pushError) throw pushError;
    const now = Date.now();
    try {
      localStorage.setItem(LAST_KEY, String(now));
    } catch {
      /* ignore */
    }
    setStatus({ lastSynced: now });
  } catch (e) {
    setStatus({ error: e?.message || "Sync failed" });
  } finally {
    setStatus({ syncing: false });
  }
}

/** Wire up app start, end-of-session and tab-hidden triggers. No-op when not configured. */
export function startSync() {
  if (!syncConfigured) return;
  let timer = null;
  let sessions = getState().stats.sessions;
  const debounced = () => {
    clearTimeout(timer);
    timer = setTimeout(syncNow, DEBOUNCE_MS);
  };
  subscribe(() => {
    const n = getState().stats.sessions;
    if (n > sessions) debounced(); // a session just ended
    sessions = n;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      clearTimeout(timer);
      syncNow();
    }
  });
  getClient().then(() => setStatus({ ready: true }));
  syncNow();
}
