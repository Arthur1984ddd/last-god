(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const lang = document.documentElement.lang;
  const contents = byId('contents');
  const bar = byId('tools');
  const share = byId('share');
  const message = byId('result');
  const chapterNumber = byId('number');
  const track = byId('track');
  const article = document.querySelector('article');
  const heads = Array.from(article.querySelectorAll('h3.chapter'));
  const links = Array.from(contents.querySelectorAll('nav a'));
  const blocks = Array.from(article.children);
  const indices = heads.map(el => blocks.indexOf(el));
  const key = 'last-god-place-' + lang;
  const resume = byId('resume-action');
  let mark, active = -1, frame = 0, saveTimer, clearTimer;
  try {
    localStorage.setItem('last-god-lang', lang);
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && Number.isInteger(saved.chapter) && heads[saved.chapter]) mark = saved;
  } catch (_) {}

  // The book link resumes audio; the compact bar follows the current text chapter.
  let chapterAudio;
  if ((lang === 'ru' || lang === 'en') && share.parentNode) {
    const label = lang === 'ru' ? 'Слушать' : 'Listen';
    const bookAudio = document.createElement('a');
    bookAudio.href = 'audio/';
    bookAudio.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 16v-3a9 9 0 0 1 18 0v3M3 14h4v7H5a2 2 0 0 1-2-2Zm18 0h-4v7h2a2 2 0 0 0 2-2Z"/></svg><span></span>';
    bookAudio.lastElementChild.textContent = label;
    resume.parentNode.append(bookAudio);
    chapterAudio = bookAudio.cloneNode(true);
    chapterAudio.className = 'chapter-audio';
    share.parentNode.classList.add('with-audio');
    share.before(chapterAudio);
  }

  function count(path, title) {
    if (window.goatcounter && window.goatcounter.count)
      window.goatcounter.count({path, title, event:true});
  }

  function showMark() {
    if (!mark) return;
    if (!resume.hidden && resume.dataset.chapter === String(mark.chapter)) return;
    resume.dataset.chapter = mark.chapter;
    const oldTop = article.getBoundingClientRect().top;
    resume.hidden = false;
    byId('resume-title').textContent = (mark.chapter + 1) + ' · ' + heads[mark.chapter].textContent;
    // Some mobile browsers lack scroll anchoring when the header grows.
    const shift = article.getBoundingClientRect().top - oldTop;
    if (shift && oldTop < 150) window.scrollBy(0, shift);
  }

  // Store a block, not a viewport coordinate. Wrapping changes on rotation.
  function seek(nodes, line) {
    let lo = 0, hi = nodes.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (nodes[mid].getBoundingClientRect().top <= line) lo = mid + 1;
      else hi = mid;
    }
    return lo - 1;
  }

  function save() {
    clearTimeout(saveTimer);
    const line = bar.offsetHeight + 24;
    if (article.getBoundingClientRect().top > line + 75) return;
    const chapter = Math.max(0, seek(heads, line + 64));
    const index = Math.max(indices[chapter], seek(blocks, line));
    const rect = blocks[index].getBoundingClientRect();
    const offset = Math.max(0, index - indices[chapter]);
    const part = offset && rect.height ? Math.max(0, Math.min(.99, (line - rect.top) / rect.height)) : 0;
    mark = {chapter, offset, part};
    try { localStorage.setItem(key, JSON.stringify(mark)); } catch (_) {}
    showMark();
  }

  function restore() {
    contents.open = false;
    const chapter = mark ? mark.chapter : 0;
    const start = indices[chapter];
    const index = start + (mark && Number.isInteger(mark.offset) ? mark.offset : 0);
    const valid = index > start && index < (indices[chapter + 1] || blocks.length);
    const target = valid ? blocks[index] : heads[chapter];
    if (valid) {
      const part = Number.isFinite(mark.part) ? Math.max(0, Math.min(.99, mark.part)) : 0;
      const rect = target.getBoundingClientRect();
      window.scrollBy(0, Math.round(rect.top + rect.height * part - bar.offsetHeight - 24));
    } else target.scrollIntoView();
    if (mark) count('resume/' + lang, heads[chapter].textContent);
    update();
  }

  function update() {
    frame = 0;
    const line = bar.offsetHeight + Math.max(84, Math.min(100, window.innerHeight * .2));
    const visible = seek(heads, line);
    const next = visible < 0 && mark && article.getBoundingClientRect().top > line ? mark.chapter : Math.max(0, visible);
    if (next !== active) {
      message.textContent = '';
      if (active >= 0) links[active].removeAttribute('aria-current');
      active = next;
      links[active].setAttribute('aria-current','location');
      chapterNumber.textContent = active + 1;
      if (chapterAudio) {
        const label = (lang === 'ru' ? 'Слушать главу ' : 'Listen to chapter ') + (active + 1);
        chapterAudio.href = 'audio/#ch' + (active + 1);
        chapterAudio.title = label + ' · ' + heads[active].textContent;
        chapterAudio.setAttribute('aria-label', chapterAudio.title);
      }
      share.title = share.getAttribute('aria-label') + ' · ' + heads[active].textContent;
    }
    const box = article.getBoundingClientRect();
    const progress = (bar.offsetHeight - box.top) / Math.max(1, box.height - innerHeight + bar.offsetHeight);
    track.style.width = Math.min(100, Math.max(0, 100 * progress)) + '%';
    clearTimeout(saveTimer);
    if (!document.hidden) saveTimer = setTimeout(save, 800);
  }

  function showContents() {
    contents.open = true;
    contents.scrollIntoView();
    contents.querySelector('summary').focus({preventScroll:true});
  }
  document.querySelectorAll('a[href="#contents"]').forEach(link => {
    link.addEventListener('click', () => { save(); showContents(); });
  });
  contents.querySelector('nav').addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    contents.open = false;
    byId(a.hash.slice(1)).scrollIntoView();
  });
  resume.addEventListener('click', e => {
    e.preventDefault();
    restore();
  });

  // Trigger the device share sheet when possible. A denied clipboard still
  // leaves the reader with a selectable URL, without a dialog or a login.
  function copied() {
    message.textContent = share.dataset.copied;
    clearTimer = setTimeout(() => message.textContent = '', 2600);
  }
  share.addEventListener('click', async () => {
    update();
    const chapter = active + 1;
    const title = heads[active].textContent + ' · ' + document.querySelector('h1').textContent;
    const url = location.protocol === 'file:'
      ? 'https://arthur1984ddd.github.io/last-god/' + lang + '/#ch' + chapter
      : new URL('./' + chapter + '/', location.href).href;
    clearTimeout(clearTimer);
    message.textContent = '';
    if (navigator.share) {
      try {
        await navigator.share({title, url});
        count('share/' + lang + '/' + chapter, title);
        return;
      } catch (e) { if (e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      copied();
      count('copy/' + lang + '/' + chapter, title);
    } catch (_) {
      message.textContent = share.dataset.copy;
      const input = document.createElement('input');
      input.readOnly = true;
      input.dir = 'ltr';
      input.value = url;
      input.setAttribute('aria-label', share.dataset.copy);
      message.append(input);
      input.focus();
      input.select();
      input.addEventListener('blur', () => message.textContent = '');
      input.addEventListener('keydown', e => { if (e.key === 'Escape') share.focus(); });
    }
  });

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  bar.hidden = false;
  showMark();
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('pagehide', save);
  addEventListener('pageshow', schedule);
  addEventListener('hashchange', () => {
    if (location.hash === '#contents') showContents();
    if (location.hash === '#resume') restore();
    schedule();
  });
  if (location.hash === '#contents') showContents();
  if (location.hash === '#resume') restore();
  update();

  // Count a chapter once after three seconds in view, excluding background
  // tabs. Preserve the existing event names for comparison with old reports.
  if (!('IntersectionObserver' in window)) return;
  const pending = new Map();
  const seen = new Set();
  const last = article.lastElementChild;
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const el = entry.target;
      if (!entry.isIntersecting || document.hidden) {
        clearTimeout(pending.get(el));
        pending.delete(el);
      } else if (!pending.has(el) && !seen.has(el)) {
        pending.set(el, setTimeout(() => {
          pending.delete(el);
          if (document.hidden) return;
          const rect = el.getBoundingClientRect();
          if (rect.bottom <= bar.offsetHeight || rect.top >= innerHeight) return;
          seen.add(el);
          io.unobserve(el);
          const id = el === last ? 'end' : String(heads.indexOf(el) + 1).padStart(2,'0');
          count('read/' + lang + '/' + id, id + '. ' + el.textContent);
        }, 3000));
      }
    });
  }, {rootMargin:'-' + bar.offsetHeight + 'px 0px 0px'});
  function observe() {
    heads.concat(last).forEach(el => { if (!seen.has(el)) io.observe(el); });
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { observe(); schedule(); return; }
    save();
    io.disconnect();
    pending.forEach(timer => clearTimeout(timer));
    pending.clear();
  });
  observe();
})();
