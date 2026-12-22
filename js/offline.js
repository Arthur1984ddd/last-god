// A download contains one complete text edition and a small, shared reading shell.
(() => {
  'use strict';
  if (!('serviceWorker' in navigator) || !('caches' in window) || !window.isSecureContext) return;
  const base = new URL('../',document.currentScript.src);
  const url = path => new URL(path,base).href;
  const copy = {
    ru: ['Сохранить для чтения без интернета','Сохраняем книгу…','Текст доступен без интернета','Не удалось сохранить книгу. Проверьте подключение и свободное место.','Установить книгу','Без интернета доступны сохранённые тексты. Для аудио и видео нужна сеть.','На этом устройстве','В меню браузера выберите «Установить приложение» или «На экран Домой». На iPhone и iPad откройте меню «Поделиться» в Safari.','Как установить'],
    en: ['Save for offline reading','Saving book…','Text available offline','Could not save the book. Check your connection and available storage.','Install book','You can read saved texts offline. Audio and video require a connection.','On this device','Choose Install app or Add to Home Screen from the browser menu. On iPhone and iPad, open Share in Safari.','How to install'],
    he: ['שמירה לקריאה ללא אינטרנט','שומר את הספר…','הטקסט זמין ללא אינטרנט','לא ניתן לשמור את הספר. בדקו את החיבור ואת שטח האחסון הפנוי.','התקנת הספר','טקסטים שנשמרו זמינים ללא אינטרנט. להאזנה ולצפייה בסרטים נדרש חיבור לרשת.','במכשיר הזה','בתפריט הדפדפן בחרו ״התקנת האפליקציה״ או ״הוספה למסך הבית״. ב־iPhone וב־iPad פתחו את תפריט השיתוף ב־Safari.','איך מתקינים'],
    es: ['Guardar para leer sin conexión','Guardando el libro…','Texto disponible sin conexión','No se pudo guardar el libro. Comprueba la conexión y el espacio disponible.','Instalar el libro','Puedes leer los textos guardados sin conexión. Para el audio y el vídeo necesitas internet.','En este dispositivo','Elige «Instalar aplicación» o «Añadir a pantalla de inicio» en el menú del navegador. En el iPhone o iPad, abre el menú Compartir de Safari.','Cómo instalar'],
    fr: ['Enregistrer pour lire hors ligne','Enregistrement du livre…','Texte disponible hors ligne','Enregistrement impossible. Vérifiez votre connexion et l’espace disponible.','Installer le livre','Les textes enregistrés sont disponibles hors ligne. Le son et les vidéos nécessitent une connexion.','Sur cet appareil','Dans le menu du navigateur, choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ». Sur iPhone et iPad, ouvrez le menu Partager de Safari.','Comment installer le livre'],
    ar: ['حفظ الكتاب للقراءة دون إنترنت','جارٍ حفظ الكتاب…','النصّ متاح دون إنترنت','تعذّر حفظ الكتاب. تحقّق من الاتصال والمساحة المتاحة على الجهاز.','تثبيت الكتاب','يمكن قراءة النصوص المحفوظة دون إنترنت. يتطلّب الصوت والفيديو اتصالًا بالشبكة.','على هذا الجهاز','اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية» من قائمة المتصفّح. على آيفون وآيباد، افتح قائمة المشاركة في سفاري.','طريقة التثبيت'],
    hi: ['ऑफ़लाइन पढ़ने के लिए सहेजें','किताब सहेजी जा रही है…','किताब ऑफ़लाइन पढ़ सकते हैं','किताब सहेजी नहीं जा सकी। इंटरनेट कनेक्शन और डिवाइस में ख़ाली जगह जाँचें।','किताब इंस्टॉल करें','सहेजी हुई किताबें ऑफ़लाइन पढ़ सकते हैं। ऑडियो और वीडियो के लिए इंटरनेट ज़रूरी है।','इस डिवाइस पर','ब्राउज़र के मेन्यू से “ऐप इंस्टॉल करें” या “होम स्क्रीन पर जोड़ें” चुनें। iPhone और iPad पर Safari का शेयर मेन्यू खोलें।','कैसे इंस्टॉल करें'],
    zh: ['保存以供离线阅读','正在保存本书…','正文已可离线阅读','无法保存本书。请检查网络连接和可用存储空间。','安装本书','已保存的正文可离线阅读。收听音频和观看视频需要联网。','本机已保存','请从浏览器菜单中选择“安装应用”或“添加到主屏幕”。在 iPhone 和 iPad 上，请在 Safari 中打开“分享”菜单。','如何安装']
  };
  const names = {ru:'Русский',en:'English',he:'עברית',es:'Español',fr:'Français',ar:'العربية',hi:'हिन्दी',zh:'中文'};
  const book = document.querySelector('main > article');
  const lang = () => document.documentElement.lang;
  const params = new URLSearchParams(location.search);
  const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const shelf = 'last-god-book:' + base.pathname;
  const shell = ['', 'reader.css', 'js/reader.js', 'js/offline.js'];
  const files = {'reader.css':'reader.css?v=4','js/reader.js':'js/reader.js?v=4'};
  const saved = new Set();
  const pending = new Map();
  const errors = new Set();
  let installPrompt,installed=app,cache,ready=false;
  const area = document.getElementById('book-offline') || document.createElement('div');
  if (!area.id) {
    area.id='book-offline';
    const holder=document.querySelector('header .links') || document.querySelector('.hero');
    if (!holder) return;
    holder.after(area);
  }
  const style=document.createElement('style');
  style.textContent=`
    #book-offline{color:var(--soft,var(--sand));text-align:center;font:400 .9rem/1.45 system-ui,sans-serif;max-width:32rem;margin-inline:auto;overflow-wrap:anywhere}
    #book-offline p{margin:.35rem auto .6rem;text-wrap:balance}
    #book-offline button,#book-offline a,#book-offline .saved{min-height:44px;display:inline-flex;align-items:center;padding:.4rem .6rem;margin:0;border:0;background:none;font:inherit;color:var(--accent,var(--gold));text-decoration:underline;text-underline-offset:.24rem;text-decoration-thickness:1px;text-decoration-color:var(--line,var(--underline));cursor:pointer}
    #book-offline .saved,#book-offline button:disabled{color:inherit;text-decoration:none;cursor:default}
    #book-offline button:hover,#book-offline a:hover{text-decoration-color:currentColor}
    #book-offline :focus-visible{outline:2px solid currentColor;outline-offset:2px}
    #book-offline [hidden]{display:none!important}
    header #book-offline{margin-block:-1.35rem 1.25rem}
    @media print{#book-offline{display:none}}
  `;
  document.head.append(style);
  const save=document.createElement('button'),state=document.createElement('span');
  const add=document.createElement('button'),how=document.createElement('p');
  const hint=document.createElement('p'),library=document.createElement('div');
  save.type=add.type='button';
  state.className='saved';
  state.setAttribute('role','status');
  how.id='book-install-guide';
  how.hidden=true;
  hint.setAttribute('role','status');
  area.append(save,state,add,how,hint,library);
  // Reserve the status line before the browser scrolls to a chapter or bookmark.
  if (book) area.style.minHeight='44px';
  area.hidden=!book;
  save.hidden=state.hidden=add.hidden=hint.hidden=true;
  function refresh() {
    const l=lang(),t=copy[l];
    if (!ready || !t) return;
    const busy=pending.has(l),done=saved.has(l),offline=navigator.onLine===false || params.has('offline');
    area.hidden=false;
    save.hidden=done;
    save.disabled=busy;
    save.textContent=busy?t[1]:t[0];
    state.hidden=!done;
    state.textContent=done?'✓ '+t[2]:'';
    add.hidden=installed || !done;
    if (!done || installPrompt || installed) how.hidden=true;
    add.textContent=installPrompt?t[4]:t[8];
    how.textContent=t[7];
    add.setAttribute('aria-controls',how.id);
    add.setAttribute('aria-expanded',String(!how.hidden));
    hint.textContent=errors.has(l)?t[3]:offline?t[5]:'';
    hint.hidden=!hint.textContent;
    library.replaceChildren();
    if (!book && saved.size && (offline || !done)) {
      library.textContent=t[6]+' · ';
      for(const code of saved) {
        const item=document.createElement('a');
        item.lang=code; item.dir='auto'; item.href=url(code+'/'); item.textContent=names[code];
        library.append(item);
      }
    }
  }
  // No prompt or installation until the reader requests it.
  window.addEventListener('beforeinstallprompt',event=>{
    installPrompt=event;
    if (saved.has(lang())) event.preventDefault();
    refresh();
  });
  window.addEventListener('appinstalled',()=>{
    installed=true;
    installPrompt=null;
    if(ready && copy[lang()]) store(lang());
    refresh();
  });
  add.addEventListener('click',async()=>{
    if (!installPrompt) { how.hidden=!how.hidden;refresh();return; }
    const choice=installPrompt;
    installPrompt=null;
    try {
      await choice.prompt();
      installed=(await choice.userChoice).outcome==='accepted';
    } catch (_) { how.hidden=false; }
    refresh();
  });
  function restore(code) {
    let position='';
    try {
      const place=JSON.parse(localStorage.getItem('last-god-place-'+code));
      if (Number.isInteger(place?.chapter) && place.chapter>=0 && place.chapter<59) position='#resume';
    } catch (_) {}
    location.replace(url(code+'/'+position));
  }
  async function keep(path) {
    const key=url(path);
    if (await cache.match(key)) return;
    const response=await fetch(url(files[path]||path),{cache:'force-cache'});
    if(!response.ok || response.redirected)throw Error('Reader asset unavailable');
    await cache.put(key,response);
  }
  async function store(l) {
    if (pending.has(l) || saved.has(l)) return;
    errors.delete(l);
    const task=(async()=>{
      await Promise.all(shell.map(keep));
      await keep(l+'/');
      saved.add(l);
      for (const path of ['covers/cover-'+l+'.jpg','art/palm.webp','fonts/book.css','icon.png','site.webmanifest']) keep(path).catch(()=>{});
    })();
    pending.set(l,task);
    refresh();
    try {await task;} catch (_) {errors.add(l);}
    finally {pending.delete(l);refresh();}
  }
  save.addEventListener('click',()=>store(lang()));
  window.addEventListener('offline',refresh);
  window.addEventListener('online',()=>{
    params.delete('offline');
    if(ready && book && copy[lang()]) store(lang());
    refresh();
  });
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  async function mount() {
    cache=await caches.open(shelf);
    const reg=await navigator.serviceWorker.getRegistration(base.href);
    if (!reg?.active || reg.scope!==base.href || reg.active.scriptURL!==url('sw.js')) {
      await navigator.serviceWorker.register(url('sw.js'),{scope:base.href});
    }
    await navigator.serviceWorker.ready;
    const available=new Set((await cache.keys()).map(req=>req.url));
    saved.clear();
    if (shell.every(path=>available.has(url(path)))) {
      for(const code of Object.keys(copy))if(available.has(url(code+'/')))saved.add(code);
    }
    ready=true;
    const l=lang();
    if (!book && params.has('app') && saved.has(l)) return restore(l);
    refresh();
    if ((book || installed) && copy[l]) await store(l);
  }
  mount().catch(()=>{ area.hidden=true; });
})();
