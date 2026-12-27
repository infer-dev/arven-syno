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
  let recognition = null;
  let isBusy = false;
  let audioObjectUrl = '';
  let silentAudioUrl = '';

  const userId = String(session?.userId || session?.phone || session?.email || '').trim();
  const isSignedIn = session?.mode === 'user' && Boolean(userId);
  gate.hidden = isSignedIn;
  desk.hidden = !isSignedIn;

  if (!isSignedIn) {
    const guestQuestionButtons = Array.from(gate.querySelectorAll('[data-syno-guest-question]'));
    const guestStatus = document.getElementById('synoGuestStatus');
    const guestReplies = document.getElementById('synoGuestReplies');
    const guestStorageKey = 'arven_syno_guest_questions';
    const guestAnswers = {
      focus: 'Demo reply: Review today’s top priority, pending customer follow-ups, and the next action for each.',
      sales: 'Demo reply: List pending sales by customer, note the last contact, and schedule one clear follow-up.',
      orders: 'Demo reply: Group today’s orders by urgency, confirm each item, and track what still needs attention.',
    };
    let usedGuestQuestions = [];
    try {
      const saved = JSON.parse(localStorage.getItem(guestStorageKey) || '[]');
      if (Array.isArray(saved)) usedGuestQuestions = saved.filter((key) => Object.hasOwn(guestAnswers, key)).slice(0, 3);
    } catch { /* A fresh in-memory guest allowance remains available. */ }

    function updateGuestGate() {
      const remaining = Math.max(0, 3 - usedGuestQuestions.length);
      guestQuestionButtons.forEach((button) => {
        button.disabled = remaining === 0 || usedGuestQuestions.includes(button.dataset.synoGuestQuestion);
      });
      guestStatus.textContent = remaining
        ? `${remaining} demo question${remaining === 1 ? '' : 's'} available. Sign in to continue with full SYNO.`
        : 'Demo limit reached. Sign in to continue with SYNO.';
    }

    guestQuestionButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const key = button.dataset.synoGuestQuestion;
        if (!Object.hasOwn(guestAnswers, key) || usedGuestQuestions.includes(key) || usedGuestQuestions.length >= 3) return;
        usedGuestQuestions.push(key);
        try { localStorage.setItem(guestStorageKey, JSON.stringify(usedGuestQuestions)); } catch { /* This tab still enforces the allowance. */ }
        const question = document.createElement('article');
        question.className = 'syno-message syno-message-user';
        question.textContent = button.textContent.trim();
        const answer = document.createElement('article');
        answer.className = 'syno-message syno-message-assistant';
        answer.textContent = guestAnswers[key];
        guestReplies.append(question, answer);
        updateGuestGate();
      });
    });
    updateGuestGate();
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
          utterance.lang = navigator.language || 'en-IN';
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
        body: JSON.stringify({ message: message.trim(), history: history.slice(0, -1), user_id: userId }),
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
    recognition.lang = navigator.language || 'en-IN';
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
