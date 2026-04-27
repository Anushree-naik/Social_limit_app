-- ============================================================
-- Social Limit — initial schema
-- Run this in the Supabase SQL Editor (or via supabase db push)
-- ============================================================

-- Profiles: one row per user, synced with auth.users
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text not null,
  display_name  text,
  daily_step_goal integer not null default 5000
    check (daily_step_goal in (200, 2000, 5000, 7000, 10000)),
  timezone      text not null default 'UTC',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Automatically create a bare profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'display_name'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Blocked apps: up to 50 per device per user
create table if not exists public.blocked_apps (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles(id) on delete cascade,
  device_id        text not null,
  platform         text not null check (platform in ('ios', 'android')),
  app_identifier   text not null,
  app_display_name text not null,
  app_icon_url     text,
  created_at       timestamptz not null default now()
);

-- Prevent more than 50 blocked apps per device
create or replace function public.check_blocked_apps_limit()
returns trigger language plpgsql as $$
begin
  if (
    select count(*) from public.blocked_apps
    where user_id = new.user_id and device_id = new.device_id
  ) >= 50 then
    raise exception 'Maximum of 50 blocked apps per device reached.';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_blocked_apps_limit on public.blocked_apps;
create trigger enforce_blocked_apps_limit
  before insert on public.blocked_apps
  for each row execute procedure public.check_blocked_apps_limit();

-- Row-level security
alter table public.profiles enable row level security;
alter table public.blocked_apps enable row level security;

-- Policies: users can only read/write their own data
create policy "profiles: self only"
  on public.profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "blocked_apps: self only"
  on public.blocked_apps for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
