alter table public.user_plans
  add column if not exists renews_at timestamptz default null;

alter table public.user_plans
  add column if not exists billing_cycle text default null;

notify pgrst, 'reload schema';
