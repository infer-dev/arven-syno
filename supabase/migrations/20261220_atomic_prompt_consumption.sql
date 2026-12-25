create or replace function public.consume_user_prompt(p_user_id text)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  plan_row public.user_plans%rowtype;
  next_prompts_used integer;
  next_renews_at timestamptz;
  billing_cycle text;
begin
  if coalesce(trim(p_user_id), '') = '' then
    raise exception 'user_id is required';
  end if;

  insert into public.user_plans (
    user_id,
    plan,
    prompt_limit,
    prompts_used,
    renews_at,
    billing_cycle
  )
  values (
    p_user_id,
    'free',
    10,
    0,
    null,
    null
  )
  on conflict (user_id) do nothing;

  select *
  into plan_row
  from public.user_plans
  where user_id = p_user_id
  for update;

  if not found then
    return jsonb_build_object(
      'ok', false,
      'error', 'Unable to load user plan.'
    );
  end if;

  billing_cycle := lower(coalesce(plan_row.billing_cycle, ''));

  if
    plan_row.plan <> 'free'
    and plan_row.renews_at is not null
    and plan_row.renews_at <= now()
    and billing_cycle <> 'lifetime'
  then
    next_renews_at :=
      case
        when billing_cycle = 'yearly' then now() + interval '1 year'
        else now() + interval '1 month'
      end;

    update public.user_plans
    set
      prompts_used = 0,
      renews_at = next_renews_at,
      updated_at = now()
    where user_id = p_user_id
    returning * into plan_row;
  end if;

  if plan_row.prompt_limit >= 0 and plan_row.prompts_used >= plan_row.prompt_limit then
    return jsonb_build_object(
      'ok', false,
      'error', format(
        'Prompt limit reached (%s). Upgrade your plan to continue.',
        plan_row.prompt_limit
      ),
      'promptsRemaining', 0
    );
  end if;

  next_prompts_used := plan_row.prompts_used + 1;

  update public.user_plans
  set
    prompts_used = next_prompts_used,
    updated_at = now()
  where user_id = p_user_id
  returning * into plan_row;

  return jsonb_build_object(
    'ok', true,
    'plan', plan_row.plan,
    'promptLimit', plan_row.prompt_limit,
    'promptsUsed', plan_row.prompts_used,
    'promptsRemaining',
      case
        when plan_row.prompt_limit < 0 then -1
        else greatest(0, plan_row.prompt_limit - plan_row.prompts_used)
      end,
    'renewsAt', plan_row.renews_at,
    'billingCycle', plan_row.billing_cycle
  );
end;
$$;

revoke all on function public.consume_user_prompt(text) from public;
grant execute on function public.consume_user_prompt(text) to service_role;

notify pgrst, 'reload schema';
