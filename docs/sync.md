# Optional cloud sync

Progress lives in `localStorage` by default. If you build with a Supabase project configured, a
"Sync across devices" card appears on the Profile screen and progress is merged across devices.
Without the two env vars below, none of this code runs and `@supabase/supabase-js` is never loaded.

## 1. Create the project

1. Create a project at <https://supabase.com>.
2. Authentication → Providers: keep **Email** enabled (used for magic links).
3. Authentication → URL Configuration: set **Site URL** to the deployed app URL and add it (and
   `http://localhost:3000`) to **Redirect URLs**.
4. Run this in the SQL editor:

```sql
create table public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  state      jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

create policy "own row: select" on public.progress
  for select using (auth.uid() = user_id);
create policy "own row: insert" on public.progress
  for insert with check (auth.uid() = user_id);
create policy "own row: update" on public.progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own row: delete" on public.progress
  for delete using (auth.uid() = user_id);
```

## 2. Configure the build

Set at build time (e.g. in `.env.local`, or the Vercel project's environment variables):

```
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon public key>
```

The anon key is safe to ship; row level security restricts each user to their own row.

## How it works

- `syncNow()` (`src/lib/sync.js`): pull the remote row, `mergeStates(local, remote)`, replace the local
  state, push the merged state. It runs on app start, 5 s after a session ends, when the tab becomes
  hidden, after signing in, and from the **Sync now** button.
- Sign-in is a magic link (PKCE flow), so open the link in the same browser you requested it from.
- `mergeStates` (`src/lib/merge.js`) is pure and tested (`npm test`):
  - words: record with the larger `last` wins, `c`/`w` are the max of both;
  - days: max of each numeric field, union of `quests`; xp = max(local, remote, sum of day xp);
  - streak: recomputed from the merged day keys (best also keeps the stored maxima); freezes = max;
  - grammar / games / stats: max per field, `done` if either is done; achievements: union, earliest time;
  - custom words: union by word key; settings (and daily goal): newer `settingsUpdatedAt` wins, local wins if missing.
- Resetting progress locally does not delete the cloud copy, and the next sync will restore it.

## Keeping a free project awake

Free Supabase projects pause after about a week without activity. `vercel.json` schedules a Vercel Cron
(Mondays 06:23 UTC) that calls `api/keepalive.js`, which runs one tiny query. It reads `SUPABASE_URL` /
`SUPABASE_PUBLISHABLE_KEY` or the legacy `SUPABASE_ANON_KEY`, falling back to the `VITE_` or `NEXT_PUBLIC_` names. Set `CRON_SECRET` in Vercel to
reject calls that aren't from the cron. Check the last run under Project → Settings → Cron Jobs.
