(() => {
  'use strict';
  const names = {ru:'Русский',en:'English',he:'עברית',es:'Español',fr:'Français',ar:'العربية',hi:'हिन्दी',zh:'中文'};
  const labels = {ru:'Язык',en:'Language',he:'שפה',es:'Idioma',fr:'Langue',ar:'اللغة',hi:'भाषा',zh:'语言'};
  const valid = l => Object.prototype.hasOwnProperty.call(names, l);
  const key = 'last-god-lang';
  function resolve() {
    const requested = new URLSearchParams(location.search).get('lang');
    if (valid(requested)) return requested;
    const route = document.currentScript?.dataset.edition;
    if (valid(route)) return route;
    try {
      const stored = localStorage.getItem(key);
      if (valid(stored)) return stored;
    } catch (_) {}
    for (const language of navigator.languages || [navigator.language || '']) {
      const base = language.toLowerCase().split('-')[0];
      if (base === 'iw') return 'he';
      if (valid(base)) return base;
    }
    return 'en';
  }
  let lang;
  function set(l) {
    if (!valid(l)) return;
    lang = l;
    document.documentElement.lang = l;
    document.documentElement.dir = ['he','ar'].includes(l) ? 'rtl' : 'ltr';
    try { localStorage.setItem(key, l); } catch (_) {}
  }
  set(resolve());
  function picker(target, onChange) {
    const select = document.createElement('select');
    select.className = 'book-language';
    for (const [code,name] of Object.entries(names)) {
      const option = document.createElement('option');
      option.lang = option.value = code;
      option.dir = 'auto';
      option.textContent = name;
      select.append(option);
    }
    function sync() {
      select.value = lang;
      select.setAttribute('aria-label', labels[lang]);
    }
    sync();
    select.addEventListener('change', () => {
      const next = select.value;
      if (!valid(next) || next === lang) return;
      const url = new URL(location.href);
      url.searchParams.set('lang', next);
      if (!onChange) { location.assign(url.href); return; }
      set(next);
      sync();
      history.replaceState(null, '', url);
      onChange(next);
    });
    window.addEventListener('pageshow', sync);
    target.replaceWith(select);
    return select;
  }
  const style = document.createElement('style');
  style.textContent = `
    select.book-language{appearance:auto;width:auto;min-width:0;max-width:100%;min-height:42px;padding:.42rem .62rem;font:500 1rem/1.35 system-ui,sans-serif;letter-spacing:normal;color:#f2ce83;background:#19120c;border:1px solid #775932;border-radius:.33rem;cursor:pointer;color-scheme:dark}
    select.book-language:focus-visible{outline:2px solid #f2ce83;outline-offset:3px}
    html:is(:lang(he),:lang(ar),:lang(hi),:lang(zh)) body :is(h1,h2,h3,small,.eyebrow,.name,blockquote,summary,.kicker,.tag){font-family:system-ui,sans-serif;line-height:1.38;letter-spacing:normal}
    html:is(:lang(he),:lang(ar),:lang(hi),:lang(zh)) body :is(p,li,button,a,label,textarea){letter-spacing:normal}
    html[dir=rtl] :is(header,nav) a svg.i-arrow{transform:scaleX(-1)}
    @media print{select.book-language{display:none}}
  `;
  document.head.append(style);
  window.BookLocale = {get lang(){return lang;}, picker, names};
})();
