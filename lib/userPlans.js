function createPlanError(message, statusCode = 500) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function getSupabaseConfig(env = process.env) {
  const url = String(env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceKey = String(env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return url && serviceKey ? { url, serviceKey } : null;
}

function getFetch(options) {
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    throw createPlanError('This server runtime does not provide fetch for Supabase.', 503);
  }
  return fetchImpl;
}

function normalizePlanRow(row, fallback = {}) {
  const promptLimit = Number(row && row.prompt_limit);
  const promptsUsed = Number(row && row.prompts_used);
  return {
    user_id: String((row && row.user_id) || fallback.user_id || ''),
    email: String((row && row.email) || fallback.email || ''),
    plan: String((row && row.plan) || 'free'),
    prompt_limit: Number.isFinite(promptLimit) ? promptLimit : 10,
    prompts_used: Number.isFinite(promptsUsed) ? promptsUsed : 0,
    renews_at: String((row && row.renews_at) || fallback.renews_at || '') || null,
    billing_cycle: String((row && row.billing_cycle) || fallback.billing_cycle || '') || null,
  };
}

async function fetchUserPlan(userId, options = {}) {
  const config = getSupabaseConfig(options.env);
  if (!config) throw createPlanError('Supabase is not configured.', 503);
  const fetchImpl = getFetch(options);
  const endpoint = new URL('/rest/v1/user_plans', config.url);
  endpoint.searchParams.set('select', '*');
  endpoint.searchParams.set('user_id', `eq.${userId}`);
  endpoint.searchParams.set('limit', '1');

  let response;
  try {
    response = await fetchImpl(endpoint, {
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
      },
    });
  } catch (error) {
    throw createPlanError(`Supabase plan query failed: ${error.message || 'network error'}`, 502);
  }

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 180);
    throw createPlanError(
      `Supabase plan query failed (${response.status})${detail ? `: ${detail}` : ''}`,
      502
    );
  }
  const rows = await response.json();
  return Array.isArray(rows) && rows[0] ? normalizePlanRow(rows[0]) : null;
}

async function fetchPendingPurchases(userId, options = {}) {
  const config = getSupabaseConfig(options.env);
  if (!config) throw createPlanError('Supabase is not configured.', 503);
  const fetchImpl = getFetch(options);
  const endpoint = new URL('/rest/v1/purchases', config.url);
  endpoint.searchParams.set('select', 'id,item_name,metadata,status,created_at');
  endpoint.searchParams.set('user_id', `eq.${userId}`);
  endpoint.searchParams.set('status', 'in.(pending,pending_verification)');
  endpoint.searchParams.set('order', 'created_at.desc');
  endpoint.searchParams.set('limit', '20');

  let response;
  try {
    response = await fetchImpl(endpoint, {
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
      },
    });
  } catch (error) {
    throw createPlanError(`Supabase pending purchase query failed: ${error.message || 'network error'}`, 502);
  }
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 180);
    throw createPlanError(
      `Supabase pending purchase query failed (${response.status})${detail ? `: ${detail}` : ''}`,
      502
    );
  }
  const rows = await response.json();
  return (Array.isArray(rows) ? rows : []).map((row) => {
    const metadata = row && row.metadata && typeof row.metadata === 'object' ? row.metadata : {};
    return {
      id: String(row.id || ''),
      planName: String(metadata.planName || row.item_name || ''),
      billingCycle: String(metadata.billingCycle || ''),
      status: String(row.status || 'pending'),
      createdAt: String(row.created_at || ''),
    };
  });
}

async function upsertUserPlan(payload, options = {}) {
  const config = getSupabaseConfig(options.env);
  if (!config) throw createPlanError('Supabase is not configured.', 503);
  const fetchImpl = getFetch(options);
  const userId = String(payload.user_id || '').trim();
  if (!userId) throw createPlanError('user_id is required.', 400);

  const endpoint = new URL('/rest/v1/user_plans', config.url);
  endpoint.searchParams.set('on_conflict', 'user_id');
  const row = normalizePlanRow(
    {
      user_id: userId,
      email: String(payload.email || '').trim(),
      plan: String(payload.plan || 'free').trim() || 'free',
      prompt_limit: Number(payload.prompt_limit),
      prompts_used: Number(payload.prompts_used),
      billing_cycle: String(payload.billing_cycle || '').trim(),
    },
    { user_id: userId }
  );
  if (Object.prototype.hasOwnProperty.call(payload, 'renews_at')) {
    row.renews_at = payload.renews_at || null;
  } else {
    delete row.renews_at;
  }
  if (Object.prototype.hasOwnProperty.call(payload, 'billing_cycle')) {
    row.billing_cycle = payload.billing_cycle || null;
  } else {
    delete row.billing_cycle;
  }

  const save = async (planRow) => {
    try {
      return await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          apikey: config.serviceKey,
          Authorization: `Bearer ${config.serviceKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=representation',
        },
        body: JSON.stringify([planRow]),
      });
    } catch (error) {
      throw createPlanError(`Supabase plan save failed: ${error.message || 'network error'}`, 502);
    }
  };

  let response = await save(row);
  let responseText = response.ok ? '' : await response.text();
  if (!response.ok && Object.prototype.hasOwnProperty.call(row, 'billing_cycle') &&
      /billing_cycle/i.test(responseText) && /(column|schema cache|does not exist|could not find)/i.test(responseText)) {
    const fallbackCycle = row.billing_cycle;
    delete row.billing_cycle;
    response = await save(row);
    responseText = response.ok ? '' : await response.text();
    if (response.ok) {
      const rows = await response.json();
      return normalizePlanRow(Array.isArray(rows) && rows[0] ? rows[0] : row, { billing_cycle: fallbackCycle });
    }
  }
  if (!response.ok) {
    const detail = responseText.slice(0, 180);
    throw createPlanError(
      `Supabase plan save failed (${response.status})${detail ? `: ${detail}` : ''}`,
      502
    );
  }
  const rows = await response.json();
  return normalizePlanRow(Array.isArray(rows) && rows[0] ? rows[0] : row);
}

async function ensureUserPlan(payload, options = {}) {
  const userId = String(payload.user_id || '').trim();
  if (!userId) throw createPlanError('user_id is required.', 400);
  const existing = await fetchUserPlan(userId, options);
  if (existing) return existing;
  return upsertUserPlan(
    {
      user_id: userId,
      email: String(payload.email || '').trim(),
      plan: 'free',
      prompt_limit: 10,
      prompts_used: 0,
    },
    options
  );
}

async function consumePrompt(userId, options = {}) {
  const normalizedUserId = String(userId || '').trim();
  if (!normalizedUserId) throw createPlanError('user_id is required.', 400);

  const config = getSupabaseConfig(options.env);
  if (!config) throw createPlanError('Supabase is not configured.', 503);
  const fetchImpl = getFetch(options);
  const endpoint = new URL('/rest/v1/rpc/consume_user_prompt', config.url);

  let response;
  try {
    response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_user_id: normalizedUserId }),
    });
  } catch (error) {
    throw createPlanError(
      `Supabase prompt consumption failed: ${error.message || 'network error'}`,
      502
    );
  }

  let responseText;
  try {
    responseText = await response.text();
  } catch (error) {
    throw createPlanError(
      `Supabase prompt consumption response could not be read: ${error.message || 'network error'}`,
      502
    );
  }
  let result;
  try {
    result = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw createPlanError(
      `Supabase prompt consumption returned an invalid response (${response.status}).`,
      502
    );
  }

  if (!response.ok || result.ok === false) {
    const detail = String(result.error || result.message || responseText || 'Prompt consumption failed.');
    const statusCode = /prompt limit reached/i.test(detail) ? 429 : 502;
    const error = createPlanError(detail, statusCode);
    error.promptsRemaining = Number(result.promptsRemaining) || 0;
    throw error;
  }

  const promptLimit = Number(result.promptLimit);
  const promptsUsed = Number(result.promptsUsed);
  const normalizedPromptLimit = Number.isFinite(promptLimit) ? promptLimit : 10;
  const normalizedPromptsUsed = Number.isFinite(promptsUsed) ? promptsUsed : 0;
  return {
    plan: String(result.plan || 'free'),
    promptLimit: normalizedPromptLimit,
    promptsUsed: normalizedPromptsUsed,
    promptsRemaining:
      normalizedPromptLimit < 0
        ? -1
        : Math.max(0, normalizedPromptLimit - normalizedPromptsUsed),
  };
}

module.exports = {
  ensureUserPlan,
  fetchUserPlan,
  fetchPendingPurchases,
  consumePrompt,
  upsertUserPlan,
};
