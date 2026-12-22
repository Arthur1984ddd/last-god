(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const scene = $('scene');
  const locale = window.BookLocale;
  const nested = Boolean(document.body.dataset.edition);
  const base = nested ? '../../' : '../';
  const editionURL = () => new URL(base+'control/'+locale.lang+'/',location.href);
  let story, path;

  // Canonical addresses use a real page per edition. Keep old ?lang= links
  // at their original depth so their relative image and font URLs stay valid.
  function syncAddress() {
    const url = new URL(location.href);
    if (nested) {
      url.pathname = editionURL().pathname;
      url.searchParams.delete('lang');
    } else url.searchParams.set('lang',locale.lang);
    url.hash = path.length ? 'path=' + path.join('') : '';
    if (url.href !== location.href) history.replaceState(null,'',url.href);
  }

  function fromLocation() {
    const match = /^#path=([01]{1,7})$/.exec(location.hash);
    return match ? Array.from(match[1], Number) : [];
  }
  function element(tag, value, cls) {
    const el = document.createElement(tag);
    if (value) el.textContent = value;
    if (cls) el.className = cls;
    return el;
  }
  function button(label, handler, cls) {
    const b = element('button', label, cls);
    b.type = 'button';
    b.addEventListener('click', handler);
    return b;
  }
  function number(n) {
    return n.toLocaleString(locale.lang === 'ar' ? 'ar-u-nu-arab' : locale.lang);
  }
  function visit(choices, focus = true) {
    path = choices;
    draw(focus);
  }

  // Each ending follows concrete town decisions. No simulated risk percentages.
  function endingFor([goal, records, test, gates, cooling, archive, handover]) {
    if (!handover) {
      if (!archive) return 0;                     // Apprentices can act.
      if (!gates && cooling) return 5;           // Both keeper and mill remain.
      return 1;
    }
    if (!archive && gates) return 4;            // Tower can use the bypass.
    if (!records && !cooling) return 6;         // Records and computing capacity.
    return goal ? 3 : 2;
  }
  function coda(n) {
    if (n === 0) return story.endingsNotes[0][path[4]];
    if (n === 1) return story.endingsNotes[1][path[3]];
    if (path[6]) return story.endingsNotes[2][path[3]];
    return '';
  }
  function readingList(n) {
    const primary = [21,15,20,20,57,32,44][n];
    const second = path[2] ? 23 : 24;
    const research = (n === 5 || path[4] === 0) ? 32 : second;
    const nav = element('nav', '', 'chapters');
    nav.setAttribute('aria-label', story.next);
    for (const ch of [primary, second]) {
      const a = element('a');
      a.href = base+locale.lang+'/#ch'+ch;
      a.append(element('span',story.chapter.replace('#',number(ch))),document.createTextNode(story.chapters[ch]));
      nav.append(a);
    }
    $('science').href = base+'science/?lang='+locale.lang+'#'+locale.lang+'-'+research;
    return nav;
  }
  async function share(n, status) {
    const url = editionURL();
    url.hash = 'path=' + path.join('');
    const title = story.endings[n][0]+' · '+story.title;
    status.replaceChildren();
    if (navigator.share) {
      try { await navigator.share({title,text:title,url:url.href}); return; }
      catch(e) { if(e.name === 'AbortError')return; }
    }
    try {
      await navigator.clipboard.writeText(url.href);
      status.textContent = story.copied;
    } catch (_) {
      const field = element('input');
      field.type = 'text';
      field.readOnly = true;
      field.dir = 'ltr';
      field.value = url.href;
      field.setAttribute('aria-label',story.manual);
      status.append(story.manual,field);
      field.focus();
      field.select();
    }
  }
  function result() {
    const n = endingFor(path);
    const [caption, text] = story.endings[n];
    const heading = element('h1',caption);
    heading.id = 'question';
    const lead = element('p',text);
    lead.id = 'lead';
    scene.append(heading,lead);
    const extra = coda(n);
    if (extra) scene.append(element('p',extra,'echo'));
    const status = element('div');
    status.id = 'shared';
    status.setAttribute('role','status');
    scene.append(button(story.share,()=>share(n,status),'primary'),status,
      element('h2',story.next),readingList(n));
    document.title = caption+' · '+story.title;
  }
  function question(i) {
    const s = story.stages[i];
    if (i === 0) scene.append(element('h1',story.title));
    const lead = element('p',i ? story.stages[i-1][2+2*path[i-1]] : story.intro,i ? 'effect' : '');
    lead.id = 'lead';
    scene.append(lead);
    const prior = {2:0,5:1,6:2}[i];
    if (prior !== undefined) scene.append(element('p',story.echo[prior][path[prior]],'echo'));
    const heading = element(i ? 'h1':'h2',s[0], i ? 'mid' : '');
    heading.id = 'question';
    const choices = element('div','','choices');
    [0,1].forEach(option=>{
      const b = button('',()=>visit([...path,option]));
      const mark = element('b',option ? 'Ⅱ' : 'Ⅰ');
      mark.setAttribute('aria-hidden','true');
      b.append(mark,element('span',s[1+2*option]));
      choices.append(b);
    });
    scene.append(heading,choices);
    document.title=story.title+' · '+story.book;
  }
  function draw(focus = false) {
    story=window.RiverStories[locale.lang];
    syncAddress();
    const i=path.length,total=story.stages.length;
    const finished=i===total;
    $('book').textContent=story.book;
    $('home').href=base+'?lang='+locale.lang;
    $('kind').textContent=story.kind;
    $('position').textContent=finished ? story.ending : story.step+' '+number(i+1)+' / '+number(total);
    $('note').textContent=story.note;
    $('read').textContent=story.read;
    $('read').href= base+locale.lang+'/#ch1';
    $('science').textContent=story.science;
    $('science').href=base+'science/?lang='+locale.lang;
    $('back').textContent=story.back;
    $('back').hidden=!i;
    $('restart').textContent=story.restart;
    $('restart').hidden=i<2;
    $('record').hidden=!i;
    $('decisions').textContent=story.extras;
    $('log').replaceChildren();
    if (!i) $('record').open=false;
    $('steps').replaceChildren();
    story.stages.forEach((stage,k)=>{
      $('steps').append(element('span','',k<i?'chosen':k===i?'present':''));
      if(k>=i)return;
      const answer=path[k];
      const entry=element('li',stage[1+answer*2]);
      if(k<total-1)entry.append(element('p',stage[2+answer*2]));
      $('log').append(entry);
    });
    scene.replaceChildren();
    if(finished) result(); else question(i);
    const link=editionURL();
    const social=new URL('../../social/'+locale.lang+'.jpg',link).href;
    const region={ar:'ar_AR',en:'en_US',ru:'ru_RU',fr:'fr_FR',he:'he_IL',es:'es_ES',hi:'hi_IN',zh:'zh_CN'}[locale.lang];
    document.querySelector('link[rel="canonical"]').href=link.href;
    document.querySelector('meta[property="og:url"]').content=link.href;
    document.querySelector('meta[property="og:image"]').content=social;
    document.querySelector('meta[property="og:image:alt"]').content=story.book;
    document.querySelector('meta[property="og:locale"]').content=region;
    document.querySelector('meta[property="og:site_name"]').content=story.book;
    document.querySelector('meta[name="twitter:title"]').content=story.title;
    document.querySelector('meta[name="twitter:description"]').content=story.intro;
    document.querySelector('meta[name="twitter:image"]').content=social;
    document.querySelector('meta[name="twitter:image:alt"]').content=story.book;
    document.querySelector('meta[property="og:title"]').content=story.title;
    document.querySelector('meta[property="og:description"]').content=story.intro;
    document.querySelector('meta[name="description"]').content=story.intro;
    if(focus){
      scene.focus({preventScroll:true});
      if($('kind').getBoundingClientRect().top<0) $('kind').scrollIntoView({block:'start'});
    }
  }
  path=fromLocation();
  locale.picker($('language'),()=>draw());
  $('back').addEventListener('click',()=>visit(path.slice(0,-1)));
  $('restart').addEventListener('click',()=>visit([]));
  window.addEventListener('hashchange',()=>{ path=fromLocation(); draw(true); });
  draw();
  $('play').hidden=false;
})();
