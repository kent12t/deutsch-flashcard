-- One row of synced progress per user. Safe to re-run.
create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  state      jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

drop policy if exists "own row: select" on public.progress;
drop policy if exists "own row: insert" on public.progress;
drop policy if exists "own row: update" on public.progress;
drop policy if exists "own row: delete" on public.progress;

create policy "own row: select" on public.progress
  for select using (auth.uid() = user_id);
create policy "own row: insert" on public.progress
  for insert with check (auth.uid() = user_id);
create policy "own row: update" on public.progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own row: delete" on public.progress
  for delete using (auth.uid() = user_id);
