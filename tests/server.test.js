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
  for (const route of ['/', '/synoai', '/analytics', '/shop']) {
    const response = await invokeServer(server, { method: 'GET', url: route });
    assert.equal(response.status, 200, `${route} should serve index.html`);
    assert.match(response.headers['Content-Type'], /^text\/html/);
    assert.match(response.text(), /data-page="synoai"/);
  }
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
    for (const route of ['/synoai', '/analytics', '/shop']) {
      const routeRes = await invokeServer(server, { method: 'GET', url: route });
      assert.equal(routeRes.status, 200, `${route} should serve the SPA shell`);
      assert.match(routeRes.text(), /data-page="synoai"/);
    }
    assert.match(html, /href="\/synoai"/);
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
