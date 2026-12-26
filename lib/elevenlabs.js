const ELEVENLABS_MODEL_ID = 'eleven_flash_v2_5';

function getVoiceRegistry(env = process.env) {
  return {
    pro: {
      key: 'pro',
      label: 'SYNO Pro',
      voiceId: (env.ELEVENLABS_VOICE_PRO || '').trim(),
    },
    tara: {
      key: 'tara',
      label: 'SYNO Tara',
      voiceId: (env.ELEVENLABS_VOICE_TARA || '').trim(),
    },
    kabir: {
      key: 'kabir',
      label: 'SYNO Kabir',
      voiceId: (env.ELEVENLABS_VOICE_KABIR || '').trim(),
    },
    ananya: {
      key: 'ananya',
      label: 'SYNO Ananya',
      voiceId: (env.ELEVENLABS_VOICE_ANANYA || '').trim(),
    },
  };
}

function resolveVoice(voiceKey) {
  const registry = getVoiceRegistry();
  const normalized = String(voiceKey || 'pro')
    .trim()
    .toLowerCase()
    .replace(/^syno[\s_-]+/, '');

  if (registry[normalized]) {
    return registry[normalized];
  }
  return registry.pro;
}

function cleanTextForSpeech(text) {
  return String(text || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1800);
}

/**
 * Synthesize speech using ElevenLabs Flash v2.5.
 * @param {{ text: string, voiceKey?: string }} input
 * @param {{ fetchImpl?: typeof fetch }} [options]
 * @returns {Promise<{ audioBuffer: Buffer, contentType: string, voiceKey: string, voiceLabel: string }>}
 */
async function synthesizeSpeech({ text, voiceKey }, options = {}) {
  const env = options.env || process.env;
  const apiKey = (env.ELEVENLABS_API_KEY || env.ELEVENLAB || '').trim();
  if (!apiKey) {
    const err = new Error('ElevenLabs is not configured. Set ELEVENLABS_API_KEY (or ELEVENLAB) in the server environment.');
    err.statusCode = 500;
    throw err;
  }

  const voice = getVoiceRegistry(env)[resolveVoice(voiceKey).key];
  if (!voice.voiceId) {
    const err = new Error(`ElevenLabs voice ID is not configured for ${voice.label}.`);
    err.statusCode = 500;
    throw err;
  }

  const ttsText = cleanTextForSpeech(text);
  if (!ttsText) {
    const err = new Error('Text for speech synthesis cannot be empty.');
    err.statusCode = 400;
    throw err;
  }

  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const endpoint = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice.voiceId)}`;

  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text: ttsText,
      model_id: ELEVENLABS_MODEL_ID,
      voice_settings: {
        stability: 0.45,
        similarity_boost: 0.78,
      },
    }),
  });

  if (!response.ok) {
    let detail = `ElevenLabs API error (${response.status})`;
    try {
      const errBody = await response.text();
      if (errBody) {
        detail = `${detail}: ${errBody.slice(0, 240)}`;
      }
    } catch {
      // ignore body read failures
    }
    const err = new Error(detail);
    err.statusCode = response.status >= 400 && response.status < 600 ? response.status : 502;
    throw err;
  }

  const arrayBuffer = await response.arrayBuffer();
  return {
    audioBuffer: Buffer.from(arrayBuffer),
    contentType: response.headers.get('content-type') || 'audio/mpeg',
    voiceKey: voice.key,
    voiceLabel: voice.label,
  };
}

module.exports = {
  ELEVENLABS_MODEL_ID,
  getVoiceRegistry,
  resolveVoice,
  cleanTextForSpeech,
  synthesizeSpeech,
};
