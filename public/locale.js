(() => {
  const STORAGE_KEY = 'arven_lang';
  const SUPPORTED = new Set(['en', 'hi', 'hinglish', 'es', 'fr', 'ja']);

  function normalize(value) {
    const locale = String(value || '').trim().toLowerCase();
    if (locale === 'hi-latn' || locale === 'hi_latn' || locale === 'hinglish') return 'hinglish';
    return SUPPORTED.has(locale) ? locale : 'en';
  }

  function get() {
    try { return normalize(localStorage.getItem(STORAGE_KEY)); } catch { return 'en'; }
  }

  function set(value, options = {}) {
    const language = normalize(value);
    if (options.persist !== false) {
      try { localStorage.setItem(STORAGE_KEY, language); } catch { /* Keep the current page language. */ }
    }
    document.documentElement.lang = language === 'hinglish' ? 'hi-Latn' : language;
    window.dispatchEvent(new CustomEvent('arven:language-change', {
      detail: { language, source: options.source || 'locale' },
    }));
    return language;
  }

  function syncSelectors(event) {
    const language = normalize(event?.detail?.language || get());
    document.querySelectorAll('[data-language-select]').forEach((select) => {
      if (select.value !== language) select.value = language;
    });
  }

  document.documentElement.lang = get() === 'hinglish' ? 'hi-Latn' : get();
  document.addEventListener('change', (event) => {
    if (event.target instanceof HTMLSelectElement && event.target.matches('[data-language-select]')) {
      set(event.target.value, { source: 'selector' });
    }
  });
  window.addEventListener('arven:language-change', syncSelectors);
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) set(event.newValue, { persist: false, source: 'storage' });
  });

  window.ArvenLocale = Object.freeze({ key: STORAGE_KEY, normalize, get, set });
  syncSelectors();
})();
