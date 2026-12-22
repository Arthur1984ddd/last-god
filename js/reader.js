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
  // Keep the meter's layout fixed while the page scrolls, including RTL editions.
  track.style.width = '100%';
  track.style.transformOrigin = document.documentElement.dir === 'rtl' ? 'right' : 'left';
  track.style.transform = 'scaleX(0)';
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

  const scienceLabels = {"ru":"Уголок науки","en":"Science Corner","he":"פינת המדע","es":"El rincón de la ciencia","fr":"Le coin des sciences","ar":"ركن العلوم","hi":"विज्ञान का कोना","zh":"科学角"};
  if (scienceLabels[lang]) {
    document.querySelectorAll('header .links, footer .links:first-of-type').forEach(group => {
      if (group.querySelector?.('[data-science]')) return;
      const link = document.createElement('a');
      link.href = '../science/' + lang + '/';
      link.hreflang = lang;
      link.textContent = scienceLabels[lang];
      link.dataset.goatcounterClick = 'science/' + lang;
      group.prepend(link);
    });
  }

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
    const barHeight = bar.offsetHeight;
    const line = barHeight + Math.max(84, Math.min(100, window.innerHeight * .2));
    const visible = seek(heads, line);
    const box = article.getBoundingClientRect();
    const next = visible < 0 && mark && box.top > line ? mark.chapter : Math.max(0, visible);
    const progress = (barHeight - box.top) / Math.max(1, box.height - innerHeight + barHeight);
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
    track.style.transform = 'scaleX(' + Math.min(1, Math.max(0, progress)) + ')';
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
  const editionTools = {
    "ru": [
      "Цитата",
      "Создать карточку. Можно выделить до 360 знаков в главе.",
      "Создать карточку из выделенного текста",
      "Смотреть фильм",
      "Оживить иллюстрацию",
      "Пауза",
      "Кот в деревянном ящике",
      "Башня у мелеющей реки",
      "Росток яблони",
      "Карточки с цитатами",
      "Моя история",
      "Семь лет до яблока",
      "Карта писем человечества"
    ],
    "en": [
      "Quote",
      "Make a quote card. You can select up to 360 characters in this chapter.",
      "Turn selection into a quote card",
      "Watch film",
      "Animate illustration",
      "Pause",
      "A cat in a wooden box",
      "The Tower by a dwindling river",
      "An apple seedling",
      "Quote cards",
      "My story",
      "Seven Years to the First Apple",
      "Letters from Earth"
    ],
    "he": [
      "ציטוט",
      "צרו כרטיס ציטוט. אפשר לסמן עד 360 תווים בפרק.",
      "יצירת כרטיס מהטקסט המסומן",
      "לצפייה בסרט",
      "הנפשת האיור",
      "השהיה",
      "חתול בתיבת עץ",
      "המגדל ליד הנהר ההולך ומתייבש",
      "נבט של עץ תפוח",
      "כרטיסי ציטוטים",
      "הסיפור שלי",
      "שבע שנים עד התפוח הראשון",
      "מפת מכתבי האנושות"
    ],
    "es": [
      "Cita",
      "Crea una tarjeta con una cita. Puedes seleccionar hasta 360 caracteres del capítulo.",
      "Crear una tarjeta con el texto seleccionado",
      "Ver el corto",
      "Animar la ilustración",
      "Pausa",
      "Un gato en una caja de madera",
      "La Torre junto a un río que se seca",
      "Un manzano recién brotado",
      "Tarjetas con citas",
      "Mi historia",
      "Siete años hasta la primera manzana",
      "Mapa de las cartas de la humanidad"
    ],
    "fr": [
      "Citation",
      "Créez une carte en sélectionnant jusqu’à 360 caractères dans ce chapitre.",
      "Créer une carte avec le passage sélectionné",
      "Voir le film",
      "Animer l’illustration",
      "Pause",
      "Un chat dans une caisse en bois",
      "La Tour au bord d’un fleuve qui se tarit",
      "Une jeune pousse de pommier",
      "Citations en images",
      "Mon histoire",
      "Sept ans avant la première pomme",
      "La carte des lettres de l’humanité"
    ],
    "ar": [
      "اقتباس",
      "أنشئ بطاقة اقتباس. يمكنك تحديد ما يصل إلى 360 حرفًا من الفصل.",
      "أنشئ بطاقة من النصّ المحدّد",
      "شاهد الفيلم",
      "حرّك الرسم",
      "إيقاف مؤقّت",
      "قطّ في صندوق خشبيّ",
      "البرج بجوار نهر ينحسر ماؤه",
      "برعم شجرة تفّاح",
      "بطاقات الاقتباسات",
      "قصّتي",
      "سبع سنوات حتى التفّاحة الأولى",
      "خريطة رسائل البشرية"
    ],
    "hi": [
      "उद्धरण",
      "उद्धरण कार्ड बनाने के लिए इस अध्याय से अधिकतम 360 अक्षर चुनें।",
      "चुने हुए अंश का कार्ड बनाएँ",
      "फ़िल्म देखें",
      "चित्र में हलचल देखें",
      "रोकें",
      "लकड़ी के बक्से में एक बिल्ला",
      "सूखती नदी के किनारे मीनार",
      "सेब का अंकुर",
      "उद्धरण कार्ड",
      "मेरी कहानी",
      "पहले सेब तक सात साल",
      "मानवता के पत्रों का नक्शा"
    ],
    "zh": [
      "摘录",
      "制作摘录卡片。可在本章中选取至多360个字符。",
      "用选中的文字制作卡片",
      "观看短片",
      "播放动态插图",
      "暂停",
      "木箱里的猫",
      "渐渐干涸的河边有一座塔",
      "苹果树幼苗",
      "摘录卡片",
      "我的故事",
      "离第一个苹果还有七年",
      "人类来信地图"
    ]
  };
  const ui=editionTools[lang];
  if (ui) {
    share.parentNode.classList.add('with-audio');
    document.querySelectorAll('a[href^="../press/"]').forEach(a=>{
      a.href='../press/'+lang+'/';
      a.hreflang=lang;
    });
    document.querySelectorAll('a[href="../#languages"]').forEach(a=>a.href='../?lang='+lang+'#languages');
    const quote = document.createElement('a');
    quote.className = 'chapter-quote';
    quote.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19v-7Q3 5 10 4v3q-4 1-4 5h4v7ZM14 19v-7q0-7 7-8v3q-4 1-4 5h4v7Z"/></svg><span></span>';
    quote.lastChild.textContent = ui[0];
    (chapterAudio || share).before(quote);
    const base = '../quotes/' + lang + '/';
    const hint = ui[1];
    function chapterOf(node) {
      if (!node || !article.contains(node)) return 0;
      const el = node.nodeType === 1 ? node : node.parentElement;
      if (el.closest('aside')) return 0;
      let p = el;
      while (p && p.parentElement !== article) p = p.parentElement;
      while (p && !p.matches('h2,h3')) p = p.previousElementSibling;
      return heads.indexOf(p) + 1;
    }
    function quoteLink() {
      const sel = window.getSelection();
      const n = sel && !sel.isCollapsed && chapterOf(sel.anchorNode);
      const selected = n && n === chapterOf(sel.focusNode) ? sel.toString().replace(/\s+/gu,' ').trim() : '';
      const valid = selected && Array.from(selected).length <= 360;
      quote.href = valid ? base + '#' + new URLSearchParams({ch:n,text:selected}) : base + '?ch=' + chapterNumber.textContent;
      quote.title = valid ? ui[2] : hint;
      quote.setAttribute('aria-label',quote.title);
      quote.classList.toggle('picked',Boolean(valid));
    }
    quote.addEventListener('mousedown', e => { if (quote.classList.contains('picked')) e.preventDefault(); });
    new MutationObserver(quoteLink).observe(chapterNumber,{childList:true});
    document.addEventListener('selectionchange',quoteLink);
    quoteLink();
    const authors = document.querySelector('.authors');
    if (authors) {
      const a = document.createElement('a');
      a.href = '../about/' + lang + '/';
      a.textContent = authors.textContent;
      a.title = ui[10];
      authors.replaceChildren(a);
    }
    const extras = document.querySelector('header .links');
    if (extras) {
      const a = document.createElement('a');
      a.href = base;
      a.textContent = ui[9];
      a.title = hint;
      extras.prepend(a);
    }
    const endLinks=document.querySelector('footer .links:first-of-type');
    if(endLinks) for(const [section,label] of [['letters',ui[11]],['map',ui[12]]]){
      const link=document.createElement('a');
      link.href='../'+section+'/'+lang+'/';
      link.textContent=label;
      endLinks.append(link);
    }
    // Keep the reading path quiet. A film opens only when its link is selected.
    [1,9,12,19,57].forEach(n => {
      const head = byId('ch'+n);
      if (!head) return;
      const link = document.createElement('a');
      link.href = '../films/' + lang + '/' + n + '/';
      link.textContent = ui[3] + ' · 0:24';
      link.setAttribute('aria-label', link.textContent + ' · ' + head.textContent.trim());
      const scene = document.createElement('aside');
      scene.className = 'vignette';
      scene.append(link);
      let end = head;
      while (end.nextElementSibling && !end.nextElementSibling.matches('h2,h3')) end = end.nextElementSibling;
      end.after(scene);
    });
    const descriptions = ui.slice(6,9);
    [23,32,58].forEach((n,i) => {
      const head = byId('ch'+n);
      if (!head) return;
      const scene = document.createElement('aside');
      scene.className = 'vignette';
      const prefix = '../films/' + n;
      const clip = document.createElement('video');
      clip.width = 90; clip.height = 160;
      clip.muted = clip.defaultMuted = clip.loop = clip.playsInline = true;
      clip.preload = 'none';
      clip.setAttribute('aria-label',descriptions[i]);
      const group = document.createElement('div');
      const see = document.createElement('a');
      see.href = '../films/' + lang + '/' + n + '/';
      see.textContent = ui[3] + ' · 0:44';
      const control = document.createElement('button');
      control.type = 'button';
      const playLabel = ui[4];
      control.textContent = playLabel;
      let loaded = false,auto = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) && !(navigator.connection && navigator.connection.saveData);
      function prepare() {
        if (loaded) return;
        loaded = true; clip.poster = prefix+'.webp'; clip.src = prefix+'.mp4';
      }
      function play() {prepare();clip.play().catch(()=>{});}
      clip.onplaying = () => control.textContent = ui[5];
      clip.onpause = () => control.textContent = playLabel;
      clip.onerror = () => {control.hidden = true;};
      control.onclick = () => {auto = false; if (clip.paused) play(); else clip.pause();};
      group.append(see,control);
      scene.append(clip,group);
      head.after(scene);
      if ('IntersectionObserver' in window) {
        let visible = false;
        function syncPlayback() {
          if (!visible || document.hidden) {clip.pause();return;}
          prepare();
          if (auto) play();
        }
        const watch = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting && entry.intersectionRatio >= .15;
          syncPlayback();
        },{threshold:0.15});
        watch.observe(clip);
        document.addEventListener('visibilitychange', syncPlayback);
      } else prepare();
    });
  }
  // The reading preferences are shared by all editions. Bookmarks stay per language.
  function appearance() {
    const words = {
      ru: ['Настройки чтения','Закрыть','Тема','Ночная','Пергамент','Светлая','Размер текста','Межстрочный интервал','Уменьшить','Увеличить','Сбросить','Читать без панелей','Коснитесь страницы или нажмите Esc, чтобы вернуть панели.','Показать панели'],
      en: ['Reading settings','Close','Theme','Night','Parchment','Light','Text size','Line spacing','Decrease','Increase','Reset','Read without controls','Tap the page or press Esc to bring the controls back.','Show controls'],
      he: ['הגדרות קריאה','סגירה','מראה הדף','לילה','קלף','בהיר','גודל הטקסט','מרווח בין שורות','הקטנה','הגדלה','איפוס','קריאה ללא סרגלים','כדי להחזיר את הסרגלים, הקישו על הדף או לחצו על Esc.','הצגת הסרגלים'],
      es: ['Ajustes de lectura','Cerrar','Tema','Noche','Pergamino','Claro','Tamaño del texto','Interlineado','Reducir','Aumentar','Restablecer','Leer sin controles','Toca la página o pulsa Esc para volver a mostrar los controles.','Mostrar controles'],
      fr: ['Réglages de lecture','Fermer','Thème','Nuit','Parchemin','Clair','Taille du texte','Interligne','Réduire','Augmenter','Réinitialiser','Lire sans les commandes','Touchez la page ou appuyez sur Échap pour retrouver les commandes.','Afficher les commandes'],
      ar: ['إعدادات القراءة','إغلاق','مظهر الصفحة','ليلي','رقّ','فاتح','حجم النصّ','تباعد الأسطر','تقليل','زيادة','إعادة الضبط','القراءة دون أشرطة الأدوات','المس الصفحة أو اضغط على مفتاح Esc لإظهار الأدوات من جديد.','إظهار الأدوات'],
      hi: ['पढ़ने की सेटिंग','बंद करें','थीम','रात','पुराना काग़ज़','उजली','अक्षरों का आकार','पंक्तियों के बीच की दूरी','घटाएँ','बढ़ाएँ','रीसेट करें','बिना बटन के पढ़ें','बटन फिर से दिखाने के लिए पन्ने पर टैप करें या Esc दबाएँ।','बटन दिखाएँ'],
      zh: ['阅读设置','关闭','主题','夜间','羊皮纸','明亮','字号','行距','减小','增大','重置','沉浸阅读','轻触页面或按 Esc 键即可恢复工具栏。','显示工具栏']
    };
    const [label, close, theme, night, paper, light, size, leading, less, more, reset, focus, tip, exit] = words[lang] || words.en;
    const root = document.documentElement;
    const dialog = document.createElement('dialog');
    if (typeof dialog.showModal !== 'function') return;
    const storage = 'last-god-reading';
    const dark = window.matchMedia?.('(prefers-color-scheme: dark)') || {matches:false};
    const papers = ['night','paper','light'];
    const sizes = [80,90,100,110,120,130,140,155,170,185,200];
    const lines = ['ar','hi','zh'].includes(lang) ? [1.55,1.7,1.85,2,2.2,2.4] : [1.35,1.5,1.64,1.8,2,2.2];
    const defaults = () => ({ paper:null, size:2, leading:2 });
    let prefs=defaults();
    try {
      const data=JSON.parse(localStorage.getItem(storage));
      if (data && papers.includes(data.paper)) prefs.paper=data.paper;
      if (data && Number.isInteger(data.size) && sizes[data.size]) prefs.size=data.size;
      if (data && Number.isInteger(data.leading) && lines[data.leading]) prefs.leading=data.leading;
    } catch (_) {}
    function el(tag, cls, text) {
      const node = document.createElement(tag);
      if (cls) node.className=cls;
      if (text) node.textContent=text;
      return node;
    }
    function button(cls, text, name, onClick) {
      const node=el('button',cls,text);
      node.type='button';
      node.setAttribute('aria-label',name);
      node.title=name;
      node.addEventListener('click',onClick);
      return node;
    }
    const launcher=button('reader-open','Aa',label,()=>{
      message.textContent='';
      dialog.showModal();
    });
    launcher.setAttribute('aria-haspopup','dialog');
    launcher.setAttribute('aria-controls','reader-preferences');
    share.before(launcher);
    dialog.className='reader-prefs';
    dialog.id='reader-preferences';
    dialog.setAttribute('aria-labelledby','reader-label');
    const top=el('div','reader-title');
    const title=el('h2',null,label);
    title.id='reader-label';
    top.append(title,button('reader-close','×',close,()=>dialog.close()));
    const preview=el('p','reader-preview',article.querySelector('p').textContent);
    preview.setAttribute('aria-hidden','true');
    const themes=el('fieldset','reader-themes');
    const samples=el('div');
    const swatches=papers.map((value,i)=>{
      const name=[night,paper,light][i];
      const picker=button('reader-swatch',name,name,()=>change('paper',value));
      picker.dataset.swatch=value;
      samples.append(picker);
      return picker;
    });
    themes.append(el('legend',null,theme),samples);
    dialog.append(top,preview,themes);
    const number=new Intl.NumberFormat(lang,{maximumFractionDigits:2});
    const percent=new Intl.NumberFormat(lang,{style:'percent'});
    function stepper(prop,name,values,format) {
      const row=el('div','reader-setting');
      row.setAttribute('role','group');
      row.setAttribute('aria-label',name);
      const output=el('output');
      output.setAttribute('aria-label',name);
      const steps=[-1,1].map((step,i)=>button('reader-step',i?'+':'−',(i?more:less)+' · '+name,()=>{
        const next=prefs[prop]+step;
        if (next>=0 && next<values.length) change(prop,next);
      }));
      row.append(el('span',null,name),steps[0],output,steps[1]);
      dialog.append(row);
      return () => {
        output.textContent=format(values[prefs[prop]]);
        steps[0].setAttribute('aria-disabled',String(prefs[prop]===0));
        steps[1].setAttribute('aria-disabled',String(prefs[prop]===values.length-1));
      };
    }
    const showSize=stepper('size',size,sizes,n=>percent.format(n/100));
    const showLeading=stepper('leading',leading,lines,n=>number.format(n));
    const actions=el('div','reader-actions');
    const enter=button('reader-enter',focus,focus,()=>{
      dialog.close();
      setFocus(true);
    });
    const hint=el('p','reader-hint',tip);
    hint.id='reader-hint';
    enter.setAttribute('aria-describedby',hint.id);
    actions.append(button('reader-reset',reset,reset,()=>change()),enter);
    dialog.append(actions,hint);
    dialog.addEventListener('click',event=>{
      if (event.target!==dialog) return;
      const box=dialog.getBoundingClientRect();
      if(event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) dialog.close();
    });
    const leave=button('reader-leave',exit,exit,()=>setFocus(false));
    leave.hidden=true;
    document.body.append(dialog,leave);

    // Remember the visible paragraph and the fraction read within it during reflow.
    function keepPlace(apply) {
      const y=bar.offsetHeight+24;
      const block=blocks[Math.max(0,seek(blocks,y))];
      const before=block.getBoundingClientRect();
      const ratio=before.height ? Math.max(0,Math.min(1,(y-before.top)/before.height)) : 0;
      const delta=before.top+ratio*before.height-y;
      apply();
      const after=block.getBoundingClientRect();
      const shift=after.top+ratio*after.height-bar.offsetHeight-24-delta;
      if (Math.abs(shift)>.5) window.scrollBy(0,shift);
      schedule();
    }
    function render() {
      if (prefs.paper) root.dataset.paper=prefs.paper;
      else delete root.dataset.paper;
      const value=prefs.paper || (dark.matches?'night':'paper');
      swatches.forEach((node,i)=>node.setAttribute('aria-pressed',String(papers[i]===value)));
      root.style.setProperty('--reading-scale',String(sizes[prefs.size]/100));
      root.style.setProperty('--reading-leading',String(lines[prefs.leading]));
      showSize();
      showLeading();
    }
    function change(prop,value) {
      if (prop) prefs[prop]=value;
      else prefs=defaults();
      keepPlace(render);
      try { localStorage.setItem(storage,JSON.stringify(prefs)); } catch (_) {}
    }
    dark.addEventListener?.('change',render);
    render();

    // Focus mode is transient. A new visit always offers navigation and downloads.
    let hideTimer;
    function setFocus(on) {
      if (on===root.hasAttribute('data-reading-focus')) return;
      clearTimeout(hideTimer);
      keepPlace(()=>{
        root.toggleAttribute('data-reading-focus',on);
        leave.hidden=!on;
        leave.classList.remove('quiet');
      });
      if (on) {
        // Let Space and the arrow keys keep scrolling the page. Tab restores the button.
        leave.blur();
        hideTimer=setTimeout(()=>leave.classList.add('quiet'),3400);
      } else launcher.focus({preventScroll:true});
    }
    document.addEventListener('keydown',event=>{
      if (event.key==='Escape' && !event.defaultPrevented && !dialog.open) setFocus(false);
    });
    document.addEventListener('click',event=>{
      if (leave.hidden || dialog.contains(event.target) || event.target.closest('button,a,input,select,textarea,summary')) return;
      if (window.getSelection()?.isCollapsed===false) return;
      setFocus(false);
    });
    window.addEventListener('hashchange',()=>{
      if (location.hash==='#contents' || location.hash==='#top') setFocus(false);
    });
  }
  appearance();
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
