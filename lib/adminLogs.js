const { createHash, timingSafeEqual } = require('node:crypto');
const { upsertUserPlan } = require('./userPlans');

function createAdminError(message, statusCode = 500) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function getSupabaseConfig(env = process.env) {
  const url = String(env.SUPABASE_URL || env.SBURL || '').trim().replace(/\/+$/, '');
  const serviceKey = String(env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE || '').trim();
  return url && serviceKey ? { url, serviceKey } : null;
}

function authenticateAdmin(password, env = process.env) {
  const configuredPassword = String(env.ADMIN_PASSWORD || '');
  if (!configuredPassword) {
    throw createAdminError('ADMIN_PASSWORD is not configured.', 503);
  }

  const actualHash = createHash('sha256').update(String(password || '')).digest();
  const expectedHash = createHash('sha256').update(configuredPassword).digest();
  if (!timingSafeEqual(actualHash, expectedHash)) {
    throw createAdminError('Unauthorized.', 401);
  }
}

async function fetchRows(table, options = {}) {
  const config = getSupabaseConfig(options.env);
  if (!config) {
    throw createAdminError('Supabase is not configured.', 503);
  }

  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    throw createAdminError('This server runtime does not provide fetch for Supabase.', 503);
  }

  const endpoint = new URL(`/rest/v1/${table}`, config.url);
  endpoint.searchParams.set('select', '*');
  endpoint.searchParams.set('order', 'created_at.desc');
  endpoint.searchParams.set('limit', '250');

  let response;
  try {
    response = await fetchImpl(endpoint, {
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
      },
    });
  } catch (error) {
    throw createAdminError(
      `Supabase ${table} query could not be reached: ${error.message || 'network error'}`,
      502
    );
  }

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 180);
    throw createAdminError(
      `Supabase ${table} query failed (${response.status})${detail ? `: ${detail}` : ''}`,
      502
    );
  }

  const rows = await response.json();
  return Array.isArray(rows) ? rows : [];
}

function normalizeLogin(row) {
  return {
    id: String(row.id || ''),
    kind: 'login',
    label: 'Login',
    name: String(row.email || row.phone || row.user_id || 'User'),
    phone: String(row.phone || ''),
    email: String(row.email || ''),
    createdAt: String(row.created_at || ''),
  };
}

function normalizePurchase(row) {
  return {
    id: String(row.id || ''),
    kind: 'checkout',
    label: 'Checkout',
    userId: String(row.user_id || ''),
    name: String(row.customer_name || row.user_id || 'Customer'),
    phone: String(row.customer_phone || ''),
    item: String(row.item_name || 'Purchase'),
    amount: Number(row.amount) || 0,
    status: String(row.status || 'completed'),
    createdAt: String(row.created_at || ''),
  };
}

function getBillingCycle(purchase) {
  const metadata = purchase && purchase.metadata;
  const cycle = String(
    metadata && typeof metadata === 'object'
      ? metadata.billingCycle || metadata.billing_cycle
      : ''
  ).toLowerCase();
  if (cycle.includes('lifetime')) return 'lifetime';
  if (cycle.includes('year')) return 'yearly';
  if (cycle.includes('month')) return 'monthly';

  const amount = Number(purchase && purchase.amount) || 0;
  if ([1499, 7999, 24999].includes(amount)) return 'lifetime';
  if ([899, 4499, 13499].includes(amount)) return 'yearly';
  return 'monthly';
}

function getApprovedPlan(itemName) {
  const normalized = String(itemName || '').toLowerCase();
  if (normalized.includes('business vip')) return { plan: 'Business VIP', promptLimit: -1 };
  if (normalized.includes('shop pro')) return { plan: 'Shop Pro', promptLimit: 500 };
  return { plan: 'Starter / Solo', promptLimit: 100 };
}

function getRenewalDate(billingCycle) {
  if (billingCycle === 'lifetime') return null;
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + (billingCycle === 'yearly' ? 365 : 30));
  return date.toISOString();
}

async function approvePurchase(password, purchaseId, options = {}) {
  if (!options.authorizedUser) authenticateAdmin(password, options.env);
  const config = getSupabaseConfig(options.env);
  if (!config) throw createAdminError('Supabase is not configured.', 503);
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    throw createAdminError('This server runtime does not provide fetch for Supabase.', 503);
  }

  const id = String(purchaseId || '').trim();
  if (!id) throw createAdminError('purchase_id is required.', 400);

  const endpoint = new URL('/rest/v1/purchases', config.url);
  endpoint.searchParams.set('id', `eq.${id}`);
  let response;
  try {
    response = await fetchImpl(endpoint, {
      method: 'PATCH',
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({ status: 'approved' }),
    });
  } catch (error) {
    throw createAdminError(`Purchase approval failed: ${error.message || 'network error'}`, 502);
  }

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 180);
    throw createAdminError(
      `Purchase approval failed (${response.status})${detail ? `: ${detail}` : ''}`,
      502
    );
  }

  const rows = await response.json();
  const purchase = Array.isArray(rows) && rows[0] ? rows[0] : null;
  if (!purchase) throw createAdminError('Purchase was not found.', 404);
  const approved = getApprovedPlan(purchase.item_name);
  const billingCycle = getBillingCycle(purchase);
  const userPlan = await upsertUserPlan(
    {
      user_id: purchase.user_id,
      email: purchase.email || '',
      plan: approved.plan,
      prompt_limit: approved.promptLimit,
      prompts_used: 0,
      billing_cycle: billingCycle,
      renews_at: getRenewalDate(billingCycle),
    },
    options
  );
  return { purchase, userPlan };
}

async function getPendingPlanRequests(options = {}) {
  const config = getSupabaseConfig(options.env);
  if (!config) throw createAdminError('Supabase is not configured.', 503);
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const endpoint = new URL('/rest/v1/purchases', config.url);
  endpoint.searchParams.set('select', '*');
  endpoint.searchParams.set('status', 'eq.pending');
  endpoint.searchParams.set('order', 'created_at.asc');
  endpoint.searchParams.set('limit', '250');

  let response;
  try {
    response = await fetchImpl(endpoint, {
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
      },
    });
  } catch (error) {
    throw createAdminError(`Pending plan requests could not be loaded: ${error.message || 'network error'}`, 502);
  }
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 180);
    throw createAdminError(`Pending plan request query failed (${response.status})${detail ? `: ${detail}` : ''}`, 502);
  }
  const rows = await response.json();
  return { requests: Array.isArray(rows) ? rows : [] };
}

async function updatePendingPlanRequest(purchaseId, action, options = {}) {
  const config = getSupabaseConfig(options.env);
  if (!config) throw createAdminError('Supabase is not configured.', 503);
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const id = String(purchaseId || '').trim();
  if (!id) throw createAdminError('purchase_id is required.', 400);
  if (action !== 'approve' && action !== 'reject') {
    throw createAdminError('action must be approve or reject.', 400);
  }

  const purchaseEndpoint = new URL('/rest/v1/purchases', config.url);
  purchaseEndpoint.searchParams.set('id', `eq.${id}`);
  purchaseEndpoint.searchParams.set('status', 'eq.pending');
  let response;
  try {
    response = await fetchImpl(purchaseEndpoint, {
      method: 'PATCH',
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({ status: action === 'approve' ? 'approved' : 'rejected' }),
    });
  } catch (error) {
    throw createAdminError(`Plan request update failed: ${error.message || 'network error'}`, 502);
  }
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 180);
    throw createAdminError(`Plan request update failed (${response.status})${detail ? `: ${detail}` : ''}`, 502);
  }
  const rows = await response.json();
  const purchase = Array.isArray(rows) && rows[0] ? rows[0] : null;
  if (!purchase) throw createAdminError('Pending plan request was not found.', 409);
  if (action === 'reject') return { purchase, userPlan: null };

  const approved = getApprovedPlan(purchase.item_name);
  const billingCycle = getBillingCycle(purchase);
  const userPlan = await upsertUserPlan(
    {
      user_id: purchase.user_id,
      email: purchase.email || '',
      plan: approved.plan,
      prompt_limit: approved.promptLimit,
      prompts_used: 0,
      billing_cycle: billingCycle,
      renews_at: getRenewalDate(billingCycle),
    },
    options
  );
  return { purchase, userPlan };
}

function normalizeEvent(row) {
  const eventType = String(row.event_type || '').toLowerCase();
  const kind = eventType;
  return {
    id: String(row.id || ''),
    kind,
    label:
      kind === 'abandoned_cart'
        ? 'Abandoned Cart'
        : kind === 'hardware_prebook'
          ? 'Hardware Prebook'
          : String(row.event_type || 'Event'),
    name: String(row.customer_name || row.user_id || 'Customer'),
    phone: String(row.customer_phone || ''),
    item: String(row.item_name || ''),
    amount: Number(row.amount) || 0,
    status: String(row.status || eventType),
    createdAt: String(row.created_at || ''),
  };
}

function sortNewest(rows) {
  return rows.sort((a, b) => {
    const aTime = Date.parse(a.createdAt) || 0;
    const bTime = Date.parse(b.createdAt) || 0;
    return bTime - aTime;
  });
}

async function getAdminLogs(password, options = {}) {
  if (!options.authorizedUser) authenticateAdmin(password, options.env);

  const results = await Promise.allSettled([
    fetchRows('user_logins', options),
    fetchRows('purchases', options),
    fetchRows('events', options),
  ]);

  const warnings = [];
  const [loginResult, purchaseResult, eventResult] = results;
  const logins = loginResult.status === 'fulfilled' ? loginResult.value.map(normalizeLogin) : [];
  const purchases =
    purchaseResult.status === 'fulfilled' ? purchaseResult.value.map(normalizePurchase) : [];
  const events = eventResult.status === 'fulfilled' ? eventResult.value.map(normalizeEvent) : [];

  for (const [table, result] of [
    ['user_logins', loginResult],
    ['purchases', purchaseResult],
    ['events', eventResult],
  ]) {
    if (result.status === 'rejected') {
      warnings.push(`${table}: ${result.reason.message || 'Unable to load logs.'}`);
    }
  }

  return {
    logs: sortNewest([...logins, ...purchases, ...events]),
    warnings,
  };
}

module.exports = {
  getAdminLogs,
  getPendingPlanRequests,
  updatePendingPlanRequest,
  authenticateAdmin,
  approvePurchase,
};
