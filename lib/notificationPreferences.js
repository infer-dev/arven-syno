const { createHash } = require('node:crypto');
const {
  validateEmail,
  validateIndianMobile,
} = require('../public/validators');

const DEFAULT_PREFERENCES = {
  whatsappEnabled: true,
  emailEnabled: false,
  onAccount: true,
  onPurchase: true,
  onAbandonedCart: true,
  whatsappPhone: '',
  emailAddress: '',
};

function createPreferenceError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function normalizeAccountKey(value) {
  const raw = String(value || '').trim();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(raw)) {
    throw createPreferenceError('A valid secure preference ID is required.');
  }
  return raw.toLowerCase();
}

function getAccountHash(accountKey) {
  return createHash('sha256').update(normalizeAccountKey(accountKey)).digest('hex');
}

function normalizePreferences(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw createPreferenceError('Alert preferences must be an object.');
  }

  const normalized = { ...DEFAULT_PREFERENCES };
  for (const key of [
    'whatsappEnabled',
    'emailEnabled',
    'onAccount',
    'onPurchase',
    'onAbandonedCart',
  ]) {
    if (typeof value[key] !== 'boolean') {
      throw createPreferenceError(`Alert preference "${key}" must be a boolean.`);
    }
    normalized[key] = value[key];
  }

  const phone = String(value.whatsappPhone || '').trim();
  if (phone) {
    const mobile = validateIndianMobile(phone);
    if (!mobile.valid) throw createPreferenceError(mobile.error);
    normalized.whatsappPhone = mobile.normalized;
  }

  const email = String(value.emailAddress || '').trim();
  if (email) {
    const checkedEmail = validateEmail(email);
    if (!checkedEmail.valid) throw createPreferenceError(checkedEmail.error);
    normalized.emailAddress = checkedEmail.value;
  }

  if (normalized.whatsappEnabled && !normalized.whatsappPhone) {
    throw createPreferenceError('A valid WhatsApp number is required when WhatsApp alerts are enabled.');
  }
  if (normalized.emailEnabled && !normalized.emailAddress) {
    throw createPreferenceError('A valid email address is required when email alerts are enabled.');
  }

  return normalized;
}

function getSupabaseConfig(env = process.env) {
  const url = String(env.SUPABASE_URL || env.SBURL || '').trim().replace(/\/+$/, '');
  const serviceKey = String(env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE || '').trim();
  return url && serviceKey ? { url, serviceKey } : null;
}

async function requestSupabase(config, accountHash, options, preferences = null) {
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    throw createPreferenceError('This server runtime does not provide fetch for Supabase.', 503);
  }

  const endpoint = new URL('/rest/v1/notification_preferences', config.url);
  const headers = {
    apikey: config.serviceKey,
    Authorization: `Bearer ${config.serviceKey}`,
    'Content-Type': 'application/json',
  };
  let response;

  try {
    if (preferences) {
      endpoint.searchParams.set('on_conflict', 'account_key');
      headers.Prefer = 'resolution=merge-duplicates,return=minimal';
      response = await fetchImpl(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify([{
          account_key: accountHash,
          preferences,
          updated_at: new Date().toISOString(),
        }]),
      });
    } else {
      endpoint.searchParams.set('select', 'preferences');
      endpoint.searchParams.set('account_key', `eq.${accountHash}`);
      response = await fetchImpl(endpoint, { headers });
    }
  } catch (error) {
    throw createPreferenceError(
      `Supabase preference storage could not be reached: ${error.message || 'network error'}`,
      502
    );
  }

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 180);
    throw createPreferenceError(
      `Supabase preference storage failed (${response.status})${detail ? `: ${detail}` : ''}`,
      502
    );
  }

  if (!preferences) {
    const rows = await response.json();
    return Array.isArray(rows) && rows[0] && rows[0].preferences
      ? rows[0].preferences
      : null;
  }
  return preferences;
}

async function getNotificationPreferences(accountKey, options = {}) {
  const accountHash = getAccountHash(accountKey);
  const config = getSupabaseConfig(options.env);
  if (!config) return { storage: 'local', preferences: null };
  const preferences = await requestSupabase(config, accountHash, options);
  return { storage: 'supabase', preferences };
}

async function saveNotificationPreferences(accountKey, value, options = {}) {
  const accountHash = getAccountHash(accountKey);
  const config = getSupabaseConfig(options.env);
  const preferences = normalizePreferences(value);
  if (!config) return { storage: 'local', preferences };
  await requestSupabase(config, accountHash, options, preferences);
  return { storage: 'supabase', preferences };
}

module.exports = {
  DEFAULT_PREFERENCES,
  getNotificationPreferences,
  saveNotificationPreferences,
  normalizePreferences,
};
