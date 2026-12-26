function createAdminAuthError(message, statusCode = 401) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function getAdminEmails(env = process.env) {
  return new Set(
    String(env.ADMIN_EMAILS || '')
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

function getSupabaseAuthConfig(env = process.env) {
  const url = String(env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = String(env.SUPABASE_ANON_KEY || '').trim();
  return url && anonKey ? { url, anonKey } : null;
}

async function verifySupabaseUser(accessToken, options = {}) {
  const env = options.env || process.env;
  const config = getSupabaseAuthConfig(env);
  if (!config) throw createAdminAuthError('Supabase auth is not configured.', 503);
  const token = String(accessToken || '').trim();
  if (!token || token.length > 8192) throw createAdminAuthError('Unauthorized.', 401);

  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    throw createAdminAuthError('This server runtime does not provide fetch for Supabase.', 503);
  }

  let response;
  try {
    response = await fetchImpl(new URL('/auth/v1/user', config.url), {
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (error) {
    throw createAdminAuthError(`Supabase auth could not be reached: ${error.message || 'network error'}`, 502);
  }
  if (!response.ok) throw createAdminAuthError('Unauthorized.', 401);
  const user = await response.json();
  const email = String(user && user.email || '').trim().toLowerCase();
  if (!user || !String(user.id || '').trim() || !email) {
    throw createAdminAuthError('Unauthorized.', 401);
  }
  return { id: String(user.id), email };
}

async function verifyAdminToken(accessToken, options = {}) {
  const env = options.env || process.env;
  const allowedEmails = getAdminEmails(env);
  if (!allowedEmails.size) {
    throw createAdminAuthError('ADMIN_EMAILS is not configured.', 503);
  }
  const user = await verifySupabaseUser(accessToken, options);
  if (!allowedEmails.has(user.email)) {
    throw createAdminAuthError('Forbidden.', 403);
  }
  return user;
}

function getCookie(req, name) {
  const cookies = String(req.headers.cookie || '').split(';');
  for (const cookie of cookies) {
    const separator = cookie.indexOf('=');
    if (separator < 0) continue;
    if (cookie.slice(0, separator).trim() !== name) continue;
    try {
      return decodeURIComponent(cookie.slice(separator + 1).trim());
    } catch {
      return '';
    }
  }
  return '';
}

function getBearerToken(req) {
  const match = String(req.headers.authorization || '').match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

async function requireAdminRequest(req, options = {}) {
  return verifyAdminToken(getCookie(req, 'arven_admin_access'), options);
}

module.exports = {
  createAdminAuthError,
  getBearerToken,
  requireAdminRequest,
  verifyAdminToken,
};
