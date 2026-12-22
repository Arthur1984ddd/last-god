/* All typesetting happens locally. The selected text is read only from the URL fragment. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const url = new URL(location.href);
const params = url.searchParams;
const fragment = new URLSearchParams(url.hash.slice(1));
const clean = text => text.replace(/\s+/gu, ' ').trim();
const strings = {
 ru:{
  book:'Приход последнего бога',authors:'Артур Гольдман, Искра',heading:'Цитаты из книги',
  intro:'QR-код ведёт к главе. Для своей карточки выделите в книге до 360 знаков и нажмите «Цитата».',
  chapter:'Глава #',open:'Читать главу #',listen:'Слушать главу',random:'Случайная страница',prev:'Предыдущая глава',next:'Следующая глава',choose:'Выбрать главу',
  styleLabel:'Оформление',sizeLabel:'Формат',paper:'Бумага',ember:'Огонь',download:'Скачать PNG',copy:'Скопировать цитату',shareLabel:'Поделиться',manual:'Текст для копирования',
  error:'Не удалось создать PNG. Можно скопировать цитату или перейти к главе.',copied:'Цитата и ссылка на главу скопированы.',select:'Скопируйте выделенный текст.',shared:'Текст и ссылка скопированы. Чтобы отправить картинку, скачайте PNG.',
  checking:'Сверяю отрывок с книгой…',missing:'Не удалось сверить отрывок с главой. Показана цитата из книги.',loadError:'Не удалось загрузить цитаты. Обновите страницу или перейдите к книге.'
 },
 en:{
  book:'The Coming of the Last God',authors:'Arthur Goldman, Spark',heading:'Lines from the book',
  intro:'Scan the QR code to read the chapter. For your own card, select up to 360 characters in the book and tap Quote.',
  chapter:'Chapter #',open:'Read chapter #',listen:'Listen to chapter',random:'Random page',prev:'Previous chapter',next:'Next chapter',choose:'Choose a chapter',
  styleLabel:'Style',sizeLabel:'Format',paper:'Paper',ember:'Flame',download:'Save PNG',copy:'Copy quote',shareLabel:'Share',manual:'Text to copy',
  error:'Could not create the PNG. Copy the quote or open the chapter.',copied:'Quote and chapter link copied.',select:'Copy the selected text.',shared:'Text and link copied. Save the PNG to send the picture.',
  checking:'Checking the passage against the book…',missing:'Could not verify the passage. Showing a quote from the book.',loadError:'Could not load the quotes. Reload this page or open the book.'
 },
 he:{
  book:'בואו של האל האחרון',authors:'ארתור גולדמן, ניצוץ',heading:'ציטוטים מהספר',
  intro:'סריקת קוד ה־QR פותחת את הפרק. כדי ליצור כרטיס משלכם, סמנו בספר עד 360 תווים ולחצו על ״ציטוט״.',
  chapter:'פרק #',open:'לקריאת פרק #',random:'עמוד אקראי',prev:'הפרק הקודם',next:'הפרק הבא',choose:'בחירת פרק',
  styleLabel:'עיצוב',sizeLabel:'יחס ממדים',paper:'נייר',ember:'להבה',download:'הורדת PNG',copy:'העתקת הציטוט',shareLabel:'שיתוף',manual:'טקסט להעתקה',
  error:'יצירת תמונת PNG נכשלה. אפשר להעתיק את הציטוט או לעבור לפרק.',copied:'הציטוט והקישור לפרק הועתקו.',select:'העתיקו את הטקסט המסומן.',shared:'הטקסט והקישור הועתקו. כדי לשלוח את התמונה, הורידו את קובץ ה־PNG.',
  checking:'בדיקת הקטע מול הספר…',missing:'לא ניתן לאמת את הקטע. במקומו מוצג ציטוט מהספר.',loadError:'טעינת הציטוטים נכשלה. רעננו את הדף או עברו לספר.'
 },
 ar:{
  book:'مجيء الإله الأخير',authors:'أرتور غولدمان، شرارة',heading:'اقتباسات من الكتاب',
  intro:'امسح رمز الاستجابة السريعة لقراءة الفصل. لإنشاء بطاقتك الخاصة، حدّد مقطعًا من الكتاب لا يتجاوز 360 حرفًا واضغط على «اقتباس».',
  chapter:'الفصل #',open:'اقرأ الفصل #',random:'صفحة عشوائية',prev:'الفصل السابق',next:'الفصل التالي',choose:'اختر فصلًا',
  styleLabel:'التصميم',sizeLabel:'الأبعاد',paper:'ورق',ember:'لهب',download:'تنزيل PNG',copy:'نسخ الاقتباس',shareLabel:'مشاركة',manual:'النص المراد نسخه',
  error:'تعذّر إنشاء صورة PNG. يمكنك نسخ الاقتباس أو الانتقال إلى الفصل.',copied:'تم نسخ الاقتباس ورابط الفصل.',select:'انسخ النص المحدّد.',shared:'تم نسخ النص والرابط. نزّل ملف PNG لإرسال الصورة.',
  checking:'جارٍ مطابقة المقطع مع الكتاب…',missing:'تعذّر التحقّق من المقطع. نعرض اقتباسًا من الكتاب بدلًا منه.',loadError:'تعذّر تحميل الاقتباسات. أعد تحميل الصفحة أو افتح الكتاب.'
 },
 es:{
  book:'La venida del último dios',authors:'Arthur Goldman, Chispa',heading:'Citas del libro',
  intro:'Escanea el código QR para leer el capítulo. Para crear tu propia tarjeta, selecciona hasta 360 caracteres en el libro y pulsa «Cita».',
  chapter:'Capítulo #',open:'Leer el capítulo #',random:'Página al azar',prev:'Capítulo anterior',next:'Capítulo siguiente',choose:'Elegir capítulo',
  styleLabel:'Diseño',sizeLabel:'Formato',paper:'Papel',ember:'Fuego',download:'Guardar PNG',copy:'Copiar cita',shareLabel:'Compartir',manual:'Texto para copiar',
  error:'No se pudo crear el PNG. Puedes copiar la cita o abrir el capítulo.',copied:'Se han copiado la cita y el enlace al capítulo.',select:'Copia el texto seleccionado.',shared:'Se han copiado el texto y el enlace. Guarda el PNG para enviar la imagen.',
  checking:'Comprobando el pasaje en el libro…',missing:'No se pudo verificar el pasaje. Se muestra una cita del libro.',loadError:'No se pudieron cargar las citas. Recarga la página o abre el libro.'
 },
 fr:{
  book:'La Venue du dernier dieu',authors:'Arthur Goldman, Étincelle',heading:'Citations du livre',
  intro:'Scannez le code QR pour lire le chapitre. Pour créer votre carte, sélectionnez jusqu’à 360 caractères dans le livre et appuyez sur « Citation ».',
  chapter:'Chapitre #',open:'Lire le chapitre #',random:'Page au hasard',prev:'Chapitre précédent',next:'Chapitre suivant',choose:'Choisir un chapitre',
  styleLabel:'Style',sizeLabel:'Format',paper:'Papier',ember:'Flamme',download:'Enregistrer le PNG',copy:'Copier la citation',shareLabel:'Partager',manual:'Texte à copier',
  error:'Impossible de créer le PNG. Vous pouvez copier la citation ou ouvrir le chapitre.',copied:'La citation et le lien vers le chapitre ont été copiés.',select:'Copiez le texte sélectionné.',shared:'Le texte et le lien ont été copiés. Pour envoyer l’image, enregistrez le PNG.',
  checking:'Vérification de l’extrait dans le livre…',missing:'Impossible de vérifier l’extrait. Une citation du livre s’affiche à la place.',loadError:'Impossible de charger les citations. Actualisez la page ou ouvrez le livre.'
 },
 hi:{
  book:'अंतिम ईश्वर का आगमन',authors:'आर्तुर गोल्डमैन, चिंगारी',heading:'पुस्तक से उद्धरण',
  intro:'अध्याय पढ़ने के लिए क्यूआर कोड स्कैन करें। अपना कार्ड बनाने के लिए पुस्तक में 360 अक्षरों तक का अंश चुनें और “उद्धरण” दबाएँ।',
  chapter:'अध्याय #',open:'अध्याय # पढ़ें',random:'कोई भी पन्ना खोलें',prev:'पिछला अध्याय',next:'अगला अध्याय',choose:'अध्याय चुनें',
  styleLabel:'शैली',sizeLabel:'अनुपात',paper:'काग़ज़',ember:'लौ',download:'PNG सहेजें',copy:'उद्धरण कॉपी करें',shareLabel:'साझा करें',manual:'कॉपी करने के लिए पाठ',
  error:'PNG नहीं बन सका। आप उद्धरण कॉपी कर सकते हैं या अध्याय खोल सकते हैं।',copied:'उद्धरण और अध्याय का लिंक कॉपी हो गए हैं।',select:'चुना हुआ पाठ कॉपी करें।',shared:'पाठ और लिंक कॉपी हो गए हैं। चित्र भेजने के लिए PNG सहेजें।',
  checking:'चुने गए अंश का पुस्तक से मिलान हो रहा है…',missing:'चुने गए अंश की पुष्टि नहीं हो सकी। उसकी जगह पुस्तक का एक उद्धरण दिखाया गया है।',loadError:'उद्धरण लोड नहीं हो सके। पन्ना फिर से लोड करें या पुस्तक खोलें।'
 },
 zh:{
  book:'最后之神的降临',authors:'阿尔图尔·戈尔德曼，火花',heading:'书中摘录',
  intro:'扫描二维码即可阅读相应章节。要制作自己的摘录卡片，请在书中选取不超过 360 个字符的段落，再点按“摘录”。',
  chapter:'第 # 章',open:'阅读第 # 章',random:'随机翻页',prev:'上一章',next:'下一章',choose:'选择章节',
  styleLabel:'样式',sizeLabel:'比例',paper:'纸张',ember:'火焰',download:'保存 PNG',copy:'复制摘录',shareLabel:'分享',manual:'待复制的文字',
  error:'无法生成 PNG 图片。你可以复制摘录或打开章节。',copied:'已复制摘录和章节链接。',select:'请复制选中的文字。',shared:'已复制文字和链接。如需发送图片，请保存 PNG 文件。',
  checking:'正在与原文核对…',missing:'无法核实所选段落，现显示该章的预选摘录。',loadError:'无法加载摘录。请刷新页面或打开本书。'
 }
};
const lang = window.BookLocale.lang;
const ui = strings[lang];
// Both /quotes/?lang=… and /quotes/{lang}/ are valid entry points.
const edition = url.pathname.match(/\/quotes\/([a-z]{2})\/(?:index\.html)?$/)?.[1];
const quotesDir = edition ? '../' : './';
const root = edition ? '../../' : '../';
const page = code => {
  const target = new URL(location.href);
  target.pathname = new URL(quotesDir + code + '/', url).pathname;
  target.searchParams.delete('lang');
  return target;
};
if (edition && edition !== lang) {
  location.replace(page(lang).href);
  return;
}
const rtl = lang === 'ar' || lang === 'he';
const displayFace = getComputedStyle(document.documentElement).getPropertyValue('--display').trim() || 'Georgia,serif';
const scriptSpacing = {ar:1.56,hi:1.45,he:1.22,zh:1.35};
const spacing = scriptSpacing[lang] || 1.14;
const total = 59;
const preset = n => Number.isInteger(+n) && +n >= 1 && +n <= total ? +n : 0;
const randomStart = params.get('random') === '1';
const selectionNumber = preset(fragment.get('ch')) || preset(url.hash.match(/^#ch(\d+)$/)?.[1]);
let n = selectionNumber || preset(params.get('ch')) || (randomStart ? 1 + Math.floor(Math.random()*total) : 32);
let paper = params.get('style') === 'paper', story = params.get('format') === 'story';
let special = null, token = 0, currentURL = '', file = null;
const phrase = () => special?.chapter === n ? special.text : excerpts[lang][n-1][1];
const book = () => ui.book;
const authors = () => ui.authors;
const chapter = () => ui.chapter.replace('#',n);
const base = 'https://arthur1984ddd.github.io/last-god/';
const link = () => base + lang + '/#ch' + n;
const display = (id,value) => { $(id).textContent = value; };
async function loadEdition() {
  if (excerpts[lang] && codes[lang]) return;
  const response = await fetch((edition ? '../' : '') + lang + '.json');
  if (!response.ok) throw new Error('Quotes');
  const {quotes,qr} = await response.json();
  if (quotes?.length !== total || qr?.length !== total) throw new Error('Incomplete edition');
  excerpts[lang] = quotes;
  codes[lang] = qr;
}
const picture = new Image();
const painting = new Promise(resolve=>{
  picture.onload = () => resolve(picture);
  picture.onerror = () => resolve(null);
  picture.src = root+'art/palm.webp';
});
const fontLoad = document.fonts ? Promise.allSettled([
  document.fonts.load('600 72px "Cormorant Garamond"','Яблоня · The apple · cœur · espíritu'),
  document.fonts.load('italic 600 72px "Cormorant Garamond"','Яблоня · The apple · cœur · espíritu'),
  document.fonts.load('32px "LG Text"','Яблоня · The apple · cœur · espíritu')
]) : Promise.resolve();
function language() {
  $('home').href=root+'?lang='+lang;
  display('home',(rtl?'→ ':'← ')+book());
  window.BookLocale.picker($('toggle'), next => {
    const target = page(next);
    // The shared picker sets ?lang first. Keep Back on the previous edition.
    const previous = new URL(location.href);
    if (edition) previous.searchParams.delete('lang');
    else previous.searchParams.set('lang',lang);
    history.replaceState(null,'',previous);
    // Custom text belongs only to its original translation.
    target.searchParams.set('ch',n);
    target.searchParams.delete('random');
    target.hash = '';
    location.assign(target.href);
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && window.BookLocale.lang !== lang) location.reload();
  });
  if ($('sample').lang !== lang || n !== 32 || fragment.has('text')) $('sample').hidden = true;
  for (const id of ['heading','intro','styleLabel','sizeLabel','paper','ember','random','download','copy','shareLabel']) display(id,ui[id]);
  document.title = ui.heading + ' · ' + book();
  document.querySelector('link[rel="canonical"]').href = base+'quotes/'+lang+'/';
  document.querySelector('meta[property="og:url"]').content = base+'quotes/'+lang+'/';
  document.querySelector('meta[property="og:title"]').content = document.title;
  document.querySelector('meta[property="og:image"]').content = base+'social/'+lang+'.jpg';
  document.querySelector('meta[property="og:description"]').content = ui.intro;
  document.querySelector('meta[name="description"]').content = ui.intro;
  if (ui.listen) {
    display('listen',ui.listen);
    $('audio').hidden=false;
  } else $('audio').remove();
  $('by').textContent = authors() + ' · 2026';
  for (const id of ['prev','next','manual','chapter']) $(id).setAttribute('aria-label',id==='chapter'?ui.choose:ui[id]);
}
function track() {
  const target = new URL(location.href);
  if (edition) target.searchParams.delete('lang');
  else target.searchParams.set('lang',lang);
  target.searchParams.set('ch',n);
  target.searchParams.delete('random');
  if (paper) target.searchParams.set('style','paper'); else target.searchParams.delete('style');
  if (story) target.searchParams.set('format','story'); else target.searchParams.delete('format');
  if (special && lang === special.lang && n === special.chapter)
    target.hash = new URLSearchParams({ch:n,text:special.text}).toString();
  else target.hash = '';
  history.replaceState(null,'',target);
}
// Never credit arbitrary pasted text to the authors. Compare with the published chapter.
async function verify(number,selected,locale) {
  if (!number || !selected || Array.from(selected).length > 360) return false;
  const response = await fetch(root+locale+'/',{credentials:'omit',referrerPolicy:'no-referrer'});
  if (!response.ok) return false;
  const source = await response.text();
  const from = source.indexOf('id="ch'+number+'"');
  const to = source.indexOf(number < total ? 'id="ch'+(number+1)+'"' : '</article>',from);
  if (from < 0 || to < 0) return false;
  // A detached template keeps any embedded links, scripts and media inert.
  const template = document.createElement('template');
  template.innerHTML = source.slice(source.indexOf('>',from)+1,to).replace(/<br\s*\/?\s*>|<\/(?:h[2-5]|li|p)>/gi,' ');
  return clean(template.content.textContent).includes(selected);
}
function drawCard(image) {
  const c = document.createElement('canvas');
  const W=1080, H=story?1920:1350, cx=W/2, line=H-298;
  c.width=W; c.height=H;
  const g = c.getContext('2d',{alpha:false});
  const ink=paper?'#2c1c10':'#fff1d5', accent=paper?'#8b4c21':'#edc578';
  const soft=paper?'#64432b':'#dfc699';
  g.direction=rtl?'rtl':'ltr';
  const font=(s,italic=false)=>(italic?'italic ':'')+(scriptSpacing[lang]?'500 ':'600 ')+s+'px '+displayFace;
  const size=(s,italic=false)=>{g.font=font(s,italic)};
  const width=t=>g.measureText(t).width;
  function rule(x1,y1,x2,y2,color,weight=1.6){
    g.strokeStyle=color;g.lineWidth=weight;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  }
  function diamond(x,y,d,color){
    g.fillStyle=color;g.beginPath();g.moveTo(x,y-d);g.lineTo(x+d,y);g.lineTo(x,y+d);g.lineTo(x-d,y);g.closePath();g.fill();
  }
  function label(t,x,y,font,fill,align='center',max=940){
    g.textAlign=align;g.textBaseline='middle';g.font=font;g.fillStyle=fill;g.fillText(t,x,y,max);
  }
  // Use word boundaries for spaced scripts. In Chinese, retain every punctuation mark
  // with its neighbor and allow breaks within unspaced runs without inserting spaces.
  function wrap(t,limit) {
    if(width(t)<=limit) return [t];
    const words=[], gaps=[];
    function token(word,gap) {
      if(width(word)<=limit) {
        words.push(word); gaps.push(gap); return;
      }
      let part='';
      const chars = typeof Intl.Segmenter==='function'
        ? Array.from(new Intl.Segmenter(lang,{granularity:'grapheme'}).segment(word),c=>c.segment)
        : Array.from(word);
      for (const ch of chars) {
        if(part && width(part+ch)>limit) {words.push(part);gaps.push(gap);part='';gap=''}
        part+=ch;
      }
      if(part) {words.push(part);gaps.push(gap)}
    }
    for(const word of t.split(' ')) {
      if(lang!=='zh') {token(word,' ');continue;}
      let first=true;
      for(const piece of word.match(/[“‘（《「【]*([a-z0-9]+|.)[，。：；？！、”’）》」】…]*/giu)||[]) {
        token(piece,first?' ':'');first=false;
      }
    }
    const count=words.length, fit=Array(count+1).fill(Infinity), next=Array(count);
    fit[count]=0;
    for(let i=count-1;i>=0;i--){
      let line='';
      for(let j=i;j<count;j++){
        line+=(j>i?gaps[j]:'')+words[j];
        const w=width(line);
        if(w>limit)break;
        let penalty=(1-w/limit)**2;
        if(j<count-1 && /^(?:[а-яёa-z]|в|на|из|по|от|за|не|до|со|во|но|же|the|of|to|on|in|and|de|à|le|la|les|el|los|las|en|un|une|—|«)$/iu.test(words[j])) penalty+=.16;
        if(j+1<count && /^[!?;:»]$/u.test(words[j+1])) penalty+=.9;
        const score=fit[j+1]+penalty+.08;
        if(score<fit[i]){fit[i]=score;next[i]=j+1;}
      }
    }
    const lines=[];
    for(let i=0;i<count;){
      const to=next[i]||i+1;
      lines.push(words.slice(i,to).map((w,k)=>(k?gaps[i+k]:'')+w).join(''));
      i=to;
    }
    return lines;
  }
  const q=phrase();
  const top=story?244:155;
  const end=paper ? line-(story?220:118) : (story?969:636);
  const maxHeight=end-top;
  const maxSize=paper ? (story?122:104) : (story?104:87);
  const isItalic=!scriptSpacing[lang] && paper && Array.from(q).length<145;
  let fs=16, lines=[],low=16,high=maxSize;
  // Binary search controls layout cost for long selections in every script.
  while(low<=high) {
    const candidate=(low+high)>>1;
    size(candidate,isItalic);
    const attempt=wrap(q,894);
    if(attempt.length*candidate*spacing<=maxHeight) {
      fs=candidate;lines=attempt;low=candidate+1;
    } else high=candidate-1;
  }
  if(!lines.length)throw new Error('Text does not fit');
  g.fillStyle=paper?'#f5e5c5':'#0b0806';g.fillRect(0,0,W,H);
  if(paper){
    const wash=g.createRadialGradient(cx,H*.42,120,cx,H*.45,H*.69);
    wash.addColorStop(0,'#fff4dc');wash.addColorStop(1,'#dbc19a');
    g.fillStyle=wash;g.fillRect(0,0,W,H);
    g.strokeStyle='#a57c47';g.lineWidth=2;g.strokeRect(28,28,W-56,H-56);
    g.lineWidth=1;g.strokeRect(37,37,W-74,H-74);
    const y=line-(story?137:69);
    rule(cx-113,y,cx-30,y,'#b1864e');rule(cx+30,y,cx+113,y,'#b1864e');
    diamond(cx,y,11,accent);diamond(cx,y,5,'#fbebcd');
  } else if(image) {
    const drawW=story?1170:935, drawH=drawW*1.5;
    const flameY=line-(story?279:192);
    const left=(W-drawW)/2;
    g.drawImage(image,left,flameY-drawH*.582,drawW,drawH);
    const shade=g.createLinearGradient(0,0,0,H);
    shade.addColorStop(0,'#0a0705');
    shade.addColorStop((end-90)/H,'#0a0705');
    shade.addColorStop((end+121)/H,'#0a070500');
    shade.addColorStop((line-139)/H,'#0a070500');
    shade.addColorStop((line-6)/H,'#0a0705');
    shade.addColorStop(1,'#0a0705');
    g.fillStyle=shade;g.fillRect(0,0,W,H);
    const edge=g.createLinearGradient(0,0,W,0);
    edge.addColorStop(0,'#0a0705');edge.addColorStop(.071,'#0a0705');edge.addColorStop(.225,'#0a070500');
    edge.addColorStop(.775,'#0a070500');edge.addColorStop(.929,'#0a0705');edge.addColorStop(1,'#0a0705');
    g.fillStyle=edge;g.fillRect(0,0,W,H);
  }
  const headY=story?144:91;
  const chapterLine=chapter().toUpperCase();
  size(36);const half=width(chapterLine)/2+32;
  rule(195,headY,cx-half,headY,accent);rule(cx+half,headY,W-195,headY,accent);
  diamond(195,headY,6,accent);diamond(W-195,headY,6,accent);
  label(chapterLine,cx,headY,font(36),accent);
  const leading=fs*spacing;
  const startY=(top+end-(lines.length-1)*leading)/2;
  const quoteFont=font(fs,isItalic);
  lines.forEach((t,i)=>label(t,cx,startY+i*leading,quoteFont,ink,'center',910));
  rule(78,line,W-78,line,accent);
  const edge=rtl?1000:80, align=rtl?'right':'left';
  label(book(),edge,line+68,font(52),ink,align,671);
  label(authors(),edge,line+131,font(39,!scriptSpacing[lang]),soft,align,671);
  g.direction='ltr';
  label('arthur1984ddd.github.io/last-god/',edge,line+198,'32px "LG Text", Georgia, serif',accent,align,671);
  label('CC BY-ND 4.0',edge,line+241,'23px "LG Text", Georgia, serif',soft,align,671);
  const matrix=atob(codes[lang][n-1]);
  const step=5, x0=rtl?77:798, y0=line+40;
  g.fillStyle='#fff6e4';g.fillRect(x0,y0,41*step,41*step);
  g.fillStyle='#100b08';
  for(let i=0;i<1089;i++)if(matrix.charCodeAt(i>>3)&(1<<(i&7)))
    g.fillRect(x0+step*(4+i%33),y0+step*(4+Math.floor(i/33)),step,step);
  return c;
}
async function render() {
  const revision=++token;
  file=null;
  $('status').textContent='';
  $('manual').hidden=true;
  $('chapter').value=String(n);
  $('save').removeAttribute('href');$('save').setAttribute('aria-disabled','true');
  $('share').disabled=true;
  $('open').href=root+lang+'/#ch'+n;
  display('open',ui.open.replace('#',n));
  if (ui.listen) $('listen').href=root+lang+'/audio/#ch'+n;
  $('sample').lang = lang;
  display('sampleText',phrase());
  $('sampleText').cite = $('open').href;
  display('sampleTitle',excerpts[lang][n-1][0]);
  $('sampleLink').href = $('open').href;
  display('sampleLink',$('open').textContent);
  if ($('preview').hidden) $('sample').hidden=false;
  $('card').alt=phrase()+' — '+chapter()+'. '+excerpts[lang][n-1][0];
  $('card').classList.toggle('story',story);
  $('card').height=story?1920:1350;
  for(const [key,on] of Object.entries({paper,ember:!paper,story,portrait:!story}))
    $(key).setAttribute('aria-pressed',String(on));
  $('caption').textContent=chapter()+' · '+excerpts[lang][n-1][0];
  try {
    const [art]=await Promise.all([painting,fontLoad]);
    if(revision!==token)return;
    if(!art&&!paper){paper=true;$('paper').setAttribute('aria-pressed','true');$('ember').setAttribute('aria-pressed','false');$('ember').disabled=true;}
    const canvas=drawCard(art);
    const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG')),'image/png'));
    if(revision!==token)return;
    const name='Last-God-'+lang+'-'+n+'-'+(paper?'paper':'flame')+'-'+canvas.width+'x'+canvas.height+'.png';
    const oldURL=currentURL;
    currentURL=URL.createObjectURL(blob);
    $('card').src=currentURL;
    $('sample').hidden=true;
    $('preview').hidden=false;
    $('save').href=currentURL;$('save').download=name;
    $('save').removeAttribute('aria-disabled');
    $('share').disabled=false;
    if(typeof File==='function') file=new File([blob],name,{type:blob.type});
    if(oldURL)URL.revokeObjectURL(oldURL);
  } catch {
    if (revision!==token) return;
    $('preview').hidden=true;
    $('sample').hidden=false;
    display('status',ui.error);
  }
}
function copyContent(){
  return phrase()+'\n\n— '+authors()+', '+book()+'. '+chapter()+'\n'+link();
}
async function copy(value) {
  $('manual').hidden=true;
  try {
    await navigator.clipboard.writeText(value);
    display('status',ui.copied);
  } catch {
    $('manual').hidden=false;
    $('manual').value=value;
    $('manual').focus();
    $('manual').select();
    display('status',ui.select);
  }
}
async function share() {
  if (navigator.share) {
    try {
      if (file && navigator.canShare && navigator.canShare({files:[file]})) {
        await navigator.share({files:[file],title:book(),text:book()+' · '+chapter()+'\n'+link()});
      } else {
        await navigator.share({title:book(),text:copyContent()});
      }
      return;
    } catch (err) {
      if (err.name==='AbortError')return;
    }
  }
  await copy(copyContent());
  if($('manual').hidden)display('status',ui.shared);
}
function navigate(to){
  n=(to+total-1)%total+1;
  $('notice').textContent='';
  if(special&&special.chapter!==n)special=null;
  track();render();
}
async function init() {
  language();
  try {
    await loadEdition();
  } catch {
    display('notice',ui.loadError);
    return;
  }
  $('chapter').replaceChildren(...excerpts[lang].map(([title],i) => new Option((i+1)+' · '+title, String(i+1))));
  if(fragment.has('text')){
    const selected=clean(fragment.get('text'));
    display('notice',ui.checking);
    let found=false;
    try {found=await verify(selectionNumber,selected,lang)} catch {}
    if(found){
      special={chapter:n,text:selected,lang};
      $('notice').textContent='';
    } else {
      display('notice',ui.missing);
    }
  }
  $('tools').hidden=false;
  $('chapter').onchange=e=>navigate(Number(e.target.value));
  $('prev').onclick=()=>navigate(n-1);
  $('next').onclick=()=>navigate(n+1);
  $('pick').onclick=()=>navigate(n+1+Math.floor(Math.random()*(total-1)));
  $('paper').onclick=()=>{paper=true;track();render()};
  $('ember').onclick=()=>{paper=false;track();render()};
  $('portrait').onclick=()=>{story=false;track();render()};
  $('story').onclick=()=>{story=true;track();render()};
  $('copy').onclick=()=>copy(copyContent());
  $('share').onclick=share;
  track();
  render();
}
init();
})();
