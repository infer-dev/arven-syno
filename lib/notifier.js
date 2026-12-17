const { validateEmail, validateIndianMobile } = require('../public/validators');

/**
 * Format a clean plain-text WhatsApp & summary message for onboarding, checkout, or waitlist events.
 */
function buildNotificationSummary(payload) {
  const eventType = String(payload.eventType || 'onboarding').toLowerCase();
  const ownerName = String(payload.ownerName || payload.name || '').trim();
  const shopName = String(payload.shopName || '').trim();
  const phone = String(payload.phone || '').trim();
  const email = String(payload.email || '').trim();
  const plan = String(payload.plan || '').trim();
  const billingCycle = String(payload.billingCycle || '').trim();
  const hardwareItem = String(payload.hardwareItem || '').trim();
  const category = String(payload.category || '').trim();
  const location = String(payload.location || '').trim();
  const voiceLabel = String(payload.voiceLabel || 'SYNO Pro').trim();
  const language = String(payload.language || 'Hinglish').trim();
  const refId = String(payload.orderId || payload.waitlistId || payload.refId || '').trim();
  const totalInr = payload.totalInr ? `₹${Number(payload.totalInr).toLocaleString('en-IN')}` : '';

  const lines = ['*A.R.V.E.N · SYNO AI Alert*'];

  if (eventType === 'signup' || eventType === 'login') {
    lines.push(`Type: ${eventType === 'signup' ? 'Welcome / Account Created' : 'Account Login'}`);
    if (ownerName) lines.push(`Name: ${ownerName}`);
    if (shopName) lines.push(`Shop: ${shopName}`);
    if (phone) lines.push(`WhatsApp: ${phone}`);
    lines.push(`Timestamp: ${String(payload.timestamp || new Date().toISOString())}`);
  } else if (eventType === 'abandoned_cart') {
    lines.push('Type: Checkout Reminder');
    if (ownerName) lines.push(`Owner: ${ownerName}`);
    if (shopName) lines.push(`Shop: ${shopName}`);
    if (phone) lines.push(`WhatsApp: ${phone}`);
    if (plan) lines.push(`Plan: ${plan}${billingCycle ? ` (${billingCycle})` : ''}`);
    if (totalInr) lines.push(`Estimated total: ${totalInr}`);
    lines.push(`Timestamp: ${String(payload.timestamp || new Date().toISOString())}`);
  } else if (eventType === 'waitlist') {
    lines.push('Type: Hardware Pre-Launch Waitlist');
    if (refId) lines.push(`Waitlist ID: ${refId}`);
    if (ownerName) lines.push(`Name: ${ownerName}`);
    if (phone) lines.push(`WhatsApp/Mobile: ${phone}`);
    if (email) lines.push(`Email: ${email}`);
    if (hardwareItem) lines.push(`Hardware Unit: ${hardwareItem}`);
  } else if (eventType === 'checkout') {
    lines.push('Type: Verified Plan Checkout');
    if (refId) lines.push(`Order ID: ${refId}`);
    if (ownerName) lines.push(`Owner: ${ownerName}`);
    if (shopName) lines.push(`Shop: ${shopName}`);
    if (phone) lines.push(`WhatsApp: ${phone}`);
    if (category || location) lines.push(`Business: ${[category, location].filter(Boolean).join(' · ')}`);
    if (plan) lines.push(`Plan: ${plan}${billingCycle ? ` (${billingCycle})` : ''}`);
    if (payload.hardwareAddon) lines.push('Hardware Add-on: SYNO Counter Voice Puck Deposit (₹499)');
    if (totalInr) lines.push(`Total: ${totalInr}`);
    lines.push(`Voice: ${voiceLabel} | Language: ${language}`);
  } else {
    lines.push('Type: Business Onboarding Verified');
    if (refId) lines.push(`Reference ID: ${refId}`);
    if (ownerName) lines.push(`Owner: ${ownerName}`);
    if (shopName) lines.push(`Shop: ${shopName}`);
    if (phone) lines.push(`WhatsApp: ${phone}`);
    if (category || location) lines.push(`Business: ${[category, location].filter(Boolean).join(' · ')}`);
    if (plan) lines.push(`Selected Plan: ${plan}${billingCycle ? ` (${billingCycle})` : ''}`);
    lines.push(`Voice: ${voiceLabel} | Language: ${language}`);
  }

  return lines.join('\n');
}

function buildHtmlEmail(subject, summaryText) {
  const escaped = summaryText
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br />');

  return `
    <div style="background:#0A0B0E;color:#F5F4F0;padding:24px;font-family:Inter,Arial,sans-serif;border:1px solid rgba(255,255,255,.07);border-radius:12px;">
      <div style="font-size:12px;letter-spacing:0.1em;color:#8E929B;margin-bottom:8px;">A.R.V.E.N · POWERED BY SYNO AI</div>
      <h2 style="margin:0 0 14px;font-size:18px;color:#F5C16C;">${subject.replace(/</g, '&lt;')}</h2>
      <div style="background:#12141A;border:1px solid rgba(229,154,43,.14);border-radius:8px;padding:16px;font-size:14px;line-height:1.6;color:#F5F4F0;">
        ${escaped}
      </div>
    </div>
  `;
}

function getDigits10ForWhatsApp(rawPhone) {
  if (!rawPhone) return '';
  const checked = validateIndianMobile(rawPhone);
  return checked.valid ? checked.digits10 : '';
}

/**
 * Send Gmail (via nodemailer) and build WhatsApp link / optional Cloud API message.
 * @param {object} payload
 * @param {{ nodemailerLib?: object, fetchImpl?: typeof fetch }} [options]
 */
async function sendNotifications(payload = {}, options = {}) {
  const eventType = String(payload.eventType || 'onboarding').toLowerCase();
  const channelPreferences =
    payload.channels && typeof payload.channels === 'object' && !Array.isArray(payload.channels)
      ? payload.channels
      : null;
  const whatsappEnabled = !channelPreferences || channelPreferences.whatsapp !== false;
  const gmailEnabled = !channelPreferences || channelPreferences.email !== false;
  const normalizedPhoneResult = payload.phone ? validateIndianMobile(payload.phone) : { valid: false };
  const normalizedPhone = normalizedPhoneResult.valid
    ? normalizedPhoneResult.normalized
    : String(payload.phone || '').trim();

  const enrichedPayload = {
    ...payload,
    phone: normalizedPhone,
  };

  const summaryMessage = buildNotificationSummary(enrichedPayload);
  const subjectLabel =
    eventType === 'signup'
      ? `Welcome to A.R.V.E.N — ${payload.shopName || payload.ownerName || 'SYNO AI'}`
      : eventType === 'login'
        ? `A.R.V.E.N Login Alert — ${payload.ownerName || payload.name || 'Account'}`
        : eventType === 'abandoned_cart'
          ? `Checkout Reminder — ${payload.shopName || payload.ownerName || 'A.R.V.E.N'}`
          : eventType === 'checkout'
      ? `New Order ${payload.orderId || ''} — ${payload.shopName || payload.ownerName || 'ARVEN'}`
      : eventType === 'waitlist'
        ? `Hardware Waitlist — ${payload.hardwareItem || 'SYNO Hardware'}`
        : `New Shop Onboarding — ${payload.shopName || payload.ownerName || 'ARVEN'}`;

  // 1. WhatsApp URL + optional Cloud API
  const digits10 =
    getDigits10ForWhatsApp(normalizedPhone) ||
    getDigits10ForWhatsApp(process.env.ALERT_WHATSAPP_TO || '');
  const encodedMsg = encodeURIComponent(summaryMessage);
  const whatsappUrl = digits10
    ? `https://wa.me/91${digits10}?text=${encodedMsg}`
    : `https://wa.me/?text=${encodedMsg}`;

  let whatsappCloud = {
    sent: false,
    configured: false,
    reason: whatsappEnabled
      ? 'WhatsApp Cloud API credentials not configured (using wa.me link).'
      : 'WhatsApp alerts disabled in account preferences.',
  };

  const waPhoneId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const waToken = (process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
  const accountEvent = ['signup', 'login', 'checkout', 'abandoned_cart'].includes(eventType);
  const configuredAlertDigits = getDigits10ForWhatsApp(process.env.ALERT_WHATSAPP_TO || '');
  const waRecipientDigits = accountEvent
    ? digits10 || configuredAlertDigits
    : configuredAlertDigits || digits10;

  if (whatsappEnabled && waPhoneId && waToken && waRecipientDigits) {
    whatsappCloud.configured = true;
    const fetchImpl = options.fetchImpl || globalThis.fetch;
    try {
      const waRes = await fetchImpl(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(waPhoneId)}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${waToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: `91${waRecipientDigits}`,
            type: 'text',
            text: { body: summaryMessage },
          }),
        }
      );

      if (waRes.ok) {
        whatsappCloud = { sent: true, configured: true, to: `+91${waRecipientDigits}` };
      } else {
        const errTxt = await waRes.text();
        whatsappCloud = {
          sent: false,
          configured: true,
          reason: `WhatsApp Cloud API error (${waRes.status}): ${errTxt.slice(0, 160)}`,
        };
      }
    } catch (err) {
      whatsappCloud = {
        sent: false,
        configured: true,
        reason: err && err.message ? err.message : 'WhatsApp Cloud request failed',
      };
    }
  }

  // 2. Gmail via nodemailer
  const gmailUser = (process.env.ALERT_GMAIL_USER || '').trim();
  const gmailPass = (process.env.ALERT_GMAIL_APP_PASSWORD || '').trim();
  const configuredGmailTo = (process.env.ALERT_GMAIL_TO || gmailUser).trim();
  const requestedGmailTo = channelPreferences && payload.email
    ? validateEmail(payload.email)
    : null;
  const gmailTo = requestedGmailTo
    ? requestedGmailTo.valid ? requestedGmailTo.value : ''
    : configuredGmailTo;

  let gmail = {
    sent: false,
    configured: false,
    to: gmailTo || '',
    reason: gmailEnabled
      ? 'ALERT_GMAIL_USER / ALERT_GMAIL_APP_PASSWORD not configured in .env.'
      : 'Email alerts disabled in account preferences.',
  };

  if (gmailEnabled && gmailUser && gmailPass && gmailTo) {
    gmail.configured = true;
    try {
      const nodemailerLib = options.nodemailerLib || require('nodemailer');
      const transporter = nodemailerLib.createTransport({
        service: 'gmail',
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });

      const info = await transporter.sendMail({
        from: `"A.R.V.E.N · SYNO AI" <${gmailUser}>`,
        to: gmailTo,
        subject: subjectLabel.trim(),
        text: summaryMessage,
        html: buildHtmlEmail(subjectLabel.trim(), summaryMessage),
      });

      gmail = {
        sent: true,
        configured: true,
        to: gmailTo,
        messageId: info && info.messageId ? info.messageId : '',
      };
    } catch (err) {
      gmail = {
        sent: false,
        configured: true,
        to: gmailTo,
        reason: err && err.message ? err.message : 'Failed to send Gmail notification',
      };
    }
  } else if (gmailEnabled && requestedGmailTo && !requestedGmailTo.valid) {
    gmail.reason = requestedGmailTo.error;
  }

  return {
    ok: true,
    eventType,
    summaryMessage,
    whatsappUrl,
    whatsappCloud,
    gmail,
  };
}

module.exports = {
  buildNotificationSummary,
  sendNotifications,
};
