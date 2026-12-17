create table if not exists public.notification_preferences (
  account_key text primary key,
  preferences jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.notification_preferences enable row level security;
revoke all on table public.notification_preferences from anon, authenticated;
grant all on table public.notification_preferences to service_role;
