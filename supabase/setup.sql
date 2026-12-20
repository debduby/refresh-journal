-- REFRESH Journal database setup.
-- Paste this whole file into Supabase > SQL Editor > New query, then Run.
-- Safe to run more than once.

-- Coaches can read every member's journal. Add Deb's sign-in email here.
create table if not exists public.coaches (
  email text primary key
);
-- insert into public.coaches (email) values ('deb@example.com') on conflict do nothing;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  name text not null default '',
  grp text not null default '',
  created_at timestamptz not null default now()
);

-- One row per journal page: kind = food | part2 | blueprint | habits | reflection
create table if not exists public.entries (
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  key text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, key)
);

create table if not exists public.habit_checks (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  habit text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day, habit)
);

create table if not exists public.badges (
  user_id uuid not null references auth.users (id) on delete cascade,
  badge text not null,
  month int,
  created_at timestamptz not null default now(),
  primary key (user_id, badge)
);

-- True when the signed-in person is listed in coaches.
create or replace function public.is_coach()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.coaches c
    where lower(c.email) = lower(auth.jwt() ->> 'email')
  );
$$;
grant execute on function public.is_coach() to authenticated;

alter table public.coaches enable row level security;
alter table public.profiles enable row level security;
alter table public.entries enable row level security;
alter table public.habit_checks enable row level security;
alter table public.badges enable row level security;

-- Members: full access to their own rows only.
drop policy if exists own_profile on public.profiles;
create policy own_profile on public.profiles
  for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists own_entries on public.entries;
create policy own_entries on public.entries
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists own_checks on public.habit_checks;
create policy own_checks on public.habit_checks
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists own_badges on public.badges;
create policy own_badges on public.badges
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Coaches: read everything, and change a member's group.
drop policy if exists coach_read_profiles on public.profiles;
create policy coach_read_profiles on public.profiles
  for select to authenticated using (public.is_coach());

drop policy if exists coach_update_profiles on public.profiles;
create policy coach_update_profiles on public.profiles
  for update to authenticated using (public.is_coach()) with check (public.is_coach());

drop policy if exists coach_read_entries on public.entries;
create policy coach_read_entries on public.entries
  for select to authenticated using (public.is_coach());

drop policy if exists coach_read_checks on public.habit_checks;
create policy coach_read_checks on public.habit_checks
  for select to authenticated using (public.is_coach());

drop policy if exists coach_read_badges on public.badges;
create policy coach_read_badges on public.badges
  for select to authenticated using (public.is_coach());

-- The coaches table itself is not readable through the API (no policies).

-- This project does not grant table access automatically, so grant it here.
-- Row-level security above still limits each person to the rows they may see.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles, public.entries, public.habit_checks, public.badges to authenticated;
revoke all on public.coaches from anon, authenticated;
