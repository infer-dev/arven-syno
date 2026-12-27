require('dotenv').config();

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { GEMINI_MODEL, processChatTurn } = require('./lib/synoEngine');
const {
  ELEVENLABS_MODEL_ID,
  getVoiceRegistry,
  synthesizeSpeech,
} = require('./lib/elevenlabs');
const { sendNotifications } = require('./lib/notifier');
const {
  getNotificationPreferences,
  saveNotificationPreferences,
} = require('./lib/notificationPreferences');
const { recordUserLogin, recordPurchase, recordEvent, recordFeedback } = require('./lib/backendEvents');
const {
  getAdminLogs,
  approvePurchase,
  getPendingPlanRequests,
  updatePendingPlanRequest,
} = require('./lib/adminLogs');
const { getBearerToken, requireAdminRequest, verifyAdminToken } = require('./lib/adminAuth');
const { ensureUserPlan, fetchPendingPurchases, consumePrompt, upsertUserPlan } = require('./lib/userPlans');

const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function publicServiceError(error, fallback) {
  const message = String(error && error.message ? error.message : '').trim();
  if (!message) return fallback;
  if (/(?:GEMINI(?:_API_KEY)?|ELEVENLAB(?:S)?(?:_API_KEY)?|WHATSAPP_[A-Z0-9_]+|SUPABASE_[A-Z0-9_]+|ALERT_[A-Z0-9_]+|ADMIN_PASSWORD|\.env|server environment)/i.test(message)) {
    return fallback;
  }
  return message;
}

function readRawBody(req, maxBytes = 15 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      size += buf.length;
      if (size > maxBytes) {
        reject(new Error('Request payload too large'));
        if (typeof req.destroy === 'function') req.destroy();
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      resolve(Buffer.concat(chunks));
    });
    req.on('error', reject);
  });
}

async function parseChatPayload(req) {
  const contentType = String(req.headers['content-type'] || '').toLowerCase();
  const rawBuffer = await readRawBody(req);

  if (contentType.includes('multipart/form-data')) {
    const wrapped = new Response(rawBuffer, {
      headers: { 'content-type': req.headers['content-type'] },
    });
    const form = await wrapped.formData();
    const messageField = form.get('message');
    const historyField = form.get('history');
    const audioField = form.get('audio');

    let history = [];
    if (typeof historyField === 'string' && historyField.trim()) {
      try {
        const parsedHistory = JSON.parse(historyField);
        if (Array.isArray(parsedHistory)) history = parsedHistory;
      } catch {
        history = [];
      }
    }

    let audioBase64 = '';
    let mimeType = 'audio/webm';
    if (audioField && typeof audioField === 'object' && typeof audioField.arrayBuffer === 'function') {
      const ab = await audioField.arrayBuffer();
      audioBase64 = Buffer.from(ab).toString('base64');
      mimeType = audioField.type || 'audio/webm';
    }

    return {
      message: typeof messageField === 'string' ? messageField : '',
      userId: typeof form.get('user_id') === 'string' ? form.get('user_id') : '',
      history,
      audioBase64,
      mimeType,
      language: typeof form.get('language') === 'string' ? form.get('language') : '',
      languageOverride: typeof form.get('language_override') === 'string' ? form.get('language_override') : '',
    };
  }

  const text = rawBuffer.toString('utf8');
  const body = text ? JSON.parse(text) : {};
  let audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64 : '';
  let mimeType = typeof body.mimeType === 'string' ? body.mimeType : 'audio/webm';

  // Strip data URL prefix if client sends data:audio/webm;base64,...
  const dataUrlMatch = audioBase64.match(/^data:([^;]+);base64,(.+)$/i);
  if (dataUrlMatch) {
    mimeType = dataUrlMatch[1];
    audioBase64 = dataUrlMatch[2];
  }

  return {
    message: typeof body.message === 'string' ? body.message : typeof body.command === 'string' ? body.command : '',
    userId: typeof body.user_id === 'string' ? body.user_id : '',
    history: Array.isArray(body.history) ? body.history : [],
    audioBase64,
    mimeType,
    language: typeof body.language === 'string' ? body.language : '',
    languageOverride: typeof body.languageOverride === 'string' ? body.languageOverride : '',
  };
}

function serveStaticFile(reqPath, res, options = {}) {
  const cleanUrlPath = reqPath === '/' ? '/index.html' : reqPath;
  const resolvedPath = path.normalize(path.join(PUBLIC_DIR, cleanUrlPath));

  if (!resolvedPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.readFile(resolvedPath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal Server Error');
      return;
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const headers = { 'Content-Type': contentType };
    if (options.noStore) {
      headers['Cache-Control'] = 'no-store, private, max-age=0, must-revalidate';
      headers.Pragma = 'no-cache';
      headers.Expires = '0';
    }
    res.writeHead(200, headers);
    res.end(content);
  });
}

function createRequestHandler(options = {}) {
  return async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    if (req.method === 'GET' && pathname === '/api/health') {
      const env = options.env || process.env;
      const voices = getVoiceRegistry(env);
      sendJson(res, 200, {
        ok: true,
        brand: 'A.R.V.E.N',
        engine: 'SYNO AI',
        model: GEMINI_MODEL,
        ttsModel: ELEVENLABS_MODEL_ID,
        geminiConfigured: Boolean(
          (env.GEMINI_API_KEY || env.GEMINI || '').trim()
        ),
        elevenLabsConfigured: Boolean(
          (env.ELEVENLABS_API_KEY || env.ELEVENLAB || '').trim()
        ),
        voices: Object.values(voices).map((v) => ({
          key: v.key,
          label: v.label,
          configured: Boolean(v.voiceId),
        })),
      });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/chat') {
      try {
        const input = await parseChatPayload(req);
        let promptUsage = null;
        if (input.userId) {
          promptUsage = await consumePrompt(input.userId, {
            env: options.env || process.env,
            fetchImpl: options.fetchImpl,
          });
        }
        const result = await processChatTurn(input, options);
        sendJson(res, 200, {
          ok: true,
          model: GEMINI_MODEL,
          ...result,
          ...(promptUsage ? { promptUsage } : {}),
        });
      } catch (err) {
        const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
        sendJson(res, status, {
          ok: false,
          error: publicServiceError(err, 'SYNO chat is temporarily unavailable. Please try again.'),
        });
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/user-plan') {
      try {
        const rawBuffer = await readRawBody(req, 16 * 1024);
        const body = rawBuffer.length ? JSON.parse(rawBuffer.toString('utf8')) : {};
        const plan = await ensureUserPlan(body, {
          env: options.env || process.env,
          fetchImpl: options.fetchImpl,
        });
        let pendingOrders = [];
        let pendingOrdersAvailable = true;
        try {
          pendingOrders = await fetchPendingPurchases(body.user_id, {
            env: options.env || process.env,
            fetchImpl: options.fetchImpl,
          });
        } catch (pendingError) {
          pendingOrdersAvailable = false;
          console.warn('[user-plan] Pending purchase state could not be checked:', pendingError.message);
        }
        sendJson(res, 200, {
          ok: true,
          plan: plan.plan,
          promptLimit: plan.prompt_limit,
          promptsUsed: plan.prompts_used,
          renewsAt: plan.renews_at,
          billingCycle: plan.billing_cycle,
          pendingOrders,
          pendingOrdersAvailable,
          promptsRemaining:
            plan.prompt_limit < 0 ? -1 : Math.max(0, plan.prompt_limit - plan.prompts_used),
        });
      } catch (err) {
        const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
        sendJson(res, status, {
          ok: false,
          error: err && err.message ? err.message : 'Unable to load user plan.',
        });
      }
      return;
    }

    if (req.method === 'GET' && pathname === '/api/auth-config') {
      const env = options.env || process.env;
      const url = String(env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
      const anonKey = String(env.SUPABASE_ANON_KEY || '').trim();
      if (!url || !anonKey) {
        sendJson(res, 503, {
          ok: false,
          error: 'SUPABASE_URL and SUPABASE_ANON_KEY are required.',
        });
      } else {
        sendJson(res, 200, { ok: true, url, anonKey });
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/cancel-plan') {
      try {
        const rawBuffer = await readRawBody(req, 16 * 1024);
        const body = rawBuffer.length ? JSON.parse(rawBuffer.toString('utf8')) : {};
        const userId = String(body.user_id || '').trim();
        if (!userId) {
          sendJson(res, 400, { ok: false, error: 'user_id is required.' });
          return;
        }

        const plan = await upsertUserPlan(
          {
            user_id: userId,
            email: String(body.email || '').trim(),
            plan: 'free',
            prompt_limit: 10,
            prompts_used: 0,
            billing_cycle: null,
            renews_at: null,
          },
          {
            env: options.env || process.env,
            fetchImpl: options.fetchImpl,
          }
        );

        let eventStorage = { ok: true };
        try {
          await recordEvent(
            {
              event_type: 'plan_cancelled',
              user_id: userId,
              customer_name: String(body.customer_name || '').trim(),
              customer_phone: String(body.customer_phone || '').trim(),
              item_name: String(body.plan || 'Active plan').trim(),
              status: 'cancelled',
              metadata: {
                previousPlan: String(body.plan || '').trim(),
                cancelledAt: new Date().toISOString(),
              },
            },
            {
              env: options.env || process.env,
              fetchImpl: options.fetchImpl,
            }
          );
        } catch (eventError) {
          eventStorage = {
            ok: false,
            error: eventError && eventError.message
              ? eventError.message
              : 'Unable to log plan cancellation.',
          };
        }

        sendJson(res, 200, {
          ok: true,
          plan: {
            plan: plan.plan,
            promptLimit: plan.prompt_limit,
            promptsUsed: plan.prompts_used,
            renewsAt: plan.renews_at,
            billingCycle: plan.billing_cycle,
          },
          eventStorage,
        });
      } catch (err) {
        const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
        sendJson(res, status, {
          ok: false,
          error: err && err.message ? err.message : 'Unable to cancel plan.',
        });
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/speak') {
      try {
        const rawBuffer = await readRawBody(req, 256 * 1024);
        const body = rawBuffer.length ? JSON.parse(rawBuffer.toString('utf8')) : {};
        const result = await synthesizeSpeech(
          {
            text: body.text,
            voiceKey: body.voiceKey,
          },
          { ...options, env: options.env || process.env }
        );

        res.writeHead(200, {
          'Content-Type': 'audio/mpeg',
          'Content-Length': result.audioBuffer.length,
          'X-Syno-Voice': result.voiceKey,
          'Cache-Control': 'no-store',
        });
        res.end(result.audioBuffer);
      } catch (err) {
        const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
        sendJson(res, status, {
          ok: false,
          error: publicServiceError(err, 'Voice playback is unavailable right now. Please try again.'),
        });
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/login') {
      try {
        const rawBuffer = await readRawBody(req, 32 * 1024);
        const body = rawBuffer.length ? JSON.parse(rawBuffer.toString('utf8')) : {};
        const result = await recordUserLogin(body, {
          env: options.env || process.env,
          fetchImpl: options.fetchImpl,
        });
        let eventStorage = { ok: true };
        try {
          await recordEvent(
            {
              event_type: 'login',
              user_id: body.user_id,
              customer_name: body.customer_name || body.name || body.email || body.phone,
              customer_phone: body.phone || '',
              item_name: 'ARVEN Login',
              status: 'login',
              metadata: {
                email: body.email || '',
                authProvider: body.authProvider || '',
              },
            },
            {
              env: options.env || process.env,
              fetchImpl: options.fetchImpl,
            }
          );
        } catch (eventError) {
          eventStorage = {
            ok: false,
            error: eventError && eventError.message
              ? eventError.message
              : 'Unable to log login event.',
          };
        }
        sendJson(res, 201, { ok: true, ...result, eventStorage });
      } catch (err) {
        const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
        sendJson(res, status, {
          ok: false,
          error: err && err.message ? err.message : 'Unable to record login.',
        });
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/purchase') {
      try {
        const rawBuffer = await readRawBody(req, 32 * 1024);
        const body = rawBuffer.length ? JSON.parse(rawBuffer.toString('utf8')) : {};
        const result = await recordPurchase(body, {
          env: options.env || process.env,
          fetchImpl: options.fetchImpl,
        });
        const { whatsapp = {}, ...purchaseResult } = result;
        if (!whatsapp.sent && whatsapp.reason) {
          console.warn('[purchase] WhatsApp alert was not sent:', whatsapp.reason);
        }
        sendJson(res, 201, {
          ok: true,
          ...purchaseResult,
          whatsapp: { sent: Boolean(whatsapp.sent), configured: Boolean(whatsapp.configured) },
        });
      } catch (err) {
        const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
        sendJson(res, status, {
          ok: false,
          error: err && err.message ? err.message : 'Unable to record purchase.',
        });
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/feedback') {
      try {
        const rawBuffer = await readRawBody(req, 16 * 1024);
        const body = rawBuffer.length ? JSON.parse(rawBuffer.toString('utf8')) : {};
        const result = await recordFeedback(body, {
          env: options.env || process.env,
          fetchImpl: options.fetchImpl,
        });
        sendJson(res, 201, { ok: true, ...result });
      } catch (err) {
        const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
        if (status === 503) {
          sendJson(res, 200, {
            ok: true,
            stored: false,
            message: 'Thanks for sharing your feedback. It was received, but feedback storage is not configured yet.',
          });
          return;
        }
        const error = status >= 500
          ? 'Feedback could not be sent right now. Please try again or skip.'
          : err && err.message ? err.message : 'Unable to submit feedback.';
        sendJson(res, status, { ok: false, error });
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/admin/session') {
      try {
        await verifyAdminToken(getBearerToken(req), {
          env: options.env || process.env,
          fetchImpl: options.fetchImpl,
        });
        const secure =
          req.socket?.encrypted ||
          String(req.headers['x-forwarded-proto'] || '').toLowerCase() === 'https' ||
          String((options.env || process.env).NODE_ENV || '').toLowerCase() === 'production';
        res.writeHead(204, {
          'Cache-Control': 'no-store',
          'Set-Cookie': `arven_admin_access=${encodeURIComponent(getBearerToken(req))}; Path=/; HttpOnly; SameSite=Strict; Max-Age=3600${secure ? '; Secure' : ''}`,
        });
        res.end();
      } catch (err) {
        const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
        sendJson(res, status, {
          ok: false,
          error: err && err.message ? err.message : 'Unable to authorize admin session.',
        });
      }
      return;
    }

    if (req.method === 'GET' && pathname === '/api/admin/requests') {
      try {
        await requireAdminRequest(req, {
          env: options.env || process.env,
          fetchImpl: options.fetchImpl,
        });
        const result = await getPendingPlanRequests({
          env: options.env || process.env,
          fetchImpl: options.fetchImpl,
        });
        sendJson(res, 200, { ok: true, ...result });
      } catch (err) {
        const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
        sendJson(res, status, {
          ok: false,
          error: err && err.message ? err.message : 'Unable to load pending plan requests.',
        });
      }
      return;
    }

    const planRequestAction = pathname.match(/^\/api\/admin\/requests\/([^/]+)\/(approve|reject)$/);
    if (req.method === 'POST' && planRequestAction) {
      try {
        await requireAdminRequest(req, {
          env: options.env || process.env,
          fetchImpl: options.fetchImpl,
        });
        const result = await updatePendingPlanRequest(
          decodeURIComponent(planRequestAction[1]),
          planRequestAction[2],
          { env: options.env || process.env, fetchImpl: options.fetchImpl }
        );
        sendJson(res, 200, { ok: true, ...result });
      } catch (err) {
        const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
        sendJson(res, status, {
          ok: false,
          error: err && err.message ? err.message : 'Unable to update plan request.',
        });
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/cart') {
      try {
        const rawBuffer = await readRawBody(req, 16 * 1024);
        const body = rawBuffer.length ? JSON.parse(rawBuffer.toString('utf8')) : {};
        const result = await recordEvent(
          {
            ...body,
            event_type:
              body.event_type === 'hardware_prebook' ? 'hardware_prebook' : 'cart_active',
            status:
              body.event_type === 'hardware_prebook' ? 'prebook' : 'active',
          },
          {
            env: options.env || process.env,
            fetchImpl: options.fetchImpl,
          }
        );
        sendJson(res, 201, { ok: true, ...result });
      } catch (err) {
        const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
        sendJson(res, status, {
          ok: false,
          error: err && err.message ? err.message : 'Unable to save cart.',
        });
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/admin/logs') {
      try {
        await requireAdminRequest(req, {
          env: options.env || process.env,
          fetchImpl: options.fetchImpl,
        });
        const rawBuffer = await readRawBody(req, 16 * 1024);
        if (rawBuffer.length) JSON.parse(rawBuffer.toString('utf8'));
        const result = await getAdminLogs('', {
          authorizedUser: true,
          env: options.env || process.env,
          fetchImpl: options.fetchImpl,
        });
        sendJson(res, 200, { ok: true, ...result });
      } catch (err) {
        const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
        sendJson(res, status, {
          ok: false,
          error: err && err.message ? err.message : 'Unable to load admin logs.',
        });
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/admin/approve') {
      try {
        await requireAdminRequest(req, {
          env: options.env || process.env,
          fetchImpl: options.fetchImpl,
        });
        const rawBuffer = await readRawBody(req, 16 * 1024);
        const body = rawBuffer.length ? JSON.parse(rawBuffer.toString('utf8')) : {};
        const result = await approvePurchase('', body.purchase_id, {
          authorizedUser: true,
          env: options.env || process.env,
          fetchImpl: options.fetchImpl,
        });
        sendJson(res, 200, { ok: true, ...result });
      } catch (err) {
        const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
        sendJson(res, status, {
          ok: false,
          error: err && err.message ? err.message : 'Unable to approve purchase.',
        });
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/notify') {
      try {
        const rawBuffer = await readRawBody(req, 128 * 1024);
        const body = rawBuffer.length ? JSON.parse(rawBuffer.toString('utf8')) : {};
        const result = await sendNotifications(body, options);
        let eventStorage = null;
        if (String(body.eventType || '').toLowerCase() === 'abandoned_cart') {
          try {
            eventStorage = await recordEvent(body, {
              env: options.env || process.env,
              fetchImpl: options.fetchImpl,
            });
          } catch (eventError) {
            eventStorage = {
              ok: false,
              error: eventError.message || 'Unable to save abandoned-cart event.',
            };
          }
        }
        sendJson(res, 200, { ...result, eventStorage });
      } catch (err) {
        sendJson(res, 400, {
          ok: false,
          error: err && err.message ? err.message : 'Unable to process notification.',
        });
      }
      return;
    }

    if (
      pathname === '/api/preferences' &&
      (
        req.method === 'GET' ||
        req.method === 'POST' ||
        req.method === 'PUT' ||
        req.method === 'PATCH'
      )
    ) {
      try {
        if (req.method === 'GET') {
          const accountKey = url.searchParams.get('account') || '';
          const result = await getNotificationPreferences(accountKey, {
            env: options.env || process.env,
            fetchImpl: options.fetchImpl,
          });
          sendJson(res, 200, { ok: true, ...result });
          return;
        }

        const rawBuffer = await readRawBody(req, 32 * 1024);
        const body = rawBuffer.length ? JSON.parse(rawBuffer.toString('utf8')) : {};
        const result = await saveNotificationPreferences(
          body.accountKey,
          body.preferences,
          {
            env: options.env || process.env,
            fetchImpl: options.fetchImpl,
          }
        );
        sendJson(res, 200, { ok: true, ...result });
      } catch (err) {
        const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 400;
        sendJson(res, status, {
          ok: false,
          error: err && err.message ? err.message : 'Unable to save alert preferences.',
        });
      }
      return;
    }

    if (req.method === 'GET') {
      if (pathname === '/admin') {
        try {
          await requireAdminRequest(req, {
            env: options.env || process.env,
            fetchImpl: options.fetchImpl,
          });
          serveStaticFile('/admin.html', res, { noStore: true });
        } catch (err) {
          const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
          if (status === 401 || status === 403) {
            res.writeHead(302, { Location: '/', 'Cache-Control': 'no-store' });
            res.end();
          } else {
            res.writeHead(status, {
              'Content-Type': 'text/plain; charset=utf-8',
              'Cache-Control': 'no-store',
            });
            res.end(err && err.message ? err.message : 'Admin access is unavailable.');
          }
        }
      } else if (pathname === '/auth/callback') {
        serveStaticFile('/auth-callback.html', res, { noStore: true });
      } else if (pathname === '/terms') {
        serveStaticFile('/terms.html', res, { noStore: true });
      } else if (pathname === '/privacy') {
        serveStaticFile('/privacy.html', res, { noStore: true });
      } else if (pathname === '/plans-policy') {
        serveStaticFile('/plans-policy.html', res, { noStore: true });
      } else if (pathname === '/roadmap') {
        serveStaticFile('/roadmap.html', res, { noStore: true });
      } else if (pathname === '/syno') {
        serveStaticFile('/syno.html', res, { noStore: true });
      } else if (pathname === '/studio' || pathname === '/synoai') {
        res.writeHead(302, { Location: '/syno', 'Cache-Control': 'no-store' });
        res.end();
      } else if (['/', '/analytics', '/shop', '/cart', '/checkout'].includes(pathname)) {
        serveStaticFile('/index.html', res, { noStore: true });
      } else if (pathname === '/admin.html') {
        res.writeHead(302, { Location: '/admin', 'Cache-Control': 'no-store' });
        res.end();
      } else {
        serveStaticFile(pathname, res, {
          noStore: ['.html', '.js', '.css'].includes(path.extname(pathname).toLowerCase()),
        });
      }
      return;
    }

    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
  };
}

function createServer(options = {}) {
  return http.createServer(createRequestHandler(options));
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const server = createServer();
  server.listen(port, () => {
    console.log(
      `A.R.V.E.N · SYNO AI listening on http://localhost:${port} (Gemini: ${GEMINI_MODEL} · TTS: ${ELEVENLABS_MODEL_ID})`
    );
  });
}

const handler = createRequestHandler();

// Export the request handler itself so Vercel can invoke this module as a
// serverless function. Keep the helpers attached for the local server and tests.
module.exports = handler;
module.exports.createServer = createServer;
module.exports.handler = handler;
