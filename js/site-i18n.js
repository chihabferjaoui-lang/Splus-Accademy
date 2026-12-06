(function (global) {
  const SUPPORTED_LANGS = ['en', 'fr', 'es', 'pt', 'zh', 'ar'];
  const STORAGE_KEY = 'splus-lang';
  const LANG_LABELS = [
    { value: 'en', label: 'English' },
    { value: 'fr', label: 'Français' },
    { value: 'es', label: 'Español' },
    { value: 'pt', label: 'Português' },
    { value: 'zh', label: '中文' },
    { value: 'ar', label: 'العربية' }
  ];

  function normalizeLang(code) {
    const raw = String(code || '').trim().toLowerCase();
    if (SUPPORTED_LANGS.includes(raw)) return raw;
    if (raw.startsWith('zh')) return 'zh';
    if (raw.startsWith('ar')) return 'ar';
    if (raw.startsWith('fr')) return 'fr';
    if (raw.startsWith('es')) return 'es';
    if (raw.startsWith('pt')) return 'pt';
    if (raw.startsWith('en')) return 'en';
    return '';
  }

  function getSavedLang() {
    try {
      return normalizeLang(global.localStorage.getItem(STORAGE_KEY));
    } catch {
      return '';
    }
  }

  function saveLang(lang) {
    try {
      global.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage failures
    }
  }

  function resolveInitialLang() {
    try {
      const params = new URLSearchParams(global.location.search);
      const fromUrl = normalizeLang(params.get('lang'));
      if (fromUrl) {
        saveLang(fromUrl);
        return fromUrl;
      }
    } catch {
      // Ignore URL parse errors
    }
    return getSavedLang() || 'en';
  }

  let currentLang = resolveInitialLang();

  function applyDocumentLang(lang) {
    const valid = normalizeLang(lang) || 'en';
    currentLang = valid;
    saveLang(valid);
    if (global.document && global.document.documentElement) {
      global.document.documentElement.lang = valid === 'zh' ? 'zh-CN' : valid;
      global.document.documentElement.dir = valid === 'ar' ? 'rtl' : 'ltr';
    }
    if (global.document && global.document.body) {
      global.document.body.classList.toggle('rtl', valid === 'ar');
    }
    return valid;
  }

  function withLang(rawHref, lang = currentLang) {
    if (!rawHref || typeof rawHref !== 'string') return rawHref;
    const trimmed = rawHref.trim();
    if (
      !trimmed ||
      trimmed.startsWith('#') ||
      trimmed.startsWith('mailto:') ||
      trimmed.startsWith('tel:') ||
      trimmed.startsWith('javascript:')
    ) {
      return rawHref;
    }

    let url;
    try {
      url = new URL(trimmed, global.location.href);
    } catch {
      return rawHref;
    }

    if (url.origin !== global.location.origin) return rawHref;
    if (!/\.html$/i.test(url.pathname) && url.pathname !== '/') return rawHref;

    const cleanLang = normalizeLang(lang) || 'en';
    if (cleanLang === 'en') {
      url.searchParams.delete('lang');
    } else {
      url.searchParams.set('lang', cleanLang);
    }

    const filePart = url.pathname.startsWith('/') ? url.pathname.slice(1) : url.pathname;
    const search = url.searchParams.toString();
    return `${filePart || 'index.html'}${search ? `?${search}` : ''}${url.hash || ''}`;
  }

  function syncLinks(root = global.document, lang = currentLang) {
    if (!root || !root.querySelectorAll) return;
    const anchors = root.querySelectorAll('a[href]');
    anchors.forEach((a) => {
      const original = a.getAttribute('data-base-href') || a.getAttribute('href');
      if (!original) return;
      if (!a.hasAttribute('data-base-href')) {
        a.setAttribute('data-base-href', original);
      }
      const updated = withLang(original, lang);
      if (updated && updated !== a.getAttribute('href')) {
        a.setAttribute('href', updated);
      }
    });
  }

  function getNested(obj, path) {
    return String(path || '')
      .split('.')
      .reduce((acc, part) => (acc && Object.prototype.hasOwnProperty.call(acc, part) ? acc[part] : undefined), obj);
  }

  function applyDictionary(dictionaries, lang = currentLang, root = global.document) {
    const valid = applyDocumentLang(lang);
    const dict = (dictionaries && (dictionaries[valid] || dictionaries.en)) || {};

    if (root && root.querySelectorAll) {
      root.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        const val = getNested(dict, key);
        if (typeof val === 'string') el.textContent = val;
      });
      root.querySelectorAll('[data-i18n-html]').forEach((el) => {
        const key = el.getAttribute('data-i18n-html');
        const val = getNested(dict, key);
        if (typeof val === 'string') el.innerHTML = val;
      });
      root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const key = el.getAttribute('data-i18n-placeholder');
        const val = getNested(dict, key);
        if (typeof val === 'string') el.placeholder = val;
      });
      root.querySelectorAll('[data-i18n-label]').forEach((el) => {
        const key = el.getAttribute('data-i18n-label');
        const val = getNested(dict, key);
        if (typeof val === 'string') {
          el.setAttribute('data-label', val);
          el.setAttribute('aria-label', val);
        }
      });
      root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
        const key = el.getAttribute('data-i18n-aria');
        const val = getNested(dict, key);
        if (typeof val === 'string') {
          el.setAttribute('aria-label', val);
        }
      });
    }

    syncLinks(root, valid);
    return valid;
  }

  function syncUrlParam(lang) {
    try {
      const url = new URL(global.location.href);
      if (lang === 'en') {
        url.searchParams.delete('lang');
      } else {
        url.searchParams.set('lang', lang);
      }
      global.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // Ignore history errors
    }
  }

  function setLang(lang, opts = {}) {
    const valid = applyDocumentLang(lang);
    syncUrlParam(valid);
    syncLinks(global.document, valid);

    const existingSelect = global.document.getElementById('languageSelect');
    if (existingSelect && existingSelect.value !== valid) {
      existingSelect.value = valid;
    }

    if (!opts.silent) {
      global.dispatchEvent(new CustomEvent('splus:langchange', { detail: { lang: valid } }));
    }
    return valid;
  }

  function mountLanguageSelect(containerSelector, opts = {}) {
    const existing = global.document.getElementById('languageSelect');
    if (existing) {
      existing.value = currentLang;
      if (!existing.dataset.splusBound) {
        existing.dataset.splusBound = '1';
        existing.addEventListener('change', (e) => {
          setLang(e.target.value);
        });
      }
      return existing;
    }

    const container =
      typeof containerSelector === 'string'
        ? global.document.querySelector(containerSelector)
        : containerSelector;
    if (!container) return null;

    const select = global.document.createElement('select');
    select.id = 'languageSelect';
    select.className = opts.className || 'lang-select';
    select.setAttribute('aria-label', 'Language selector');
    select.style.cssText =
      opts.style ||
      'border-radius:12px;border:1px solid #dfe3ea;background:#fff;padding:10px 12px;font:inherit;font-size:14px;font-weight:600;color:#0f1230;cursor:pointer;';

    LANG_LABELS.forEach((item) => {
      const opt = global.document.createElement('option');
      opt.value = item.value;
      opt.textContent = item.label;
      select.appendChild(opt);
    });
    select.value = currentLang;

    select.addEventListener('change', (e) => {
      setLang(e.target.value);
    });

    if (opts.prepend && container.firstChild) {
      container.insertBefore(select, container.firstChild);
    } else {
      container.appendChild(select);
    }
    return select;
  }

  function getLocaleTag(lang = currentLang) {
    const map = {
      en: 'en-US',
      fr: 'fr-FR',
      es: 'es-ES',
      pt: 'pt-PT',
      zh: 'zh-CN',
      ar: 'ar-MA'
    };
    return map[normalizeLang(lang) || 'en'] || 'en-US';
  }

  // Apply RTL and document lang as soon as script loads
  applyDocumentLang(currentLang);
  if (global.document) {
    if (global.document.readyState === 'loading') {
      global.document.addEventListener('DOMContentLoaded', () => {
        applyDocumentLang(currentLang);
        syncLinks(global.document, currentLang);
      });
    } else {
      syncLinks(global.document, currentLang);
    }
  }

  global.SplusI18n = {
    SUPPORTED_LANGS,
    LANG_LABELS,
    getLang: () => currentLang,
    setLang,
    withLang,
    syncLinks,
    applyDocumentLang,
    applyDictionary,
    getNested,
    mountLanguageSelect,
    getLocaleTag
  };
})(window);
