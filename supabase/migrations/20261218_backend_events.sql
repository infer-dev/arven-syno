create table if not exists public.notification_preferences (
  account_key text primary key,
  preferences jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.user_logins (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  email text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  customer_name text not null,
  customer_phone text not null,
  item_name text not null,
  amount numeric not null,
  status text not null,
  created_at timestamptz not null default now()
);

alter table public.purchases add column if not exists email text;
alter table public.purchases add column if not exists utr text;
alter table public.purchases add column if not exists metadata jsonb not null default '{}'::jsonb;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  user_id text,
  customer_name text,
  customer_phone text,
  item_name text,
  amount numeric not null default 0,
  status text not null default 'pending',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.user_plans (
  user_id text primary key,
  email text,
  plan text not null default 'free',
  prompt_limit integer not null default 10,
  prompts_used integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.notification_preferences enable row level security;
alter table public.user_logins enable row level security;
alter table public.purchases enable row level security;
alter table public.events enable row level security;
alter table public.user_plans enable row level security;

revoke all on table public.notification_preferences from anon, authenticated;
revoke all on table public.user_logins from anon, authenticated;
revoke all on table public.purchases from anon, authenticated;
revoke all on table public.events from anon, authenticated;
revoke all on table public.user_plans from anon, authenticated;

grant all on table public.notification_preferences to service_role;
grant all on table public.user_logins to service_role;
grant all on table public.purchases to service_role;
grant all on table public.events to service_role;
grant all on table public.user_plans to service_role;

notify pgrst, 'reload schema';
