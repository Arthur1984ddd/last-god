(() => {
  'use strict';
  const lang = document.documentElement.lang;
  const t = (ru, en) => lang === 'ru' ? ru : en;
  const $ = id => document.getElementById(id);
  const audio = document.querySelector('audio');
  const list = Array.from(document.querySelectorAll('.chapter'));
  const seek = $('seek'), speed = $('speed'), advance = $('advance');
  const base = '../../audio/' + lang + '/';
  const key = 'last-god-audio-' + lang;
  const title = i => list[i].querySelector('.name').textContent;
  const chapter = () => {
    const m = /^#ch([1-9]\d?)$/.exec(location.hash);
    return m && list[+m[1] - 1] ? +m[1] - 1 : -1;
  };
  const clock = value => {
    const s = Math.floor(value);
    return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0');
  };
  let saved = {}, i = -1, pending = null, lastWrite = 0;
  let sequence = 0;
  try {
    saved = JSON.parse(localStorage.getItem(key)) || {};
    localStorage.setItem('last-god-lang',lang);
  } catch (_) {}
  if (Array.from(speed.options).some(o => +o.value === saved.rate)) speed.value = saved.rate;
  advance.checked = saved.advance !== false;
  function remember() {
    if (i < 0) return;
    const state = {index:i, time:pending === null ? audio.currentTime : pending,
      rate:+speed.value, advance:advance.checked};
    try { localStorage.setItem(key, JSON.stringify(state)); } catch (_) {}
    lastWrite = Date.now();
  }
  function progress() {
    const max = +seek.max;
    const here = Math.min(max, pending === null ? audio.currentTime || 0 : pending);
    seek.value = here;
    seek.style.setProperty('--pct', (100*here/max) + '%');
    $('elapsed').textContent = clock(here);
    $('duration').textContent = clock(Math.round(max));
    seek.setAttribute('aria-valuetext', clock(here) + ' / ' + clock(max));
  }
  function setPosition(value) {
    const pos = Math.max(0,Math.min(value,+seek.max));
    if (audio.readyState >= 1) {
      pending = null;
      audio.currentTime = pos;
    } else {
      pending = pos;
      if (audio.preload === 'none') audio.preload = 'metadata';
    }
    progress();
  }
  function state() {
    const running = !audio.paused && !audio.ended;
    $('play').classList.toggle('playing',running);
    $('play').setAttribute('aria-label',running ? t('Пауза','Pause') : t('Слушать','Play'));
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = running ? 'playing' : 'paused';
  }
  function fail() {
    $('status').textContent = t('Не удалось воспроизвести главу. Нажмите «Слушать» ещё раз или скачайте её.','Unable to play this chapter. Press Play to retry or download the chapter.');
    state();
  }
  async function play() {
    const turn = sequence;
    $('status').textContent = '';
    if (audio.error) { pending = pending === null ? audio.currentTime : pending; audio.load(); }
    try { await audio.play(); }
    catch (e) {
      if (turn !== sequence || e.name === 'AbortError') return;
      if (e.name === 'NotAllowedError') $('status').textContent = t('Нажмите «Слушать», чтобы продолжить.','Press Play to continue.');
      else fail();
    }
  }
  function toggle() { if (audio.paused || audio.ended) play(); else audio.pause(); }
  function choose(n, start = false, offset = 0, initial = false) {
    if (!list[n]) return;
    sequence++;
    if (i >= 0) {
      list[i].parentElement.classList.remove('selected');
      list[i].removeAttribute('aria-current');
      audio.pause();
    }
    i = n;
    const el = list[i], row = el.parentElement;
    row.classList.add('selected');
    el.setAttribute('aria-current','true');
    $('current').textContent = title(i);
    $('now').textContent = t('Глава ','Chapter ') + (i+1) + ' / ' + list.length;
    $('read').href = '../#ch' + (i+1);
    $('alt').hash = 'ch' + (i+1);
    $('single').href = el.href;
    $('single').download = row.querySelector('.get').download;
    $('prev').disabled = !i;
    $('next').disabled = i === list.length-1;
    $('status').textContent = '';
    seek.max = el.dataset.duration;
    pending = offset > 0 && offset < +seek.max - 1 ? offset : null;
    audio.preload = 'none';
    audio.src = el.href;
    audio.defaultPlaybackRate = audio.playbackRate = +speed.value;
    if (!initial) {
      history.replaceState(null,'','#ch'+(i+1));
      remember();
    }
    if ('mediaSession' in navigator && 'MediaMetadata' in window) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: title(i), artist: document.querySelector('.art p').textContent,
        album: document.querySelector('h1').textContent,
        artwork:[{src:'../../covers/cover-'+lang+'.jpg',type:'image/jpeg',sizes:'480x768'}]
      });
    }
    state();
    progress();
    if (start) play();
  }
  function move(step) { choose(i + step, !audio.paused || audio.ended); }
  audio.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) seek.max = audio.duration;
    if (pending !== null) setPosition(pending);
    audio.playbackRate = +speed.value;
    progress();
  });
  audio.addEventListener('timeupdate', () => {
    progress();
    if (!audio.paused && Date.now()-lastWrite >= 4000) remember();
  });
  audio.addEventListener('play', state);
  audio.addEventListener('playing', () => { state(); $('status').textContent = ''; remember(); });
  audio.addEventListener('pause', () => { state(); if (!audio.ended) remember(); });
  audio.addEventListener('error', fail);
  audio.addEventListener('ended', () => {
    if (advance.checked && i < list.length-1) choose(i+1,true);
    else { state(); remember(); }
  });
  $('play').onclick = toggle;
  $('prev').onclick = () => move(-1);
  $('next').onclick = () => move(1);
  function skip(seconds) { setPosition((pending === null ? audio.currentTime : pending)+seconds); remember(); }
  $('rew').onclick = () => skip(-15);
  $('fwd').onclick = () => skip(15);
  seek.oninput = () => setPosition(+seek.value);
  seek.onchange = remember;
  speed.onchange = () => { audio.defaultPlaybackRate = audio.playbackRate = +speed.value; remember(); };
  advance.onchange = remember;
  list.forEach((el,n) => el.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (i === n) toggle(); else choose(n,true);
    if (matchMedia('(max-width:850px)').matches || $('play').getBoundingClientRect().top < 0) {
      $('current').scrollIntoView({block:'center'});
      $('play').focus({preventScroll:true});
    }
  }));
  $('now').parentElement.onclick = e => {
    e.preventDefault();
    list[i].scrollIntoView({block:'center'});
    list[i].focus({preventScroll:true});
  };
  window.addEventListener('hashchange', () => {
    if (chapter() >= 0 && chapter() !== i) choose(chapter(),false);
  });
  window.addEventListener('pagehide',remember);
  document.addEventListener('visibilitychange', () => { if (document.hidden) remember(); });
  if ('mediaSession' in navigator) {
    const actions = {play, pause:()=>audio.pause(), previoustrack:()=>move(-1), nexttrack:()=>move(1),
      seekbackward:()=>skip(-15), seekforward:()=>skip(15), seekto:e=>setPosition(e.seekTime)};
    for (const action in actions) {
      try { navigator.mediaSession.setActionHandler(action,actions[action]); } catch (_) {}
    }
  }
  const resume = Number.isInteger(saved.index) && list[saved.index] ? saved.index : 0;
  const first = chapter() >= 0 ? chapter() : resume;
  choose(first,false,first === saved.index && Number.isFinite(saved.time) ? saved.time : 0,true);
  audio.controls = false;
  audio.hidden = true;
  $('controls').hidden = $('whole').hidden = advance.parentElement.hidden = false;

  // Each chapter carries both the AAC frames and their sample sizes. Retain Blob
  // slices so the full M4B can be saved without another in-memory audio copy.
  const whole = $('whole'), job = $('job'), ready = $('ready'), notice = $('notice');
  const meter = job.querySelector('progress');
  let transfer;
  async function download() {
    if (transfer) return;
    if (ready.href) { ready.click(); return; }
    const ctrl = new AbortController();
    transfer = ctrl;
    whole.hidden = true;
    job.hidden = false;
    meter.value = 0;
    notice.textContent = t('Подготовка книги…','Preparing book…');
    let loaded = 0;
    try {
      const response = await fetch(base+'manifest.json',{signal:ctrl.signal});
      if (!response.ok) throw Error('manifest');
      const m = await response.json();
      if (m.version !== 1 || m.chapters.length !== list.length) throw Error('edition');
      const total = m.dataSize + m.chapters.reduce((n,ch)=>n+ch.size,0);
      async function fetchPart(part) {
        for (let attempt = 0; ; attempt++) {
          try {
            const r = await fetch(base+part.file,{signal:ctrl.signal});
            if (!r.ok) throw Error('audio');
            const data = await r.blob();
            if (data.size !== part.size) throw Error('size');
            loaded += data.size;
            meter.value = Math.floor(loaded * 100 / total);
            notice.textContent = t('Загрузка книги','Downloading book') + ' · ' + meter.value + '%';
            return data;
          } catch (e) {
            if (ctrl.signal.aborted || attempt >= 2) throw e;
            await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)));
          }
        }
      }
      const queue = [{file:'book.bin',size:m.dataSize}, ...m.chapters];
      const files = [];
      let index = 0;
      async function worker() {
        while (index < queue.length && !ctrl.signal.aborted) {
          const j = index++, ch = queue[j];
          files[j] = ch.master ? new Blob(await Promise.all(ch.master.map(fetchPart))) : await fetchPart(ch);
          if (files[j].size !== ch.size) throw Error('chapter');
        }
      }
      await Promise.all([worker(),worker(),worker()]);
      if (ctrl.signal.aborted) throw Error('cancel');
      const result = new Blob(m.parts.map(([j,a,b])=>files[j].slice(a,b)), {type:'audio/mp4'});
      if (result.size !== m.size) throw Error('book');
      ready.download = m.file;
      ready.href = URL.createObjectURL(result);
      ready.hidden = false;
      notice.textContent = t('Книга готова. Если скачивание не началось, нажмите на ссылку.','Your book is ready. If the download did not start, use the link below.');
      ready.textContent = t('Сохранить книгу','Save audiobook') + ' · M4B';
      ready.click();
      if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({path:'download/'+lang+'/m4b',title:m.title,event:true});
    } catch (e) {
      notice.textContent = ctrl.signal.aborted ? '' : t('Не удалось загрузить книгу. Проверьте соединение и повторите попытку.','Download failed. Check your connection and try again.');
      ctrl.abort();
    } finally {
      transfer = null;
      job.hidden = true;
      whole.hidden = !ready.hidden;
    }
  }
  whole.onclick = download;
  $('cancel').onclick = () => { if (transfer) transfer.abort(); };
})();
