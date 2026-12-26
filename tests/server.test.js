const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { createServer, handler } = require('../server');
const vercelHandler = require('../api/[...path]');
const {
  getNotificationPreferences,
  saveNotificationPreferences,
} = require('../lib/notificationPreferences');
const {
  GEMINI_MODEL,
  processChatTurn,
  buildGeminiContents,
  normalizeChatResponse,
} = require('../lib/synoEngine');
const {
  ELEVENLABS_MODEL_ID,
  resolveVoice,
  synthesizeSpeech,
} = require('../lib/elevenlabs');
const {
  validateIndianMobile,
  validatePersonOrShopName,
  validateLocation,
  validateMobileOrEmail,
} = require('../public/validators');
const { buildNotificationSummary, sendNotifications } = require('../lib/notifier');

function invokeServer(server, { method = 'GET', url = '/', body = null, headers = {} }) {
  return new Promise((resolve) => {
    const req = new EventEmitter();
    req.method = method;
    req.url = url;
    req.headers = { host: 'localhost:3000', ...headers };
    req.destroy = () => {};

    const chunks = [];
    let statusCode = 200;
    let resHeaders = {};

    const res = {
      writeHead(code, hdrs = {}) {
        statusCode = code;
        resHeaders = hdrs;
      },
      end(data) {
        if (data) chunks.push(Buffer.isBuffer(data) ? data : Buffer.from(String(data)));
        const buf = Buffer.concat(chunks);
        resolve({
          status: statusCode,
          headers: resHeaders,
          buffer: () => buf,
          text: () => buf.toString('utf8'),
          json: () => JSON.parse(buf.toString('utf8')),
        });
      },
    };

    server.emit('request', req, res);

    queueMicrotask(() => {
      if (body !== null) {
        if (Buffer.isBuffer(body)) {
          req.emit('data', body);
        } else {
          req.emit('data', Buffer.from(typeof body === 'string' ? body : JSON.stringify(body)));
        }
      }
      req.emit('end');
    });
  });
}

test('GEMINI_MODEL is gemini-3.5-flash-lite and ELEVENLABS_MODEL_ID is eleven_flash_v2_5', () => {
  assert.equal(GEMINI_MODEL, 'gemini-3.5-flash-lite');
  assert.equal(ELEVENLABS_MODEL_ID, 'eleven_flash_v2_5');
  assert.equal(vercelHandler, handler);
});

test('GET /api/health reports voice configuration without exposing voice IDs', async () => {
  const server = createServer({
    env: {
      GEMINI_API_KEY: 'test-gemini-key',
      ELEVENLABS_API_KEY: 'test-elevenlabs-key',
      ELEVENLABS_VOICE_PRO: 'private-pro-id',
      ELEVENLABS_VOICE_ANANYA: '',
    },
  });
  const response = await invokeServer(server, { method: 'GET', url: '/api/health' });
  const body = response.json();
  assert.equal(response.status, 200);
  assert.equal(body.geminiConfigured, true);
  assert.equal(body.elevenLabsConfigured, true);
  assert.deepEqual(body.voices.map(({ key, configured }) => [key, configured]), [
    ['pro', true],
    ['tara', false],
    ['kabir', false],
    ['ananya', false],
  ]);
  assert.doesNotMatch(response.text(), /private-pro-id/);
});

test('legal policy routes remain explicit static HTML pages', async () => {
  const server = createServer();
  for (const [url, expectedTitle] of [
    ['/terms', /Terms &amp; Conditions/],
    ['/privacy', /Privacy Policy/],
    ['/plans-policy', /Plans &amp; Billing Policy/],
  ]) {
    const response = await invokeServer(server, { method: 'GET', url });
    assert.equal(response.status, 200);
    assert.match(response.headers['Content-Type'], /text\/html/);
    assert.match(response.text(), expectedTitle);
  }
});

test('SYNO chat returns a clear error when Gemini is not configured', async () => {
  await assert.rejects(
    processChatTurn({ message: 'Describe my business' }, { env: {} }),
    /Gemini is not configured.*GEMINI_API_KEY/
  );
});

test('POST /api/chat returns the Gemini configuration error as JSON', async () => {
  const server = createServer({ env: {} });
  const response = await invokeServer(server, {
    method: 'POST',
    url: '/api/chat',
    body: { message: 'Tell me about my business.' },
    headers: { 'content-type': 'application/json' },
  });
  const body = response.json();
  assert.equal(response.status, 500);
  assert.equal(body.ok, false);
  assert.match(body.error, /Gemini is not configured/);
  assert.match(body.error, /GEMINI_API_KEY/);
});

test('TTS reports a missing voice ID for the requested ElevenLabs voice', async () => {
  await assert.rejects(
    synthesizeSpeech(
      { text: 'Hello', voiceKey: 'ananya' },
      { env: { ELEVENLABS_API_KEY: 'test-key' }, fetchImpl: async () => { throw new Error('must not fetch'); } }
    ),
    /ElevenLabs voice ID is not configured for SYNO Ananya/
  );
});

test('POST /api/speak returns a clear JSON error when the ElevenLabs key is missing', async () => {
  const server = createServer({ env: {} });
  const response = await invokeServer(server, {
    method: 'POST',
    url: '/api/speak',
    headers: { 'content-type': 'application/json' },
    body: { text: 'Hello', voiceKey: 'pro' },
  });
  const body = response.json();
  assert.equal(response.status, 500);
  assert.equal(body.ok, false);
  assert.match(body.error, /ELEVENLABS_API_KEY/);
});

test('GET /admin serves a no-store protected terminal page', async () => {
  const server = createServer();
  const response = await invokeServer(server, { method: 'GET', url: '/admin' });

  assert.equal(response.status, 200);
  assert.match(response.headers['Cache-Control'], /no-store/);
  assert.match(response.text(), /ARVEN Admin Terminal/);
  assert.match(response.text(), /\/api\/admin\/logs/);
});

test('POST /api/admin/logs rejects before reading Supabase', async () => {
  let fetchCalls = 0;
  const server = createServer({
    env: {
      ADMIN_PASSWORD: 'correct-password',
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
    },
    fetchImpl: async () => {
      fetchCalls += 1;
      throw new Error('Supabase should not be queried');
    },
  });

  const response = await invokeServer(server, {
    method: 'POST',
    url: '/api/admin/logs',
    body: { password: 'wrong-password' },
  });

  assert.equal(response.status, 401);
  assert.equal(response.json().ok, false);
  assert.equal(fetchCalls, 0);
});

test('POST /api/admin/logs reads logins, purchases, and events after auth', async () => {
  const calls = [];
  const server = createServer({
    env: {
      ADMIN_PASSWORD: 'correct-password',
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
    },
    fetchImpl: async (url) => {
      calls.push(String(url));
      const table = String(url).includes('/user_logins')
        ? 'user_logins'
        : String(url).includes('/purchases')
          ? 'purchases'
          : 'events';
      const rows =
        table === 'user_logins'
          ? [{ id: 'login-1', user_id: 'user-1', email: 'owner@example.com', created_at: '2026-12-18T10:00:00Z' }]
          : table === 'purchases'
            ? [{
                id: 'purchase-1',
                customer_name: 'Asha',
                customer_phone: '+919876543210',
                item_name: 'Shop Pro',
                amount: 499,
                status: 'completed',
                created_at: '2026-12-18T11:00:00Z',
              }]
            : [{
                id: 'event-1',
                event_type: 'abandoned_cart',
                customer_name: 'Ravi',
                customer_phone: '+919999999999',
                item_name: 'Starter',
                amount: 99,
                status: 'abandoned_cart',
                created_at: '2026-12-18T12:00:00Z',
              }];
      return new Response(JSON.stringify(rows), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    },
  });

  const response = await invokeServer(server, {
    method: 'POST',
    url: '/api/admin/logs',
    body: { password: 'correct-password' },
  });

  assert.equal(response.status, 200);
  assert.equal(response.json().ok, true);
  assert.equal(calls.length, 3);
  assert.deepEqual(
    response.json().logs.map((row) => row.kind),
    ['abandoned_cart', 'checkout', 'login']
  );
});

test('POST /api/admin/approve marks a purchase approved and upgrades the user plan', async () => {
  const calls = [];
  const server = createServer({
    env: {
      ADMIN_PASSWORD: 'correct-password',
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
    },
    fetchImpl: async (url, init) => {
      calls.push({ url: String(url), init });
      if (init && init.method === 'PATCH') {
        return new Response(
          JSON.stringify([{
            id: 'purchase-1',
            user_id: 'user-123',
            item_name: 'Shop Pro',
            status: 'approved',
          }]),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify([{
          user_id: 'user-123',
          plan: 'Shop Pro',
          prompt_limit: 500,
          prompts_used: 0,
        }]),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      );
    },
  });

  const response = await invokeServer(server, {
    method: 'POST',
    url: '/api/admin/approve',
    body: { password: 'correct-password', purchase_id: 'purchase-1' },
  });

  assert.equal(response.status, 200);
  assert.equal(response.json().ok, true);
  assert.equal(response.json().purchase.status, 'approved');
  assert.equal(response.json().userPlan.prompt_limit, 500);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].init.method, 'PATCH');
  assert.match(calls[1].init.body, /"prompt_limit":500/);
  assert.match(calls[1].init.body, /"renews_at":"[^"]+"/);
});

test('POST /api/admin/approve sets lifetime VIP renewal to null', async () => {
  const calls = [];
  const server = createServer({
    env: {
      ADMIN_PASSWORD: 'correct-password',
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
    },
    fetchImpl: async (url, init) => {
      calls.push({ url: String(url), init });
      if (init && init.method === 'PATCH') {
        return new Response(
          JSON.stringify([{
            id: 'purchase-lifetime',
            user_id: 'user-lifetime',
            item_name: 'Business VIP',
            amount: 24999,
            status: 'approved',
            metadata: { billingCycle: 'Lifetime Founder Deal' },
          }]),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify([{
          user_id: 'user-lifetime',
          plan: 'Business VIP',
          prompt_limit: -1,
          prompts_used: 0,
          billing_cycle: 'lifetime',
          renews_at: null,
        }]),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      );
    },
  });

  const response = await invokeServer(server, {
    method: 'POST',
    url: '/api/admin/approve',
    body: { password: 'correct-password', purchase_id: 'purchase-lifetime' },
  });

  assert.equal(response.status, 200);
  assert.match(calls[1].init.body, /"billing_cycle":"lifetime"/);
  assert.match(calls[1].init.body, /"renews_at":null/);
});

test('POST /api/login saves a user login to Supabase', async () => {
  const calls = [];
  const mockFetch = async (url, init) => {
    calls.push({ url: String(url), init });
    return new Response(
      JSON.stringify([{ user_id: 'user-123', email: 'owner@example.com', phone: '+919876543210' }]),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  };
  const server = createServer({
    env: {
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
    },
    fetchImpl: mockFetch,
  });

  const response = await invokeServer(server, {
    method: 'POST',
    url: '/api/login',
    body: {
      user_id: 'user-123',
      email: 'owner@example.com',
      phone: '+919876543210',
    },
  });

  assert.equal(response.status, 201);
  assert.equal(response.json().ok, true);
  assert.equal(calls.length, 2);
  assert.match(calls[0].url, /\/rest\/v1\/user_logins$/);
  assert.match(calls[0].init.body, /"user_id":"user-123"/);
  assert.match(calls[1].url, /\/rest\/v1\/events$/);
  assert.match(calls[1].init.body, /"event_type":"login"/);
});

test('GET /api/auth-config exposes only the public Supabase key', async () => {
  const server = createServer({
    env: {
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_ANON_KEY: 'public-anon-key',
      SUPABASE_SERVICE_ROLE_KEY: 'secret-service-role-key',
    },
  });

  const response = await invokeServer(server, {
    method: 'GET',
    url: '/api/auth-config',
  });

  assert.equal(response.status, 200);
  assert.equal(response.json().url, 'https://example.supabase.co');
  assert.equal(response.json().anonKey, 'public-anon-key');
  assert.doesNotMatch(response.text(), /secret-service-role-key/);
});

test('POST /api/purchase saves a purchase and sends the admin WhatsApp', async () => {
  const calls = [];
  const mockFetch = async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url).includes('/rest/v1/purchases')) {
      return new Response(
        JSON.stringify([
          {
            user_id: 'user-123',
            customer_name: 'Asha',
            customer_phone: '+919876543210',
            item_name: 'Shop Pro',
            amount: 499,
            status: 'completed',
          },
        ]),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      );
    } else if (String(url).includes('/rest/v1/events')) {
      return new Response(JSON.stringify([{ event_type: 'checkout' }]), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({ messages: [{ id: 'wa-123' }] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };
  const server = createServer({
    env: {
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
      WHATSAPP_PHONE_NUMBER_ID: 'phone-number-id',
      WHATSAPP_ACCESS_TOKEN: 'access-token',
      WHATSAPP_ADMIN_NUMBER: '+919999999999',
    },
    fetchImpl: mockFetch,
  });

  const response = await invokeServer(server, {
    method: 'POST',
    url: '/api/purchase',
    body: {
      user_id: 'user-123',
      customer_name: 'Asha',
      customer_phone: '+919876543210',
      item_name: 'Shop Pro',
      amount: 499,
      status: 'completed',
      billingCycle: 'Monthly',
    },
  });

  assert.equal(response.status, 201);
  assert.equal(response.json().ok, true);
  assert.equal(response.json().whatsapp.sent, true);
  assert.equal(calls.length, 3);
  assert.match(calls[0].url, /\/rest\/v1\/purchases$/);
  assert.match(calls[0].init.body, /"billingCycle":"Monthly"/);
  assert.match(calls[1].url, /phone-number-id\/messages$/);
  assert.match(calls[1].init.body, /"to":"919999999999"/);
  assert.match(calls[2].url, /\/rest\/v1\/events$/);
});

test('POST /api/user-plan creates or reads a Supabase plan', async () => {
  const calls = [];
  const server = createServer({
    env: {
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
    },
    fetchImpl: async (url, init) => {
      calls.push({ url: String(url), init });
      if (init && init.method === 'POST') {
        return new Response(
          JSON.stringify([{ user_id: 'user-123', plan: 'free', prompt_limit: 10, prompts_used: 0 }]),
          { status: 201, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response('[]', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    },
  });

  const response = await invokeServer(server, {
    method: 'POST',
    url: '/api/user-plan',
    body: { user_id: 'user-123', email: 'owner@example.com' },
  });

  assert.equal(response.status, 200);
  assert.equal(response.json().promptLimit, 10);
  assert.equal(response.json().renewsAt, null);
  assert.equal(calls.length, 2);
});

test('POST /api/cancel-plan resets the user to free and logs cancellation', async () => {
  const calls = [];
  const server = createServer({
    env: {
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
    },
    fetchImpl: async (url, init) => {
      calls.push({ url: String(url), init });
      if (String(url).includes('/rest/v1/user_plans')) {
        return new Response(
          JSON.stringify([{
            user_id: 'user-123',
            plan: 'free',
            prompt_limit: 10,
            prompts_used: 0,
            billing_cycle: null,
            renews_at: null,
          }]),
          { status: 201, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify([{ event_type: 'plan_cancelled' }]),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      );
    },
  });

  const response = await invokeServer(server, {
    method: 'POST',
    url: '/api/cancel-plan',
    body: {
      user_id: 'user-123',
      email: 'owner@example.com',
      customer_name: 'Asha',
      customer_phone: '+919876543210',
      plan: 'Business VIP',
    },
  });

  assert.equal(response.status, 200);
  assert.equal(response.json().plan.plan, 'free');
  assert.equal(response.json().eventStorage.ok, true);
  assert.equal(calls.length, 2);
  assert.match(calls[0].init.body, /"plan":"free"/);
  assert.match(calls[0].init.body, /"renews_at":null/);
  assert.match(calls[1].init.body, /"event_type":"plan_cancelled"/);
});

test('POST /api/cart preserves hardware prebook event type', async () => {
  let requestedBody;
  const server = createServer({
    env: {
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
    },
    fetchImpl: async (url, init) => {
      requestedBody = JSON.parse(init.body)[0];
      return new Response(
        JSON.stringify([{ id: 'event-1', event_type: 'hardware_prebook' }]),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      );
    },
  });

  const response = await invokeServer(server, {
    method: 'POST',
    url: '/api/cart',
    body: {
      event_type: 'hardware_prebook',
      user_id: 'user-123',
      item_name: 'ARVEN Hardware Prebook',
      amount: 499,
    },
  });

  assert.equal(response.status, 201);
  assert.equal(requestedBody.event_type, 'hardware_prebook');
  assert.equal(requestedBody.status, 'prebook');
});

test('POST /api/chat rejects a user who reached their Supabase prompt limit', async () => {
  const calls = [];
  const server = createServer({
    env: {
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
    },
    fetchImpl: async (url, init) => {
      calls.push({ url: String(url), init });
      return new Response(
        JSON.stringify({
          ok: false,
          error: 'Prompt limit reached (10). Upgrade your plan to continue.',
          promptsRemaining: 0,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    },
  });

  const response = await invokeServer(server, {
    method: 'POST',
    url: '/api/chat',
    body: { user_id: 'user-123', message: 'Aaj ka hisaab' },
  });

  assert.equal(response.status, 429);
  assert.match(response.json().error, /Prompt limit reached/);
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /\/rest\/v1\/rpc\/consume_user_prompt$/);
  assert.match(calls[0].init.body, /"p_user_id":"user-123"/);
});

test('notification summaries include account and abandoned-checkout details', () => {
  const signup = buildNotificationSummary({
    eventType: 'signup',
    ownerName: 'Asha',
    shopName: 'Asha Stores',
    phone: '+919876543210',
    timestamp: '2025-03-08T10:00:00.000Z',
  });
  assert.match(signup, /Welcome \/ Account Created/);
  assert.match(signup, /Asha Stores/);
  assert.match(signup, /2025-03-08T10:00:00.000Z/);

  const abandoned = buildNotificationSummary({
    eventType: 'abandoned_cart',
    ownerName: 'Asha',
    shopName: 'Asha Stores',
    phone: '+919876543210',
    plan: 'Shop Pro',
    billingCycle: 'Monthly',
    totalInr: 499,
  });
  assert.match(abandoned, /Checkout Reminder/);
  assert.match(abandoned, /Shop Pro \(Monthly\)/);
  assert.match(abandoned, /₹499/);
});

test('account notification prefers the validated account number and returns a wa.me preview', async () => {
  const envKeys = [
    'ALERT_WHATSAPP_TO',
    'WHATSAPP_PHONE_NUMBER_ID',
    'WHATSAPP_ACCESS_TOKEN',
    'ALERT_GMAIL_USER',
    'ALERT_GMAIL_APP_PASSWORD',
    'ALERT_GMAIL_TO',
  ];
  const previous = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
  Object.assign(process.env, {
    ALERT_WHATSAPP_TO: '+919111111111',
    WHATSAPP_PHONE_NUMBER_ID: 'test-phone-id',
    WHATSAPP_ACCESS_TOKEN: 'test-token',
  });
  delete process.env.ALERT_GMAIL_USER;
  delete process.env.ALERT_GMAIL_APP_PASSWORD;
  delete process.env.ALERT_GMAIL_TO;

  let cloudPayload;
  try {
    const notification = await sendNotifications(
      {
        eventType: 'login',
        name: 'Asha',
        phone: '+919876543210',
        timestamp: '2025-03-08T10:00:00.000Z',
      },
      {
        fetchImpl: async (_url, init) => {
          cloudPayload = JSON.parse(init.body);
          return new Response('{}', { status: 200 });
        },
      }
    );
    assert.equal(notification.whatsappCloud.sent, true);
    assert.equal(notification.whatsappCloud.to, '+919876543210');
    assert.equal(cloudPayload.to, '919876543210');
    assert.match(notification.whatsappUrl, /^https:\/\/wa\.me\/919876543210\?text=/);
  } finally {
    envKeys.forEach((key) => {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    });
  }
});

test('notification preferences fall back locally and validate contacts when Supabase is not configured', async () => {
  const server = createServer({ env: {} });
  const accountKey = '2d9c7e21-27c4-4d53-ae3d-769bc276b199';
  const getResponse = await invokeServer(server, {
    method: 'GET',
    url: `/api/preferences?account=${accountKey}`,
  });
  assert.equal(getResponse.status, 200);
  assert.equal(getResponse.json().storage, 'local');
  assert.equal(getResponse.json().preferences, null);
  assert.equal(getResponse.json().ok, true);

  const preferences = {
    whatsappEnabled: true,
    emailEnabled: false,
    onAccount: true,
    onPurchase: true,
    onAbandonedCart: false,
    whatsappPhone: '9876543210',
    emailAddress: '',
  };
  assert.equal(typeof handler, 'function');

  for (const method of ['POST', 'PUT', 'PATCH']) {
    const response = await invokeServer(server, {
      method,
      url: '/api/preferences',
      body: { accountKey, preferences },
    });
    assert.equal(response.status, 200, `${method} should save alert preferences`);
    assert.equal(response.headers['Content-Type'], 'application/json; charset=utf-8');
    assert.equal(response.json().ok, true);
    assert.equal(response.json().preferences.whatsappPhone, '+919876543210');
  }

  const invalid = await invokeServer(server, {
    method: 'POST',
    url: '/api/preferences',
    body: { accountKey: '+911234567890', preferences },
  });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.headers['Content-Type'], 'application/json; charset=utf-8');
});

test('direct SPA refresh paths serve the app document', async () => {
  const server = createServer();
  for (const route of ['/', '/synoai', '/studio', '/analytics', '/shop', '/cart']) {
    const response = await invokeServer(server, { method: 'GET', url: route });
    assert.equal(response.status, 200, `${route} should serve index.html`);
    assert.match(response.headers['Content-Type'], /^text\/html/);
    assert.match(response.text(), /data-page="synoai"/);
    assert.match(response.text(), /data-page="shared"/);
    assert.match(response.text(), /routeByPath/);
  }
});

test('auth callback route serves the PKCE exchange page', async () => {
  const server = createServer();
  const response = await invokeServer(server, {
    method: 'GET',
    url: '/auth/callback',
  });

  assert.equal(response.status, 200);
  assert.match(response.text(), /exchangeCodeForSession/);
  assert.match(response.text(), /\/api\/user-plan/);
});

test('notification preferences upsert through Supabase without storing account contact as the key', async () => {
  let requestedUrl;
  let requestedInit;
  const result = await saveNotificationPreferences(
    '2d9c7e21-27c4-4d53-ae3d-769bc276b199',
    {
      whatsappEnabled: false,
      emailEnabled: true,
      onAccount: true,
      onPurchase: false,
      onAbandonedCart: true,
      whatsappPhone: '9876543210',
      emailAddress: 'owner@shop.in',
    },
    {
      env: {
        SUPABASE_URL: 'https://example.supabase.co',
        SUPABASE_SERVICE_ROLE_KEY: 'test-service-role-key',
      },
      fetchImpl: async (url, init) => {
        requestedUrl = String(url);
        requestedInit = init;
        return { ok: true, text: async () => '' };
      },
    }
  );
  assert.equal(result.storage, 'supabase');
  assert.match(requestedUrl, /rest\/v1\/notification_preferences/);
  assert.doesNotMatch(requestedUrl, /9876543210/);
  assert.equal(requestedInit.method, 'POST');
  assert.match(requestedInit.headers.Authorization, /^Bearer test-service-role-key$/);
  assert.equal(JSON.parse(requestedInit.body)[0].preferences.emailAddress, 'owner@shop.in');
});

test('/api/notify honors selected alert channels and routes Gmail to the saved account address', async () => {
  const keys = [
    'ALERT_GMAIL_USER',
    'ALERT_GMAIL_APP_PASSWORD',
    'ALERT_GMAIL_TO',
    'WHATSAPP_PHONE_NUMBER_ID',
    'WHATSAPP_ACCESS_TOKEN',
  ];
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  process.env.ALERT_GMAIL_USER = 'arven@example.test';
  process.env.ALERT_GMAIL_APP_PASSWORD = 'test-password';
  delete process.env.ALERT_GMAIL_TO;
  delete process.env.WHATSAPP_PHONE_NUMBER_ID;
  delete process.env.WHATSAPP_ACCESS_TOKEN;

  let mail;
  try {
    const disabled = await sendNotifications(
      { eventType: 'login', channels: { whatsapp: false, email: false } },
      { fetchImpl: async () => { throw new Error('disabled channels must not send'); } }
    );
    assert.equal(disabled.gmail.sent, false);
    assert.match(disabled.gmail.reason, /disabled/i);

    const emailOnly = await sendNotifications(
      {
        eventType: 'login',
        email: 'owner@shop.in',
        channels: { whatsapp: false, email: true },
      },
      {
        fetchImpl: async () => { throw new Error('WhatsApp is disabled'); },
        nodemailerLib: {
          createTransport: () => ({
            sendMail: async (message) => {
              mail = message;
              return { messageId: 'message-1' };
            },
          }),
        },
      }
    );
    assert.equal(emailOnly.gmail.sent, true);
    assert.equal(mail.to, 'owner@shop.in');
  } finally {
    keys.forEach((key) => {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    });
  }
});

test('buildGeminiContents builds multi-turn history and inlineData for audio', () => {
  const contents = buildGeminiContents({
    audioBase64: 'SGVsbG8=',
    mimeType: 'audio/webm;codecs=opus',
    history: [
      { role: 'user', text: 'Aaj ka cash kitna hai?' },
      { role: 'model', text: 'Cash ₹12,400 hai.' },
    ],
  });

  assert.equal(contents.length, 3);
  assert.equal(contents[0].role, 'user');
  assert.equal(contents[1].role, 'model');
  assert.equal(contents[2].parts[0].inlineData.mimeType, 'audio/webm');
  assert.equal(contents[2].parts[0].inlineData.data, 'SGVsbG8=');
});

test('processChatTurn handles general questions and returns real unscripted JSON', async () => {
  let capturedParams = null;
  const mockClient = {
    models: {
      generateContent: async (params) => {
        capturedParams = params;
        return {
          text: JSON.stringify({
            transcript: '15 kg basmati at 92 rupees plus 5% GST kitna hua?',
            reply: '15 kg × ₹92 = ₹1,380. Adding 5% GST (₹69) brings the total bill to ₹1,449.',
            spokenSummary: '15 kilo basmati plus 5 percent GST comes to 1,449 rupees total.',
            languageDetected: 'Hinglish',
            cardType: 'chat',
            cardData: null,
          }),
        };
      },
    },
  };

  const result = await processChatTurn(
    {
      message: '15 kg basmati at 92 rupees plus 5% GST kitna hua?',
      history: [],
    },
    { client: mockClient }
  );

  assert.equal(capturedParams.model, 'gemini-3.5-flash-lite');
  assert.equal(capturedParams.config.responseMimeType, 'application/json');
  assert.equal(result.cardType, 'chat');
  assert.match(result.reply, /1,449/);
});

test('normalizeChatResponse gracefully falls back if model returns plain text', () => {
  const res = normalizeChatResponse('Total is 500 rupees.', 'Check total');
  assert.equal(res.cardType, 'chat');
  assert.equal(res.reply, 'Total is 500 rupees.');
  assert.equal(res.transcript, 'Check total');
});

test('ElevenLabs synthesizeSpeech resolves all 4 voices and sends xi-api-key + eleven_flash_v2_5', async () => {
  const prevEnv = {
    ELEVENLABS_API_KEY: process.env.ELEVENLABS_API_KEY,
    ELEVENLABS_VOICE_PRO: process.env.ELEVENLABS_VOICE_PRO,
    ELEVENLABS_VOICE_TARA: process.env.ELEVENLABS_VOICE_TARA,
    ELEVENLABS_VOICE_KABIR: process.env.ELEVENLABS_VOICE_KABIR,
    ELEVENLABS_VOICE_ANANYA: process.env.ELEVENLABS_VOICE_ANANYA,
  };

  process.env.ELEVENLABS_API_KEY = 'test-el-key';
  process.env.ELEVENLABS_VOICE_PRO = 'voice-pro-id';
  process.env.ELEVENLABS_VOICE_TARA = 'voice-tara-id';
  process.env.ELEVENLABS_VOICE_KABIR = 'voice-kabir-id';
  process.env.ELEVENLABS_VOICE_ANANYA = 'voice-ananya-id';

  try {
    assert.equal(resolveVoice('pro').voiceId, 'voice-pro-id');
    assert.equal(resolveVoice('tara').voiceId, 'voice-tara-id');
    assert.equal(resolveVoice('kabir').voiceId, 'voice-kabir-id');
    assert.equal(resolveVoice('ananya').voiceId, 'voice-ananya-id');

    let fetchedUrl = '';
    let fetchedInit = null;
    const mockFetch = async (url, init) => {
      fetchedUrl = url;
      fetchedInit = init;
      return new Response(Buffer.from('MP3DATA'), {
        status: 200,
        headers: { 'content-type': 'audio/mpeg' },
      });
    };

    const result = await synthesizeSpeech(
      { text: 'Namaste **Ramesh** ji!', voiceKey: 'tara' },
      { fetchImpl: mockFetch }
    );

    assert.equal(fetchedUrl, 'https://api.elevenlabs.io/v1/text-to-speech/voice-tara-id');
    assert.equal(fetchedInit.headers['xi-api-key'], 'test-el-key');
    const sentPayload = JSON.parse(fetchedInit.body);
    assert.equal(sentPayload.model_id, 'eleven_flash_v2_5');
    assert.equal(sentPayload.text, 'Namaste Ramesh ji!');
    assert.equal(result.audioBuffer.toString('utf8'), 'MP3DATA');
  } finally {
    Object.assign(process.env, prevEnv);
  }
});

test('HTTP /api/chat supports JSON text & FormData audio/webm and /api/speak returns MP3', async () => {
  const capturedCalls = [];
  const mockClient = {
    models: {
      generateContent: async (params) => {
        capturedCalls.push(params);
        return {
          text: JSON.stringify({
            transcript: 'Aaj ka revenue batao',
            reply: 'Aaj total bikri ₹28,450 rahi.',
            spokenSummary: 'Aaj total bikri 28,450 rupees rahi.',
            languageDetected: 'Hinglish',
            cardType: 'chat',
            cardData: null,
          }),
        };
      },
    },
  };

  const mockFetch = async () =>
    new Response(Buffer.from('ID3_FAKE_MP3'), {
      status: 200,
      headers: { 'content-type': 'audio/mpeg' },
    });

  const prevElKey = process.env.ELEVENLABS_API_KEY;
  const prevKabir = process.env.ELEVENLABS_VOICE_KABIR;
  process.env.ELEVENLABS_API_KEY = 'test-el-key';
  process.env.ELEVENLABS_VOICE_KABIR = 'kabir-voice-id';

  const server = createServer({ client: mockClient, fetchImpl: mockFetch });

  try {
    // 1. UI check for 4-voice selector
    const htmlRes = await invokeServer(server, { method: 'GET', url: '/' });
    assert.equal(htmlRes.status, 200);
    const html = htmlRes.text();
    for (const route of ['/synoai', '/studio', '/analytics', '/shop', '/cart']) {
      const routeRes = await invokeServer(server, { method: 'GET', url: route });
      assert.equal(routeRes.status, 200, `${route} should serve the SPA shell`);
      assert.match(routeRes.text(), /data-page="synoai"/);
    }
    assert.match(html, /href="\/studio"/);
    assert.match(html, /href="\/analytics"/);
    assert.match(html, /href="\/shop"/);
    const homePageMarkup = html.slice(0, html.indexOf('<section id="syno-ai"'));
    assert.doesNotMatch(homePageMarkup, /QUICK-TRIGGER COMMANDS/);
    assert.doesNotMatch(homePageMarkup, /Hands-Free Shop Mode/);
    assert.doesNotMatch(homePageMarkup, /Type or tap mic:/);
    assert.match(html, /SYNO Pro/);
    assert.match(html, /SYNO Tara/);
    assert.match(html, /SYNO Kabir/);
    assert.match(html, /SYNO Ananya/);

    // 2. /api/chat JSON text + history
    const textChatRes = await invokeServer(server, {
      method: 'POST',
      url: '/api/chat',
      headers: { 'content-type': 'application/json' },
      body: {
        message: 'Aaj ka revenue batao',
        history: [{ role: 'user', text: 'Hi' }],
      },
    });
    assert.equal(textChatRes.status, 200);
    const textJson = textChatRes.json();
    assert.equal(textJson.ok, true);
    assert.equal(textJson.model, 'gemini-3.5-flash-lite');
    assert.equal(textJson.reply, 'Aaj total bikri ₹28,450 rahi.');

    // 3. /api/chat FormData audio/webm
    const form = new FormData();
    form.append('audio', new Blob([Buffer.from('WEBM_AUDIO_BYTES')], { type: 'audio/webm' }), 'voice.webm');
    form.append('history', JSON.stringify([{ role: 'user', text: 'Namaste' }]));
    const formReq = new Request('http://localhost/api/chat', { method: 'POST', body: form });
    const rawMultipart = Buffer.from(await formReq.arrayBuffer());

    const audioChatRes = await invokeServer(server, {
      method: 'POST',
      url: '/api/chat',
      headers: { 'content-type': formReq.headers.get('content-type') },
      body: rawMultipart,
    });
    assert.equal(audioChatRes.status, 200);
    const audioJson = audioChatRes.json();
    assert.equal(audioJson.ok, true);
    const audioCall = capturedCalls[1];
    const lastUserMsg = audioCall.contents[audioCall.contents.length - 1];
    assert.equal(lastUserMsg.parts[0].inlineData.mimeType, 'audio/webm');
    assert.equal(
      lastUserMsg.parts[0].inlineData.data,
      Buffer.from('WEBM_AUDIO_BYTES').toString('base64')
    );

    // 4. /api/speak returns MP3
    const speakRes = await invokeServer(server, {
      method: 'POST',
      url: '/api/speak',
      headers: { 'content-type': 'application/json' },
      body: { text: 'Aaj total bikri 28,450 rupees rahi.', voiceKey: 'kabir' },
    });
    assert.equal(speakRes.status, 200);
    assert.equal(speakRes.headers['Content-Type'], 'audio/mpeg');
    assert.equal(speakRes.buffer().toString('utf8'), 'ID3_FAKE_MP3');

    // 5. Landing sections, Auth, Checkout & Hardware Store rendered + /validators.js served
    assert.match(html, /HOW IT WORKS/);
    assert.match(html, /SYNO Hardware — Coming Soon/);
    assert.match(html, /Continue as Guest/);
    assert.match(html, /Business Category/);
    assert.match(html, /Order Reference ID/);

    const validatorsRes = await invokeServer(server, { method: 'GET', url: '/validators.js' });
    assert.equal(validatorsRes.status, 200);
    assert.match(validatorsRes.text(), /validateIndianMobile/);
  } finally {
    process.env.ELEVENLABS_API_KEY = prevElKey;
    process.env.ELEVENLABS_VOICE_KABIR = prevKabir;
  }
});

test('Strict Indian mobile, name, location, and waitlist contact validators', () => {
  // Reject junk inputs
  assert.equal(validateIndianMobile('3432432').valid, false);
  assert.equal(validateIndianMobile('1234567890').valid, false);
  assert.equal(validateIndianMobile('5555555555').valid, false);
  assert.equal(validateIndianMobile('9999999999').valid, false);
  assert.equal(validateIndianMobile('98765abc10').valid, false);

  // Accept & normalize valid Indian mobile numbers
  assert.deepEqual(validateIndianMobile('9876543210'), {
    valid: true,
    normalized: '+919876543210',
    digits10: '9876543210',
    error: '',
  });
  assert.equal(validateIndianMobile('+91 98765-43210').normalized, '+919876543210');
  assert.equal(validateIndianMobile('09876543210').normalized, '+919876543210');
  assert.equal(validateIndianMobile('91 70123 45678').normalized, '+917012345678');

  // Name & Shop validations
  assert.equal(validatePersonOrShopName('3432432', 'Shop Name').valid, false);
  assert.equal(validatePersonOrShopName('A', 'Owner Name').valid, false);
  assert.equal(validatePersonOrShopName('  ', 'Owner Name').valid, false);
  assert.equal(validatePersonOrShopName('Gupta Kirana Store', 'Shop Name').valid, true);

  // Location & pincode
  assert.equal(validateLocation('012345').valid, false);
  assert.equal(validateLocation('452001').valid, true);
  assert.equal(validateLocation('Indore, MP').valid, true);

  // Hardware waitlist mobile-or-email
  assert.equal(validateMobileOrEmail('3432432').valid, false);
  assert.equal(validateMobileOrEmail('owner@kirana.in').kind, 'email');
  assert.equal(validateMobileOrEmail('8812345678').value, '+918812345678');
});
