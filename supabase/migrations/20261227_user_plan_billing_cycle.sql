-- The prompt-consumption RPC reads this column. Keep this migration safe to
-- apply when an earlier user-plan renewal migration was skipped.
alter table public.user_plans
  add column if not exists billing_cycle text default null;

notify pgrst, 'reload schema';
