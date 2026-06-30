-- COURTFINDER production schema
-- Run in Supabase SQL Editor: https://supabase.com/dashboard → SQL → New query

-- ─── Extensions ───────────────────────────────────────────────────────────────
create extension if not exists "pgcrypto";

-- ─── Courts ─────────────────────────────────────────────────────────────────
create table if not exists public.courts (
  id            uuid primary key default gen_random_uuid(),
  legacy_id     text unique,
  city          text not null,
  name          text not null,
  address       text not null,
  lat           double precision not null,
  lng           double precision not null,
  is_free       boolean not null default true,
  courts_count  int not null default 1,
  surface       text not null check (surface in ('asphalt', 'rubber', 'hardwood', 'concrete')),
  lighting      boolean not null default false,
  open_hours    text not null default '08:00 - 22:00',
  tags          text[] not null default '{}',
  photos        text[] not null default '{}',
  user_submitted boolean not null default false,
  status        text not null default 'approved' check (status in ('pending', 'approved', 'rejected')),
  submitted_by  uuid references auth.users(id) on delete set null,
  created_at    timestamptz not null default now()
);

create index if not exists courts_city_idx on public.courts (city);
create index if not exists courts_status_idx on public.courts (status);

-- ─── Check-ins (live headcount, auto-expire) ────────────────────────────────
create table if not exists public.check_ins (
  id           uuid primary key default gen_random_uuid(),
  court_id     uuid not null references public.courts(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  checked_in_at timestamptz not null default now(),
  expires_at   timestamptz not null,
  unique (court_id, user_id)
);

create index if not exists check_ins_court_idx on public.check_ins (court_id);
create index if not exists check_ins_expires_idx on public.check_ins (expires_at);

-- ─── Pickup games ───────────────────────────────────────────────────────────
create table if not exists public.pickup_games (
  id              uuid primary key default gen_random_uuid(),
  court_id        uuid not null references public.courts(id) on delete cascade,
  game_type       text not null,
  target_players  int not null check (target_players > 0),
  created_by      uuid not null references auth.users(id) on delete cascade,
  status          text not null default 'open' check (status in ('open', 'full', 'closed')),
  created_at      timestamptz not null default now()
);

create table if not exists public.pickup_participants (
  game_id    uuid not null references public.pickup_games(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  joined_at  timestamptz not null default now(),
  primary key (game_id, user_id)
);

-- ─── Live counts view ─────────────────────────────────────────────────────────
create or replace view public.court_live_counts as
select court_id, count(*)::int as online_count
from public.check_ins
where expires_at > now()
group by court_id;

-- ─── Auto-expire helper (optional cron via pg_cron) ─────────────────────────
create or replace function public.cleanup_expired_checkins()
returns void language sql security definer as $$
  delete from public.check_ins where expires_at <= now();
$$;

-- ─── Row Level Security ───────────────────────────────────────────────────────
alter table public.courts enable row level security;
alter table public.check_ins enable row level security;
alter table public.pickup_games enable row level security;
alter table public.pickup_participants enable row level security;

-- Courts: anyone reads approved; authenticated users can submit (pending review optional)
drop policy if exists "courts_public_read" on public.courts;
create policy "courts_public_read" on public.courts
  for select using (status = 'approved');

drop policy if exists "courts_auth_insert" on public.courts;
create policy "courts_auth_insert" on public.courts
  for insert to authenticated
  with check (auth.uid() = submitted_by);

-- Check-ins
drop policy if exists "checkins_public_read" on public.check_ins;
create policy "checkins_public_read" on public.check_ins
  for select using (true);

drop policy if exists "checkins_own_insert" on public.check_ins;
create policy "checkins_own_insert" on public.check_ins
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "checkins_own_delete" on public.check_ins;
create policy "checkins_own_delete" on public.check_ins
  for delete to authenticated
  using (auth.uid() = user_id);

drop policy if exists "checkins_own_update" on public.check_ins;
create policy "checkins_own_update" on public.check_ins
  for update to authenticated
  using (auth.uid() = user_id);

-- Pickup games
drop policy if exists "pickup_games_public_read" on public.pickup_games;
create policy "pickup_games_public_read" on public.pickup_games
  for select using (status in ('open', 'full'));

drop policy if exists "pickup_games_auth_insert" on public.pickup_games;
create policy "pickup_games_auth_insert" on public.pickup_games
  for insert to authenticated
  with check (auth.uid() = created_by);

drop policy if exists "pickup_participants_public_read" on public.pickup_participants;
create policy "pickup_participants_public_read" on public.pickup_participants
  for select using (true);

drop policy if exists "pickup_participants_auth_insert" on public.pickup_participants;
create policy "pickup_participants_auth_insert" on public.pickup_participants
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "pickup_participants_own_delete" on public.pickup_participants;
create policy "pickup_participants_own_delete" on public.pickup_participants
  for delete to authenticated
  using (auth.uid() = user_id);

-- ─── Realtime (enable in Dashboard → Database → Replication if needed) ─────
alter publication supabase_realtime add table public.check_ins;
alter publication supabase_realtime add table public.pickup_games;
alter publication supabase_realtime add table public.pickup_participants;
