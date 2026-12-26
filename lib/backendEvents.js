function createEventError(message, statusCode = 500) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function getSupabaseConfig(env = process.env) {
  const url = String(env.SUPABASE_URL || env.SBURL || '').trim().replace(/\/+$/, '');
  const serviceKey = String(env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE || '').trim();
  return url && serviceKey ? { url, serviceKey } : null;
}

function normalizeText(value, fieldName, required = false) {
  const normalized = String(value || '').trim();
  if (required && !normalized) {
    throw createEventError(`${fieldName} is required.`, 400);
  }
  return normalized;
}

function normalizeLoginPayload(payload = {}) {
  const userId = normalizeText(payload.user_id, 'user_id', true);
  const email = normalizeText(payload.email);
  const phone = normalizeText(payload.phone);
  if (!email && !phone) {
    throw createEventError('email or phone is required.', 400);
  }
  return {
    user_id: userId,
    email: email || null,
    phone: phone || null,
    created_at: new Date().toISOString(),
  };
}

function normalizePurchasePayload(payload = {}) {
  const amount = Number(payload.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw createEventError('amount must be a positive number.', 400);
  }
  return {
    user_id: normalizeText(payload.user_id, 'user_id', true),
    customer_name: normalizeText(payload.customer_name, 'customer_name', true),
    customer_phone: normalizeText(payload.customer_phone, 'customer_phone', true),
    email: normalizeText(payload.email),
    item_name: normalizeText(payload.item_name, 'item_name', true),
    amount,
    status: normalizeText(payload.status, 'status', true),
    utr: normalizeText(payload.utr || payload.transaction_id),
    metadata:
      payload.metadata && typeof payload.metadata === 'object'
        ? payload.metadata
        : {
            billingCycle: normalizeText(payload.billingCycle),
          },
    created_at: new Date().toISOString(),
  };
}

function normalizeEventPayload(payload = {}) {
  const eventType = normalizeText(payload.event_type || payload.eventType, 'event_type', true);
  const amount = Number(payload.amount || payload.totalInr || 0);
  return {
    event_type: eventType,
    user_id: normalizeText(payload.user_id || payload.phone),
    customer_name: normalizeText(payload.customer_name || payload.ownerName || payload.name),
    customer_phone: normalizeText(payload.customer_phone || payload.phone),
    item_name: normalizeText(payload.item_name || payload.plan || payload.item),
    amount: Number.isFinite(amount) ? amount : 0,
    status: normalizeText(payload.status || eventType),
    metadata:
      payload.metadata && typeof payload.metadata === 'object'
        ? payload.metadata
        : {
            shopName: normalizeText(payload.shopName),
            billingCycle: normalizeText(payload.billingCycle),
            category: normalizeText(payload.category),
            location: normalizeText(payload.location),
          },
    created_at: new Date().toISOString(),
  };
}

async function insertSupabaseRecord(table, record, options = {}) {
  const config = getSupabaseConfig(options.env);
  if (!config) {
    throw createEventError('Supabase is not configured.', 503);
  }

  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    throw createEventError('This server runtime does not provide fetch for Supabase.', 503);
  }

  const endpoint = new URL(`/rest/v1/${table}`, config.url);
  let response;
  try {
    response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify([record]),
    });
  } catch (error) {
    throw createEventError(
      `Supabase ${table} insert could not be reached: ${error.message || 'network error'}`,
      502
    );
  }

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 180);
    throw createEventError(
      `Supabase ${table} insert failed (${response.status})${detail ? `: ${detail}` : ''}`,
      502
    );
  }

  const rows = await response.json();
  return Array.isArray(rows) && rows[0] ? rows[0] : record;
}

function normalizeWhatsAppRecipient(rawNumber) {
  const digits = String(rawNumber || '').replace(/\D/g, '');
  if (!digits) return '';
  return digits.length === 10 ? `91${digits}` : digits;
}

async function sendPurchaseWhatsApp(purchase, options = {}) {
  const env = options.env || process.env;
  const phoneNumberId = String(env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const accessToken = String(env.WHATSAPP_ACCESS_TOKEN || '').trim();
  const recipient = normalizeWhatsAppRecipient(env.WHATSAPP_ADMIN_NUMBER);

  if (!phoneNumberId || !accessToken || !recipient) {
    return {
      sent: false,
      configured: false,
      reason:
        'WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN, and WHATSAPP_ADMIN_NUMBER are required.',
    };
  }

  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    return {
      sent: false,
      configured: true,
      reason: 'This server runtime does not provide fetch for WhatsApp.',
    };
  }

  const message = [
    '*New A.R.V.E.N · SYNO AI Purchase*',
    `Customer: ${purchase.customer_name}`,
    `Phone: ${purchase.customer_phone}`,
    `Item: ${purchase.item_name}`,
    `Amount: ₹${purchase.amount.toLocaleString('en-IN')}`,
    `Status: ${purchase.status}`,
    `Time: ${purchase.created_at}`,
  ].join('\n');

  try {
    const response = await fetchImpl(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: recipient,
          type: 'text',
          text: { body: message },
        }),
      }
    );

    if (response.ok) {
      return { sent: true, configured: true, to: recipient };
    }

    const detail = (await response.text()).slice(0, 180);
    return {
      sent: false,
      configured: true,
      reason: `WhatsApp Cloud API error (${response.status})${detail ? `: ${detail}` : ''}`,
    };
  } catch (error) {
    return {
      sent: false,
      configured: true,
      reason: error && error.message ? error.message : 'WhatsApp Cloud API request failed.',
    };
  }
}

async function recordUserLogin(payload, options = {}) {
  const login = normalizeLoginPayload(payload);
  const saved = await insertSupabaseRecord('user_logins', login, options);
  return { login: saved };
}

async function recordPurchase(payload, options = {}) {
  const purchase = normalizePurchasePayload(payload);
  const saved = await insertSupabaseRecord('purchases', purchase, options);
  const whatsapp = await sendPurchaseWhatsApp(saved, options);
  let eventStorage = null;
  try {
    eventStorage = await recordEvent(
      {
        event_type: 'checkout',
        user_id: saved.user_id,
        customer_name: saved.customer_name,
        customer_phone: saved.customer_phone,
        item_name: saved.item_name,
        amount: saved.amount,
        status: 'checkout',
        metadata: {
          utr: saved.utr || '',
          plan: saved.item_name,
        },
      },
      options
    );
  } catch (error) {
    eventStorage = {
      ok: false,
      error: error.message || 'Unable to log checkout event.',
    };
  }
  return { purchase: saved, whatsapp, eventStorage };
}

async function recordEvent(payload, options = {}) {
  const event = normalizeEventPayload(payload);
  const saved = await insertSupabaseRecord('events', event, options);
  return { event: saved };
}

async function recordFeedback(payload = {}, options = {}) {
  const userId = normalizeText(payload.user_id, 'user_id', true);
  if (userId.length > 180) throw createEventError('user_id is too long.', 400);
  const rating = Number(payload.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw createEventError('rating must be a whole number from 1 to 5.', 400);
  }
  const comment = String(payload.comment || '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, 160);
  const feedback = {
    user_id: userId,
    rating,
    comment: comment || null,
    created_at: new Date().toISOString(),
  };
  const saved = await insertSupabaseRecord('feedback', feedback, options);
  return { feedback: saved };
}

module.exports = {
  recordUserLogin,
  recordPurchase,
  recordEvent,
  recordFeedback,
  normalizeLoginPayload,
  normalizePurchasePayload,
  normalizeEventPayload,
};
