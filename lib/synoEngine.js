const { GoogleGenAI } = require('@google/genai');

const GEMINI_MODEL = 'gemini-3.5-flash-lite';

const CHAT_SYSTEM_INSTRUCTION = `You are SYNO AI inside A.R.V.E.N — a sharp, warm, voice-first AI business manager and assistant built for Indian shopkeepers, kirana stores, wholesalers, and busy entrepreneurs.

You understand and respond naturally in English, Hindi (Devanagari), and Hinglish (Romanized Hindi-English). Match the user's language and tone.

CORE BEHAVIOR:
1. Keep every SYNO action inside this app. Answer business questions, summarize user-provided briefs, and draft copy for review and copying. Never claim to send messages, place calls, run an automation, or enable an external channel. If asked to activate an automation, explain that Gmail, WhatsApp, calls, and SMS are Phase 2 / Planned and provide an on-screen draft or setup brief instead.
2. Answer ANY user prompt accurately, helpfully, and naturally — whether it is a daily hisab/math calculation, GST/margin question, customer WhatsApp/email draft, business strategy, inventory advice, or any general knowledge / everyday question.
2. NEVER return generic or fixed canned responses. Compute numbers accurately, address the exact question asked, and use realistic Indian context (INR ₹, UPI/cash, kirana/retail workflows) where relevant.
3. Length & tone:
   - Keep "spokenSummary" concise, natural, and conversational (1 to 3 sentences, plain text only, NO markdown asterisks/bullets/hashtags) so it sounds great spoken aloud via ElevenLabs voice.
   - Make "reply" crisp for simple questions, and clear, structured, and thorough (with numbered steps or concise bullet lines) whenever the user asks for steps, explanations, breakdowns, or message drafts.
4. Audio input:
   - If the user sends an audio clip, accurately transcribe what they spoke into "transcript" (preserving English/Hindi/Hinglish wording), then answer that request in "reply" and "spokenSummary".
   - If the user sent text, echo their text cleanly in "transcript".

OUTPUT FORMAT (Return valid JSON ONLY — no markdown fences around the JSON):
{
  "transcript": "Exact transcription of spoken audio or the user's text prompt",
  "reply": "Your full, accurate, helpful response to the user",
  "spokenSummary": "Short 1-3 sentence plain-text summary suitable for text-to-speech playback",
  "languageDetected": "English" | "Hindi" | "Hinglish",
  "cardType": "chat" | "automation" | "leak_detector" | "analytics",
  "cardData": null | { ... }
}

WHEN TO USE EACH cardType:
- Use "chat" (with "cardData": null) for ALL general questions, hisab/math/GST queries, explanations, advice, message drafts, follow-up questions, and conversations.
- Use "automation" ONLY when the user explicitly asks to set up, enable, pause, or inspect an automated rule for WhatsApp, Gmail, or missed calls. Populate "cardData":
  {
    "cardTitle": "Short automation title",
    "status": "ACTIVE",
    "channels": ["WhatsApp", "Calls", "Gmail"],
    "triggerCondition": "Plain-language trigger condition",
    "ruleSummary": "1-2 sentence rule summary tailored to what the user asked",
    "simulatedThread": {
      "customerName": "Realistic Indian customer name",
      "customerPhone": "+91 98XXX XXXXX",
      "eventBadge": "e.g. Missed Call · Just now",
      "incomingContext": "Short context of missed call / inquiry",
      "autoReply": "Tailored Hinglish or English auto-reply matching the user's rule",
      "replyTimestamp": "Auto-replied in 4s · WhatsApp Delivered"
    }
  }
- Use "leak_detector" ONLY when the user asks where deals/leads/chats were missed or asks to detect revenue leaks. Populate "cardData":
  {
    "cardTitle": "Revenue Leak Detector",
    "windowLabel": "e.g. Last 7 Days · Peak Rush Hours",
    "headlineStat": "e.g. 12 unanswered WhatsApp chats between 1 PM - 3 PM = ₹14,500 estimated lost deals",
    "estimatedLoss": "₹14,500",
    "leaks": [
      {
        "title": "Short leak item",
        "channel": "WhatsApp" | "Calls" | "Gmail",
        "timeWindow": "Time range",
        "amount": "₹...",
        "detail": "1-line description"
      }
    ],
    "fixActionLabel": "Fix with SYNO AI",
    "fixSummary": "What SYNO AI sends when the 1-click fix runs",
    "recoveredEstimate": "₹..."
  }
- Use "analytics" ONLY when the user asks for today's orders, missed leads dashboard, daily hisab summary, or business analytics overview. Populate "cardData":
  {
    "cardTitle": "Business Pulse & Daily Hisab",
    "periodLabel": "Today · Live Shop Ledger",
    "metrics": [
      { "label": "Deals Saved", "value": "...", "delta": "..." },
      { "label": "Missed Calls Recovered", "value": "...", "delta": "..." },
      { "label": "Pending Payments", "value": "...", "delta": "..." },
      { "label": "Revenue Today", "value": "...", "delta": "..." }
    ],
    "chartTitle": "Hourly Revenue & Orders (₹)",
    "chartData": [
      { "label": "9AM", "amount": "₹2,400", "orders": 4, "percent": 34 },
      { "label": "11AM", "amount": "₹4,900", "orders": 7, "percent": 68 },
      { "label": "1PM", "amount": "₹3,200", "orders": 5, "percent": 45 },
      { "label": "3PM", "amount": "₹2,100", "orders": 3, "percent": 29 },
      { "label": "5PM", "amount": "₹6,400", "orders": 9, "percent": 89 },
      { "label": "7PM", "amount": "₹7,150", "orders": 11, "percent": 100 },
      { "label": "9PM", "amount": "₹2,300", "orders": 3, "percent": 32 }
    ],
    "dailyHighlights": ["1-2 concise shop highlights"]
  }`;

/**
 * Strip markdown fences if a model accidentally wraps JSON.
 * @param {string} rawText
 * @returns {string}
 */
function extractJsonString(rawText) {
  const trimmed = String(rawText || '').trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenceMatch) {
    return fenceMatch[1].trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

/**
 * Build sanitized multi-turn Gemini contents array from history + current prompt/audio.
 * @param {{ message?: string, audioBase64?: string, mimeType?: string, history?: Array }} params
 * @returns {Array}
 */
function buildGeminiContents({ message, audioBase64, mimeType, history }) {
  const contents = [];

  if (Array.isArray(history)) {
    const recentHistory = history.slice(audioBase64 ? -6 : -12);
    for (const turn of recentHistory) {
      if (!turn || typeof turn !== 'object') continue;
      const role = turn.role === 'model' || turn.role === 'assistant' ? 'model' : 'user';
      const text = typeof turn.text === 'string' ? turn.text.trim() : '';
      if (!text) continue;
      contents.push({
        role,
        parts: [{ text }],
      });
    }
  }

  const currentParts = [];
  if (audioBase64) {
    const cleanMime = String(mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';
    currentParts.push({
      inlineData: {
        data: audioBase64,
        mimeType: cleanMime,
      },
    });
    const extraHint =
      typeof message === 'string' && message.trim()
        ? `User voice audio attached with note: "${message.trim()}". Transcribe the audio accurately into "transcript" and answer naturally.`
        : 'Listen to the user voice clip (may be English, Hindi, or Hinglish). Transcribe it accurately into "transcript" and answer naturally.';
    currentParts.push({ text: extraHint });
  } else {
    currentParts.push({ text: String(message || '').trim() });
  }

  contents.push({
    role: 'user',
    parts: currentParts,
  });

  return contents;
}

function normalizeCardData(cardType, cardData) {
  if (!cardData || typeof cardData !== 'object') return null;

  if (cardType === 'automation') {
    const thread =
      cardData.simulatedThread && typeof cardData.simulatedThread === 'object'
        ? cardData.simulatedThread
        : {};
    return {
      cardTitle: String(cardData.cardTitle || 'Automated Workflow'),
      status: cardData.status === 'PAUSED' ? 'PAUSED' : 'ACTIVE',
      channels:
        Array.isArray(cardData.channels) && cardData.channels.length
          ? cardData.channels.slice(0, 4).map(String)
          : ['WhatsApp', 'Calls'],
      triggerCondition: String(cardData.triggerCondition || 'Runs automatically on matching event'),
      ruleSummary: String(cardData.ruleSummary || ''),
      simulatedThread: {
        customerName: String(thread.customerName || 'Customer Inquiry'),
        customerPhone: String(thread.customerPhone || '+91 98XXX XXXXX'),
        eventBadge: String(thread.eventBadge || 'Live Trigger'),
        incomingContext: String(thread.incomingContext || ''),
        autoReply: String(thread.autoReply || ''),
        replyTimestamp: String(thread.replyTimestamp || 'Sent automatically'),
      },
    };
  }

  if (cardType === 'leak_detector') {
    const leaks = Array.isArray(cardData.leaks)
      ? cardData.leaks.slice(0, 4).map((item) => ({
          title: String((item && item.title) || 'Missed Inquiry'),
          channel: String((item && item.channel) || 'WhatsApp'),
          timeWindow: String((item && item.timeWindow) || 'Recent'),
          amount: String((item && item.amount) || '₹0'),
          detail: String((item && item.detail) || ''),
        }))
      : [];
    return {
      cardTitle: String(cardData.cardTitle || 'Revenue Leak Detector'),
      windowLabel: String(cardData.windowLabel || 'Recent Activity'),
      headlineStat: String(cardData.headlineStat || ''),
      estimatedLoss: String(cardData.estimatedLoss || '₹0'),
      leaks,
      fixActionLabel: String(cardData.fixActionLabel || 'Fix with SYNO AI'),
      fixSummary: String(cardData.fixSummary || 'Follow-up messages sent to pending leads.'),
      recoveredEstimate: String(cardData.recoveredEstimate || '₹0'),
    };
  }

  if (cardType === 'analytics') {
    const metrics = Array.isArray(cardData.metrics)
      ? cardData.metrics.slice(0, 4).map((m) => ({
          label: String((m && m.label) || 'Metric'),
          value: String((m && m.value) || '—'),
          delta: String((m && m.delta) || ''),
        }))
      : [];
    const chartData = Array.isArray(cardData.chartData)
      ? cardData.chartData.slice(0, 8).map((bar) => {
          const pct = Number(bar && bar.percent);
          return {
            label: String((bar && bar.label) || ''),
            amount: String((bar && bar.amount) || '₹0'),
            orders: Number.isFinite(Number(bar && bar.orders)) ? Number(bar.orders) : 0,
            percent: Number.isFinite(pct) ? Math.max(8, Math.min(100, Math.round(pct))) : 40,
          };
        })
      : [];
    const dailyHighlights = Array.isArray(cardData.dailyHighlights)
      ? cardData.dailyHighlights.slice(0, 4).map(String)
      : [];
    return {
      cardTitle: String(cardData.cardTitle || 'Business Analytics'),
      periodLabel: String(cardData.periodLabel || 'Today'),
      metrics,
      chartTitle: String(cardData.chartTitle || 'Hourly Revenue (₹)'),
      chartData,
      dailyHighlights,
    };
  }

  return null;
}

function normalizeChatResponse(rawText, fallbackTranscript) {
  const cleaned = extractJsonString(rawText);
  let parsed = null;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    const plain = String(rawText || '').trim();
    return {
      transcript: fallbackTranscript || '',
      reply: plain,
      spokenSummary: plain.slice(0, 320),
      languageDetected: 'English',
      cardType: 'chat',
      cardData: null,
    };
  }

  const allowedCards = ['chat', 'leak_detector', 'analytics'];
  const requestedCard = allowedCards.includes(parsed.cardType) ? parsed.cardType : 'chat';
  const normalizedCardData =
    requestedCard === 'chat' ? null : normalizeCardData(requestedCard, parsed.cardData);
  const finalCardType = normalizedCardData ? requestedCard : 'chat';

  const reply = String(parsed.reply || parsed.spokenSummary || '').trim();
  const spokenSummary = String(parsed.spokenSummary || reply).trim();

  return {
    transcript: String(parsed.transcript || fallbackTranscript || '').trim(),
    reply,
    spokenSummary,
    languageDetected: String(parsed.languageDetected || 'English'),
    cardType: finalCardType,
    cardData: normalizedCardData,
  };
}

/**
 * Process a real-time chat or voice audio turn via @google/genai (gemini-3.5-flash-lite).
 *
 * @param {{ message?: string, audioBase64?: string, mimeType?: string, history?: Array }} input
 * @param {{ client?: object }} [options]
 */
async function processChatTurn(input, options = {}) {
  const message = typeof input.message === 'string' ? input.message.trim() : '';
  const audioBase64 = typeof input.audioBase64 === 'string' ? input.audioBase64.trim() : '';
  const mimeType = typeof input.mimeType === 'string' ? input.mimeType.trim() : 'audio/webm';
  const history = Array.isArray(input.history) ? input.history : [];
  const requestedLanguage = String(input.languageOverride || input.language || '').trim().toLowerCase();
  const languageNames = {
    en: 'English', english: 'English',
    hi: 'Hindi in Devanagari', hindi: 'Hindi in Devanagari',
    hinglish: 'Hinglish in Romanized Hindi-English',
  };
  const responseLanguage = languageNames[requestedLanguage] || '';

  if (!message && !audioBase64) {
    const err = new Error('Provide either a text message or recorded audio.');
    err.statusCode = 400;
    throw err;
  }

  const env = options.env || process.env;
  const apiKey = (env.GEMINI_API_KEY || env.GEMINI || '').trim();
  if (!apiKey && !options.client) {
    const err = new Error('Gemini is not configured. Set GEMINI_API_KEY (or GEMINI) in the server environment.');
    err.statusCode = 500;
    throw err;
  }

  const ai = options.client || new GoogleGenAI({ apiKey });
  const contents = buildGeminiContents({ message, audioBase64, mimeType, history });

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents,
    config: {
      systemInstruction: responseLanguage
        ? `${CHAT_SYSTEM_INSTRUCTION}\n\nACTIVE RESPONSE LANGUAGE: ${responseLanguage}. Use this language for the reply and spoken summary unless the user's current message explicitly asks to switch to another supported language. Keep languageDetected accurate.`
        : CHAT_SYSTEM_INSTRUCTION,
      responseMimeType: 'application/json',
      temperature: 0.4,
      maxOutputTokens: audioBase64 ? 900 : 1400,
      ...(audioBase64 ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
    },
  });

  const rawText = response && response.text ? response.text : '';
  if (!rawText.trim()) {
    const err = new Error('Gemini returned an empty response.');
    err.statusCode = 502;
    throw err;
  }

  return normalizeChatResponse(rawText, message);
}

module.exports = {
  GEMINI_MODEL,
  processChatTurn,
  buildGeminiContents,
  normalizeChatResponse,
  extractJsonString,
};
