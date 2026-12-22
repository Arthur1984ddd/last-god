// Structured data is also emitted in the HTML for crawlers without JavaScript.
(() => {
  'use strict';
  const home = 'https://arthur1984ddd.github.io/last-god/';
  const slug = /^(?:ru|en|he|ar|fr|es|hi|zh)$/;
  function page(section, lang, text) {
    if (!slug.test(lang) || !['letters', 'control'].includes(section)) throw Error('Unknown edition');
    const url = home + section + '/' + lang + '/';
    const edition = home + lang + '/';
    const book = {'@type':'Book', '@id':edition + '#book', name:text.book, url:edition, inLanguage:lang};
    const base = {
      '@context':'https://schema.org',
      '@type':'WebPage', '@id':url + '#page', url,
      name:text.title, description:text.intro, inLanguage:lang,
      image:home + 'social/' + lang + '.jpg', isAccessibleForFree:true,
      isPartOf:{'@type':'WebSite','@id':home + '#site',url:home}
    };
    if (section === 'letters') {
      base.isBasedOn = {'@type':'Chapter','@id':edition + '58/#chapter', position:58,
        url:edition + '58/', inLanguage:lang, isPartOf:book};
    } else {
      base.mainEntity = {'@type':'Game','@id':url + '#game',url, name:text.title,
        description:text.intro, genre:text.kind, inLanguage:lang, isAccessibleForFree:true,
        isBasedOn:book};
    }
    return JSON.stringify(base).replace(/</g, '\\u003c');
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = page;
    return;
  }
  const data = document.getElementById('interactive-data');
  const section = data?.dataset.section;
  const texts = section === 'control' ? window.RiverStories : window.LetterEditions;
  if (!data || !texts) return;
  function update() {
    const lang = document.documentElement.lang;
    if (slug.test(lang) && texts[lang]) data.textContent = page(section,lang,texts[lang]);
  }
  update();
  document.addEventListener('change', event => {
    if (event.target.matches('select.book-language')) update();
  });

  // Only count the page and fixed book links. No automatic event binding,
  // drafts, decision paths, result titles, arbitrary query strings or referrers.
  const gc = window.goatcounter;
  if (!gc || !gc.no_onload || !gc.no_events || typeof gc.count !== 'function') return;
  function log(action) {
    const lang = document.documentElement.lang;
    // The shared counter always appends location.search, even for custom events.
    if (location.search || !slug.test(lang) || !texts[lang]) return;
    const path = action === 'epub' || action === 'fb2'
      ? 'download/' + lang + '/' + action
      : action ? section + '/' + lang + '/' + action : '/last-god/' + section + '/' + lang + '/';
    try {
      gc.count({path, title:action || texts[lang].title, event:!!action, referrer:''});
    } catch (_) { /* Reading and downloading do not require analytics. */ }
  }
  if (!document.hidden) log();
  else document.addEventListener('visibilitychange', function visible() {
    if (document.hidden) return;
    document.removeEventListener('visibilitychange', visible);
    log();
  });
  const allowed = section === 'control' ? ['read'] : ['read23','read58','read59','start','audio58','epub','fb2'];
  for (const id of allowed) {
    const link = document.getElementById(id);
    if (!link) continue;
    const record = () => { if (!link.hidden && link.hasAttribute('href')) log(id); };
    link.addEventListener('click', record);
    link.addEventListener('auxclick', event => { if (event.button === 1) record(); });
  }
})();
