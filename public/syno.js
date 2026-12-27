(() => {
  const sessionKey = 'arven_syno_session';
  let session = null;
  try { session = JSON.parse(localStorage.getItem(sessionKey) || 'null'); } catch { session = null; }

  const gate = document.getElementById('synoGate');
  const desk = document.getElementById('synoDesk');
  const audio = document.getElementById('synoSharedAudio');
  const form = document.getElementById('synoChatForm');
  const input = document.getElementById('synoMessageInput');
  const messages = document.getElementById('synoMessages');
  const status = document.getElementById('synoDeskStatus');
  const sendButton = document.getElementById('synoSendButton');
  const micButton = document.getElementById('synoMicButton');
  const voiceSelect = document.getElementById('synoVoiceSelect');
  const voiceCaption = document.getElementById('synoVoiceCaption');
  const voiceWave = document.getElementById('synoVoiceWave');
  const visualizer = document.getElementById('synoVisualizer');
  const errorToast = document.getElementById('synoError');
  const responseLanguage = document.getElementById('synoResponseLanguage');
  const SYNO_COPY = {
    en: {
      'nav.status': 'SYNO CORE · ONLINE', theme: 'Theme',
      'hero.overline': 'VOICE INTELLIGENCE · FIELD DESK 2070', 'hero.line1': 'Think out loud.', 'hero.line2': 'Move with clarity.',
      'hero.copy': 'SYNO listens, reasons through your business context, and turns the conversation into clear next steps.',
      'hero.session': 'PRIVATE SESSION', 'hero.languages': 'EN · HI · HINGLISH',
      'gate.eyebrow': 'SECURE VOICE WORKSPACE', 'gate.title': 'Sign in to launch SYNO',
      'gate.copy': 'Your full voice desk unlocks after login. Try up to three quick demo questions first.',
      'gate.login': 'Sign in to continue', 'gate.signup': 'Create an account',
      'guest.status': '3 demo questions available.', 'guest.limit': 'Demo limit reached. Sign in to continue with SYNO.',
      'guest.remaining': '{count} demo questions available. Sign in to continue with full SYNO.', 'guest.focus': 'What should I focus on today?',
      'guest.sales': 'How can I follow up on pending sales?', 'guest.orders': "How should I organize today's orders?",
      'guest.reply.focus': 'Review today’s top priority, pending customer follow-ups, and the next action for each.',
      'guest.reply.sales': 'List pending sales by customer, note the last contact, and schedule one clear follow-up.',
      'guest.reply.orders': 'Group today’s orders by urgency, confirm each item, and track what still needs attention.',
      'desk.overline': 'LIVE CONVERSATION', 'desk.title': 'Business desk', 'desk.ready': 'READY',
      'desk.readyMessage': 'SYNO · READY', 'desk.welcome': 'Tell me what’s happening at your business. I can help you organize the details and decide what to do next.',
      'chat.label': 'Message SYNO', 'chat.placeholder': 'Ask SYNO about your business…', 'chat.voice': 'Use voice', 'chat.send': 'Send ↗',
      'voice.overline': 'VOICE OUTPUT', 'voice.title': 'Voice desk', 'voice.active': 'Active SYNO voice',
      'voice.responseLanguage': 'Response language:',
      'voice.disclaimer': 'Voice playback starts from your interaction and uses the shared device audio player.',
    },
    hi: {
      'nav.status': 'SYNO CORE · ऑनलाइन', theme: 'थीम',
      'hero.overline': 'वॉइस इंटेलिजेंस · फील्ड डेस्क 2070', 'hero.line1': 'खुलकर सोचें।', 'hero.line2': 'स्पष्टता से आगे बढ़ें।',
      'hero.copy': 'SYNO आपके बिज़नेस का संदर्भ समझकर बातचीत को साफ़ अगले कदमों में बदलता है।',
      'hero.session': 'निजी सेशन', 'hero.languages': 'अंग्रेज़ी · हिंदी · हिंग्लिश',
      'gate.eyebrow': 'सुरक्षित वॉइस वर्कस्पेस', 'gate.title': 'SYNO शुरू करने के लिए साइन इन करें',
      'gate.copy': 'लॉगिन के बाद पूरा वॉइस डेस्क खुलेगा। पहले तीन छोटे डेमो सवाल आज़माएँ।',
      'gate.login': 'जारी रखने के लिए साइन इन करें', 'gate.signup': 'खाता बनाएँ',
      'guest.status': '3 डेमो सवाल उपलब्ध हैं।', 'guest.limit': 'डेमो सीमा पूरी हुई। SYNO जारी रखने के लिए साइन इन करें।',
      'guest.remaining': '{count} डेमो सवाल बाकी हैं। पूरा SYNO इस्तेमाल करने के लिए साइन इन करें।', 'guest.focus': 'आज मुझे किस काम पर ध्यान देना चाहिए?',
      'guest.sales': 'बाकी बिक्री के लिए फॉलो-अप कैसे करूँ?', 'guest.orders': 'आज के ऑर्डर कैसे व्यवस्थित करूँ?',
      'desk.overline': 'लाइव बातचीत', 'desk.title': 'बिज़नेस डेस्क', 'desk.ready': 'तैयार',
      'desk.readyMessage': 'SYNO · तैयार', 'desk.welcome': 'अपने बिज़नेस के बारे में बताएँ। मैं जानकारी व्यवस्थित करके अगले कदम तय करने में मदद करूँगा।',
      'chat.label': 'SYNO को संदेश', 'chat.placeholder': 'SYNO से अपने बिज़नेस के बारे में पूछें…', 'chat.voice': 'आवाज़ इस्तेमाल करें', 'chat.send': 'भेजें ↗',
      'voice.overline': 'वॉइस आउटपुट', 'voice.title': 'वॉइस डेस्क', 'voice.active': 'सक्रिय SYNO आवाज़',
      'voice.responseLanguage': 'जवाब की भाषा:',
      'voice.disclaimer': 'आवाज़ आपके इंटरैक्शन पर शुरू होती है और डिवाइस के ऑडियो प्लेयर का उपयोग करती है।',
    },
    hinglish: {
      'nav.status': 'SYNO CORE · ONLINE', theme: 'Theme',
      'hero.overline': 'VOICE INTELLIGENCE · FIELD DESK 2070', 'hero.line1': 'Khul ke sochiye.', 'hero.line2': 'Clarity ke saath aage badhein.',
      'hero.copy': 'SYNO aapke business ka context samajhkar baat ko clear next steps mein badalta hai.',
      'hero.session': 'PRIVATE SESSION', 'hero.languages': 'ENGLISH · HINDI · HINGLISH',
      'gate.eyebrow': 'SECURE VOICE WORKSPACE', 'gate.title': 'SYNO launch karne ke liye sign in karein',
      'gate.copy': 'Login ke baad full voice desk unlock hoga. Pehle teen quick demo questions try karein.',
      'gate.login': 'Continue karne ke liye sign in karein', 'gate.signup': 'Account banayein',
      'guest.status': '3 demo questions available.', 'guest.limit': 'Demo limit complete. SYNO continue karne ke liye sign in karein.',
      'guest.remaining': '{count} demo questions baaki hain. Full SYNO ke liye sign in karein.', 'guest.focus': 'Aaj mujhe kis kaam par focus karna chahiye?',
      'guest.sales': 'Pending sales ke liye follow-up kaise karun?', 'guest.orders': 'Aaj ke orders ko kaise organize karun?',
      'guest.reply.focus': 'Aaj ki top priority, pending customer follow-ups, aur har ek ka next action review karein.',
      'guest.reply.sales': 'Pending sales ko customer-wise list karein, last contact note karein, aur follow-up schedule karein.',
      'guest.reply.orders': 'Aaj ke orders ko urgency ke hisaab se group karein, items confirm karein, aur pending kaam track karein.',
      'desk.overline': 'LIVE CONVERSATION', 'desk.title': 'Business desk', 'desk.ready': 'READY',
      'desk.readyMessage': 'SYNO · READY', 'desk.welcome': 'Aapke business mein kya chal raha hai batayein. Main details organize karke next steps decide karne mein help karunga.',
      'chat.label': 'SYNO ko message', 'chat.placeholder': 'SYNO se apne business ke baare mein poochhein…', 'chat.voice': 'Voice use karein', 'chat.send': 'Send ↗',
      'voice.overline': 'VOICE OUTPUT', 'voice.title': 'Voice desk', 'voice.active': 'Active SYNO voice',
      'voice.responseLanguage': 'Reply language:',
      'voice.disclaimer': 'Voice playback aapke interaction se start hota hai aur device audio player use karta hai.',
    },
  };
  Object.assign(SYNO_COPY.hi, {
    'guest.reply.focus': '\u0906\u091c \u0915\u0940 \u0938\u092c\u0938\u0947 \u091c\u0930\u0942\u0930\u0940 \u092a\u094d\u0930\u093e\u0925\u092e\u093f\u0915\u0924\u093e \u0914\u0930 \u0939\u0930 \u0905\u0917\u0932\u0947 \u0915\u0926\u092e \u0915\u0940 \u0938\u092e\u0940\u0915\u094d\u0937\u093e \u0915\u0930\u0947\u0902\u0964',
    'guest.reply.sales': '\u092c\u093e\u0915\u0940 \u092c\u093f\u0915\u094d\u0930\u0940 \u0915\u094b \u0917\u094d\u0930\u093e\u0939\u0915 \u0915\u0947 \u0905\u0928\u0941\u0938\u093e\u0930 \u0932\u093f\u0916\u0947\u0902, \u092b\u0949\u0932\u094b-\u0905\u092a \u0924\u092f \u0915\u0930\u0947\u0902\u0964',
    'guest.reply.orders': '\u0906\u091c \u0915\u0947 \u0911\u0930\u094d\u0921\u0930 \u0915\u094b \u091c\u0930\u0942\u0930\u0940 \u0915\u093e\u092e \u0915\u0947 \u0905\u0928\u0941\u0938\u093e\u0930 \u0930\u0916\u0947\u0902, \u0939\u0930 \u091a\u0940\u091c \u0915\u0940 \u092a\u0941\u0937\u094d\u091f\u093f \u0915\u0930\u0947\u0902 \u0914\u0930 \u092c\u093e\u0915\u0940 \u0915\u093e\u092e \u091f\u094d\u0930\u0948\u0915 \u0915\u0930\u0947\u0902\u0964',
  });
  let uiLanguage = window.ArvenLocale?.get() || 'en';
  let explicitLanguageOverride = '';

  function effectiveLanguage() {
    return explicitLanguageOverride || uiLanguage;
  }

  function updateResponseLanguageLabel() {
    if (!responseLanguage) return;
    const labels = { en: 'English', hi: 'Hindi', hinglish: 'Hinglish', es: 'Spanish', fr: 'French', ja: 'Japanese' };
    responseLanguage.textContent = `${SYNO_COPY[uiLanguage]?.['voice.responseLanguage'] || 'Response language:'} ${labels[effectiveLanguage()] || 'English'}`;
  }

  function translateSynoPage() {
    const dictionary = SYNO_COPY[uiLanguage] || SYNO_COPY.en;
    document.documentElement.lang = uiLanguage === 'hinglish' ? 'hi-Latn' : uiLanguage;
    document.querySelectorAll('[data-syno-i18n]').forEach((element) => {
      const value = dictionary[element.dataset.synoI18n] || SYNO_COPY.en[element.dataset.synoI18n];
      if (value && element.textContent !== value) element.textContent = value;
    });
    document.querySelectorAll('[data-syno-i18n-placeholder]').forEach((element) => {
      const key = element.dataset.synoI18nPlaceholder;
      element.placeholder = dictionary[key] || SYNO_COPY.en[key] || '';
    });
    updateResponseLanguageLabel();
  }

  window.addEventListener('arven:language-change', (event) => {
    uiLanguage = window.ArvenLocale?.normalize(event.detail?.language || '') || 'en';
    if (event.detail?.source === 'selector') explicitLanguageOverride = '';
    if (recognition) recognition.lang = currentSpeechLocale();
    translateSynoPage();
  });
  let recognition = null;
  let isBusy = false;
  let audioObjectUrl = '';
  let silentAudioUrl = '';

  const userId = String(session?.userId || session?.phone || session?.email || '').trim();
  const isSignedIn = session?.mode === 'user' && Boolean(userId);
  gate.hidden = isSignedIn;
  desk.hidden = !isSignedIn;
  translateSynoPage();

  if (!isSignedIn) {
    const guestQuestionButtons = Array.from(gate.querySelectorAll('[data-syno-guest-question]'));
    const guestStatus = document.getElementById('synoGuestStatus');
    const guestReplies = document.getElementById('synoGuestReplies');
    const guestStorageKey = 'arven_syno_guest_questions';
    const guestAnswerKeys = { focus: 'guest.reply.focus', sales: 'guest.reply.sales', orders: 'guest.reply.orders' };
    let usedGuestQuestions = [];
    try {
      const saved = JSON.parse(localStorage.getItem(guestStorageKey) || '[]');
      if (Array.isArray(saved)) usedGuestQuestions = saved.filter((key) => Object.hasOwn(guestAnswerKeys, key)).slice(0, 3);
    } catch { /* A fresh in-memory guest allowance remains available. */ }

    function updateGuestGate() {
      const remaining = Math.max(0, 3 - usedGuestQuestions.length);
      guestQuestionButtons.forEach((button) => {
        button.disabled = remaining === 0 || usedGuestQuestions.includes(button.dataset.synoGuestQuestion);
      });
      const dictionary = SYNO_COPY[uiLanguage] || SYNO_COPY.en;
      guestStatus.textContent = remaining
        ? dictionary['guest.remaining'].replace('{count}', String(remaining))
        : dictionary['guest.limit'];
    }

    guestQuestionButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const key = button.dataset.synoGuestQuestion;
        if (!Object.hasOwn(guestAnswerKeys, key) || usedGuestQuestions.includes(key) || usedGuestQuestions.length >= 3) return;
        usedGuestQuestions.push(key);
        try { localStorage.setItem(guestStorageKey, JSON.stringify(usedGuestQuestions)); } catch { /* This tab still enforces the allowance. */ }
        const question = document.createElement('article');
        question.className = 'syno-message syno-message-user';
        question.textContent = button.textContent.trim();
        const answer = document.createElement('article');
        answer.className = 'syno-message syno-message-assistant';
        const dictionary = SYNO_COPY[uiLanguage] || SYNO_COPY.en;
        answer.textContent = dictionary[guestAnswerKeys[key]] || SYNO_COPY.en[guestAnswerKeys[key]];
        guestReplies.append(question, answer);
        updateGuestGate();
      });
    });
    updateGuestGate();
    window.addEventListener('arven:language-change', updateGuestGate);
  }

  function setError(message) {
    errorToast.textContent = message;
    errorToast.hidden = !message;
    if (message) window.setTimeout(() => { errorToast.hidden = true; }, 6500);
  }

  function addMessage(role, text) {
    const item = document.createElement('article');
    item.className = `syno-message ${role === 'user' ? 'syno-message-user' : 'syno-message-assistant'}`;
    const tag = document.createElement('span');
    tag.textContent = role === 'user' ? 'YOU' : 'SYNO · RESPONSE';
    const copy = document.createElement('p');
    copy.textContent = String(text || '');
    item.append(tag, copy);
    messages.append(item);
    messages.scrollTop = messages.scrollHeight;
  }

  function unlockAudioFromGesture() {
    if (!audio) return;
    try {
      if (!silentAudioUrl) {
        const sampleRate = 8000;
        const dataLength = 800;
        const bytes = new Uint8Array(44 + dataLength);
        const view = new DataView(bytes.buffer);
        const writeAscii = (offset, value) => {
          for (let index = 0; index < value.length; index += 1) bytes[offset + index] = value.charCodeAt(index);
        };
        writeAscii(0, 'RIFF');
        view.setUint32(4, 36 + dataLength, true);
        writeAscii(8, 'WAVEfmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate, true);
        view.setUint16(32, 1, true);
        view.setUint16(34, 8, true);
        writeAscii(36, 'data');
        view.setUint32(40, dataLength, true);
        bytes.fill(128, 44);
        silentAudioUrl = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
      }
      audio.pause();
      audio.src = silentAudioUrl;
      audio.volume = 0;
      const playResult = audio.play();
      if (playResult && typeof playResult.then === 'function') {
        playResult.then(() => {
          audio.pause();
          audio.currentTime = 0;
          audio.volume = 1;
        }).catch(() => { audio.volume = 1; });
      } else audio.volume = 1;
    } catch { audio.volume = 1; }
  }

  function stopAudio() {
    if (!audio) return;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    if (audioObjectUrl) URL.revokeObjectURL(audioObjectUrl);
    audioObjectUrl = '';
    voiceWave.classList.remove('is-speaking');
    visualizer.classList.remove('is-speaking');
  }

  function currentSpeechLocale() {
    const responseLanguage = effectiveLanguage();
    if (responseLanguage === 'hi') return 'hi-IN';
    if (responseLanguage === 'hinglish') return 'hi-IN';
    if (responseLanguage === 'en') return 'en-IN';
    return navigator.language || 'en-IN';
  }

  async function playReply(text) {
    if (!text) return;
    stopAudio();
    voiceCaption.textContent = 'Preparing voice reply…';
    voiceWave.classList.add('is-speaking');
    visualizer.classList.add('is-speaking');
    try {
      const response = await fetch('/api/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voiceKey: voiceSelect.value }),
      });
      if (!response.ok) {
        let message = `Voice service responded with ${response.status}.`;
        try { const result = await response.json(); if (result.error) message = result.error; } catch { /* Keep readable status fallback. */ }
        throw new Error(message);
      }
      const blob = await response.blob();
      if (!blob.size) throw new Error('Voice service returned an empty audio clip.');
      audioObjectUrl = URL.createObjectURL(blob);
      audio.src = audioObjectUrl;
      audio.volume = 1;
      await audio.play();
      voiceCaption.textContent = 'SYNO is speaking.';
    } catch (error) {
      if (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        try {
          stopAudio();
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = currentSpeechLocale();
          utterance.onend = () => {
            voiceWave.classList.remove('is-speaking');
            visualizer.classList.remove('is-speaking');
            voiceCaption.textContent = 'Voice reply complete.';
          };
          utterance.onerror = (event) => {
            voiceWave.classList.remove('is-speaking');
            visualizer.classList.remove('is-speaking');
            const message = `Browser voice playback failed${event.error ? `: ${event.error}` : '.'}`;
            voiceCaption.textContent = message;
            setError(message);
          };
          window.speechSynthesis.speak(utterance);
          const message = `Server voice unavailable (${error?.message || 'request failed'}); using browser voice.`;
          voiceCaption.textContent = message;
          setError(message);
          return;
        } catch (fallbackError) {
          error = fallbackError;
        }
      }
      voiceWave.classList.remove('is-speaking');
      visualizer.classList.remove('is-speaking');
      const message = `Voice playback failed: ${error?.message || 'Please try again.'}`;
      voiceCaption.textContent = message;
      setError(message);
    }
  }

  audio.addEventListener('ended', () => {
    voiceWave.classList.remove('is-speaking');
    visualizer.classList.remove('is-speaking');
    voiceCaption.textContent = 'Voice reply complete.';
    if (audioObjectUrl) URL.revokeObjectURL(audioObjectUrl);
    audioObjectUrl = '';
  });
  audio.addEventListener('error', () => {
    voiceWave.classList.remove('is-speaking');
    visualizer.classList.remove('is-speaking');
    voiceCaption.textContent = 'Audio could not be decoded or played on this device.';
    setError(voiceCaption.textContent);
  });

  async function sendTurn({ message = '' } = {}) {
    if (isBusy || !message.trim()) return;
    const explicitMatch = message.match(/\b(?:switch\s+to|reply\s+in|answer\s+in|respond\s+in|speak\s+in)\s+(english|hindi|hinglish)\b/i)
      || message.match(/\b(english|hindi|hinglish)\s+(?:please|from now on)\b/i);
    if (explicitMatch) {
      const requested = explicitMatch[1].toLowerCase();
      explicitLanguageOverride = requested === 'english' ? 'en' : requested === 'hindi' ? 'hi' : 'hinglish';
      updateResponseLanguageLabel();
    }
    isBusy = true;
    sendButton.disabled = true;
    micButton.disabled = true;
    status.textContent = 'SYNO is thinking…';
    addMessage('user', message.trim());
    const history = Array.from(messages.querySelectorAll('.syno-message')).slice(-12).map((item) => ({
      role: item.classList.contains('syno-message-user') ? 'user' : 'model',
      text: item.querySelector('p')?.textContent || '',
    }));
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: message.trim(),
          history: history.slice(0, -1),
          user_id: userId,
          language: uiLanguage,
          languageOverride: explicitLanguageOverride,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || `SYNO request failed (${response.status}).`);
      addMessage('assistant', result.reply || 'I could not prepare a reply. Please try again.');
      status.textContent = `${result.languageDetected || 'SYNO'} · response ready`;
      await playReply(result.spokenSummary || result.reply || '');
    } catch (error) {
      status.textContent = 'Request could not be completed.';
      setError(error?.message || 'SYNO could not complete this request. Please try again.');
    } finally {
      isBusy = false;
      sendButton.disabled = false;
      micButton.disabled = false;
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    unlockAudioFromGesture();
    input.value = '';
    sendTurn({ message: text });
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = currentSpeechLocale();
    recognition.onstart = () => {
      micButton.textContent = 'Stop listening';
      status.textContent = 'Listening - speak now.';
    };
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results || [])
        .map((result) => result[0]?.transcript || '')
        .join(' ')
        .trim();
      if (!transcript) {
        setError('Speech was not recognized. Please try again or type your message.');
        return;
      }
      input.value = transcript;
      sendTurn({ message: transcript });
      input.value = '';
    };
    recognition.onerror = (event) => {
      const reason = event.error === 'not-allowed' || event.error === 'service-not-allowed'
        ? 'Microphone permission was denied. Allow microphone access or type your message.'
        : event.error === 'no-speech'
          ? 'No speech was detected. Please try again.'
          : `Speech recognition failed${event.error ? `: ${event.error}` : '.'}`;
      setError(reason);
    };
    recognition.onend = () => {
      micButton.textContent = 'Use voice';
      if (!isBusy) status.textContent = 'Private workspace - ready';
    };
  }

  micButton.addEventListener('click', () => {
    unlockAudioFromGesture();
    if (!recognition) {
      setError('Speech recognition is not supported in this browser. You can still type to SYNO.');
      return;
    }
    try {
      if (micButton.textContent === 'Stop listening') recognition.stop();
      else recognition.start();
    } catch (error) {
      setError(error?.message || 'Speech recognition could not be started. Check microphone permission.');
    }
  });

  const savedVoice = (() => { try { return localStorage.getItem('arven_syno_voice_key') || 'pro'; } catch { return 'pro'; } })();
  if (['pro', 'tara', 'kabir', 'ananya'].includes(savedVoice)) voiceSelect.value = savedVoice;
  voiceSelect.addEventListener('change', () => {
    try { localStorage.setItem('arven_syno_voice_key', voiceSelect.value); } catch { /* Current selection remains usable. */ }
    document.getElementById('synoVoiceMeta').textContent = `SYNO ${voiceSelect.options[voiceSelect.selectedIndex].text.replace(/^SYNO\s*/i, '').toUpperCase()}`;
  });
  document.getElementById('synoVoiceMeta').textContent = `SYNO ${voiceSelect.options[voiceSelect.selectedIndex].text.replace(/^SYNO\s*/i, '').toUpperCase()}`;

  const themeDialog = document.getElementById('synoThemeDialog');
  const themeSelect = document.getElementById('synoThemeSelect');
  const contrastSelect = document.getElementById('synoContrastSelect');
  function applyTheme(theme, contrast, persist = true) {
    const themes = ['dark', 'light', 'obsidian'];
    const contrasts = ['standard', 'high'];
    const nextTheme = themes.includes(theme) ? theme : 'dark';
    const nextContrast = contrasts.includes(contrast) ? contrast : 'standard';
    document.documentElement.dataset.arvenTheme = nextTheme;
    document.documentElement.dataset.arvenContrast = nextContrast;
    if (persist) {
      try { localStorage.setItem('arven_theme', nextTheme); localStorage.setItem('arven_contrast', nextContrast); } catch { /* Applies for this visit. */ }
    }
  }
  function openThemeDialog() {
    themeSelect.value = document.documentElement.dataset.arvenTheme || 'dark';
    contrastSelect.value = document.documentElement.dataset.arvenContrast || 'standard';
    themeDialog.showModal();
  }
  document.getElementById('synoThemeOpen').addEventListener('click', openThemeDialog);
  [themeSelect, contrastSelect].forEach((select) => {
    select.addEventListener('change', () => applyTheme(themeSelect.value, contrastSelect.value));
  });
  document.getElementById('synoThemeSave').addEventListener('click', (event) => {
    event.preventDefault();
    applyTheme(themeSelect.value, contrastSelect.value);
    themeDialog.close();
  });
  window.addEventListener('storage', (event) => {
    if (event.key === 'arven_theme' || event.key === 'arven_contrast') {
      try {
        applyTheme(localStorage.getItem('arven_theme') || 'dark', localStorage.getItem('arven_contrast') || 'standard', false);
      } catch { /* Keep the current page preference if storage access is blocked. */ }
    }
  });
  applyTheme(document.documentElement.dataset.arvenTheme, document.documentElement.dataset.arvenContrast);
})();
