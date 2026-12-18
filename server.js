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
      history,
      audioBase64,
      mimeType,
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
    history: Array.isArray(body.history) ? body.history : [],
    audioBase64,
    mimeType,
  };
}

function serveStaticFile(reqPath, res) {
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
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
}

function createRequestHandler(options = {}) {
  return async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    if (req.method === 'GET' && pathname === '/api/health') {
      const voices = getVoiceRegistry();
      sendJson(res, 200, {
        ok: true,
        brand: 'A.R.V.E.N',
        engine: 'SYNO AI',
        model: GEMINI_MODEL,
        ttsModel: ELEVENLABS_MODEL_ID,
        geminiConfigured: Boolean(
          (process.env.GEMINI_API_KEY || process.env.GEMINI || '').trim()
        ),
        elevenLabsConfigured: Boolean(
          (process.env.ELEVENLABS_API_KEY || process.env.ELEVENLAB || '').trim()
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
        const result = await processChatTurn(input, options);
        sendJson(res, 200, {
          ok: true,
          model: GEMINI_MODEL,
          ...result,
        });
      } catch (err) {
        const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
        sendJson(res, status, {
          ok: false,
          error: err && err.message ? err.message : 'Unable to process chat request.',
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
          options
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
          error: err && err.message ? err.message : 'Unable to synthesize speech.',
        });
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/notify') {
      try {
        const rawBuffer = await readRawBody(req, 128 * 1024);
        const body = rawBuffer.length ? JSON.parse(rawBuffer.toString('utf8')) : {};
        const result = await sendNotifications(body, options);
        sendJson(res, 200, result);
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
      if (['/', '/synoai', '/analytics', '/shop'].includes(pathname)) {
        serveStaticFile('/index.html', res);
      } else {
        serveStaticFile(pathname, res);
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

module.exports = {
  createServer,
  handler: createRequestHandler(),
};
