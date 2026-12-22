/* All typesetting happens locally. The selected text is read only from the URL fragment. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const url = new URL(location.href);
const params = url.searchParams;
const fragment = new URLSearchParams(url.hash.slice(1));
const clean = text => text.replace(/\s+/gu, ' ').trim();
const allowed = ['ru','en'];
const langFromUrl = params.get('lang');
let lang = allowed.includes(langFromUrl) ? langFromUrl : /^ru/i.test(navigator.language) ? 'ru' : 'en';
const total = excerpts.ru.length;
const preset = n => Number.isInteger(+n) && +n >= 1 && +n <= total ? +n : 0;
const randomStart = params.get('random') === '1';
const selectionNumber = preset(fragment.get('ch'));
let n = selectionNumber || preset(params.get('ch')) || (randomStart ? 1 + Math.floor(Math.random()*total) : 32);
let paper = false, story = params.get('format') === 'story';
let special = null, token = 0, currentURL = '', file = null;
const text = (ru,en) => lang === 'ru' ? ru : en;
const phrase = () => special && special.lang === lang && special.chapter === n ? special.text : excerpts[lang][n-1][1];
const book = () => text('Приход последнего бога','The Coming of the Last God');
const authors = () => text('Артур Гольдман, Искра','Arthur Goldman, Spark');
const chapter = () => text('Глава ','Chapter ') + n;
const base = 'https://arthur1984ddd.github.io/last-god/';
const link = () => base + lang + '/#ch' + n;
const display = (id,ru,en) => { $(id).textContent = text(ru,en); };
const aria = (id,ru,en) => { $(id).setAttribute('aria-label',text(ru,en)); };
const picture = new Image();
const painting = new Promise(resolve=>{
  picture.onload = () => resolve(picture);
  picture.onerror = () => resolve(null);
  picture.src = '../art/palm.webp';
});
const fontLoad = document.fonts ? Promise.allSettled([
  document.fonts.load('600 72px "Cormorant Garamond"','Яблоня · The apple'),
  document.fonts.load('italic 600 72px "Cormorant Garamond"','Яблоня · The apple'),
  document.fonts.load('32px "LG Text"','Яблоня · The apple')
]) : Promise.resolve();
function language() {
  document.documentElement.lang = lang;
  $('home').href='../?lang='+lang;
  display('home','← Приход последнего бога','← The Coming of the Last God');
  display('toggle','English','Русский');
  $('toggle').lang = text('en','ru');
  display('heading','Цитаты из книги','Lines from the book');
  document.title = $('heading').textContent + ' · ' + book();
  display('intro','QR-код ведёт к главе. Для своей карточки выделите в книге до 360 знаков и нажмите «Цитата».','Scan the QR code to read the chapter. For your own card, select up to 360 characters in the book and tap Quote.');
  display('styleLabel','Оформление','Style');
  display('sizeLabel','Формат','Format');
  display('paper','Бумага','Paper');
  display('ember','Огонь','Flame');
  display('random','Случайная страница','Random page');
  display('download','Скачать PNG','Save PNG');
  display('copy','Скопировать цитату','Copy quote');
  display('listen','Слушать главу','Listen to chapter');
  display('shareLabel','Поделиться','Share');
  $('by').textContent = authors() + ' · 2026';
  aria('prev','Предыдущая глава','Previous chapter');
  aria('next','Следующая глава','Next chapter');
  aria('chapter','Выбрать главу','Choose a chapter');
  aria('manual','Текст для копирования','Text to copy');
  $('chapter').replaceChildren(...excerpts[lang].map(([title],i) => new Option((i+1)+' · '+title, String(i+1))));
}
function track() {
  const target = new URL(location.href);
  target.searchParams.set('lang',lang);
  target.searchParams.set('ch',n);
  target.searchParams.delete('random');
  if (story) target.searchParams.set('format','story'); else target.searchParams.delete('format');
  if (special && lang === special.lang && n === special.chapter)
    target.hash = new URLSearchParams({ch:n,text:special.text}).toString();
  else target.hash = '';
  history.replaceState(null,'',target);
}
// Never credit arbitrary pasted text to the authors. Compare with the published chapter.
async function verify(number,selected,locale) {
  if (!number || !selected || Array.from(selected).length > 360) return false;
  const response = await fetch('../'+locale+'/',{credentials:'omit',referrerPolicy:'no-referrer'});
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
  const size=(s,italic=false)=>{g.font=(italic?'italic ':'')+'600 '+s+'px "Cormorant Garamond", Georgia, serif';};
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
  // Minimize raggedness without leaving connectors or single letters alone at line ends.
  function wrap(t,limit) {
    if(width(t)<=limit) return [t];
    const words=[];
    for(const word of t.split(' ')) {
      if (width(word)<=limit) words.push(word);
      else {
        let part='';
        for (const ch of word) {
          if(width(part+ch)>limit) { words.push(part);part=''; }
          part+=ch;
        }
        if(part) words.push(part);
      }
    }
    const count=words.length, fit=Array(count+1).fill(Infinity), next=Array(count);
    fit[count]=0;
    for(let i=count-1;i>=0;i--){
      let line='';
      for(let j=i;j<count;j++){
        line+=(j>i?' ':'')+words[j];
        const w=width(line);
        if(w>limit)break;
        let penalty=(1-w/limit)**2;
        if(j<count-1 && /^(?:[а-яёa-z]|в|на|из|по|от|за|не|до|со|во|но|же|the|of|to|on|in|and|—)$/iu.test(words[j])) penalty+=.16;
        const score=fit[j+1]+penalty+.08;
        if(score<fit[i]){fit[i]=score;next[i]=j+1;}
      }
    }
    const lines=[];
    for(let i=0;i<count;){
      const to=next[i]||i+1;lines.push(words.slice(i,to).join(' '));i=to;
    }
    return lines;
  }
  const q=phrase();
  const top=story?244:155;
  const end=paper ? line-(story?220:118) : (story?969:636);
  const maxHeight=end-top;
  const maxSize=paper ? (story?122:104) : (story?104:87);
  let fs=maxSize, lines;
  const isItalic=paper && Array.from(q).length<145;
  while(fs>=24){
    size(fs,isItalic);lines=wrap(q,894);
    if(lines.length*fs*1.105<=maxHeight)break;
    fs-=2;
  }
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
  label(chapterLine,cx,headY,'600 36px "Cormorant Garamond", Georgia, serif',accent);
  const leading=fs*1.105;
  const startY=(top+end-(lines.length-1)*leading)/2;
  const quoteFont=(isItalic?'italic ':'')+'600 '+fs+'px "Cormorant Garamond", Georgia, serif';
  lines.forEach((t,i)=>label(t,cx,startY+i*leading,quoteFont,ink,'center',910));
  rule(78,line,W-78,line,accent);
  label(book(),80,line+68,'600 55px "Cormorant Garamond", Georgia, serif',ink,'left',671);
  label(authors(),82,line+127,'italic 600 40px "Cormorant Garamond", Georgia, serif',soft,'left',671);
  label('arthur1984ddd.github.io/last-god/',82,line+198,'32px "LG Text", Georgia, serif',accent,'left',671);
  label('CC BY-ND 4.0',82,line+241,'23px "LG Text", Georgia, serif',soft,'left',671);
  const matrix=atob(codes[lang][n-1]);
  const step=5, x0=798, y0=line+40;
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
  $('open').href='../'+lang+'/#ch'+n;
  display('open','Читать главу '+n,'Read chapter '+n);
  $('listen').href='../'+lang+'/audio/#ch'+n;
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
    $('save').href=currentURL;$('save').download=name;
    $('save').removeAttribute('aria-disabled');
    $('share').disabled=false;
    if(typeof File==='function') file=new File([blob],name,{type:blob.type});
    if(oldURL)URL.revokeObjectURL(oldURL);
  } catch {
    display('status','Не удалось создать PNG. Можно скопировать цитату или перейти к главе.','Could not create the PNG. Copy the quote or open the chapter.');
  }
}
function copyContent(){
  return phrase()+'\n\n— '+authors()+', '+book()+'. '+chapter()+'\n'+link();
}
async function copy(value) {
  $('manual').hidden=true;
  try {
    await navigator.clipboard.writeText(value);
    display('status','Цитата и ссылка на главу скопированы.','Quote and chapter link copied.');
  } catch {
    $('manual').hidden=false;
    $('manual').value=value;
    $('manual').focus();
    $('manual').select();
    display('status','Скопируйте выделенный текст.','Copy the selected text.');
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
  if($('manual').hidden)display('status','Текст и ссылка скопированы. Чтобы отправить картинку, скачайте PNG.','Text and link copied. Save the PNG to send the picture.');
}
function navigate(to){
  n=(to+total-1)%total+1;
  $('notice').textContent='';
  if(special&&special.chapter!==n)special=null;
  track();render();
}
async function init() {
  language();
  if(fragment.has('text')){
    const selected=clean(fragment.get('text'));
    display('notice','Сверяю отрывок с книгой…','Checking the passage against the book…');
    let found=false;
    try {found=await verify(selectionNumber,selected,lang)} catch {}
    if(found){
      special={chapter:n,text:selected,lang};
      $('notice').textContent='';
    } else {
      display('notice','Не удалось сверить отрывок с главой. Показана цитата из книги.','Could not verify the passage. Showing a quote from the book.');
    }
  }
  $('toggle').onclick=()=>{
    lang=text('en','ru');
    language();track();render();
    if(special&&special.lang!==lang)display('notice','Показана цитата из этой главы. Вернитесь к английской версии, чтобы увидеть выделенный текст.','Showing the quote for this chapter. Switch back to Russian for the selected text.');
    else $('notice').textContent='';
  };
  $('chapter').onchange=e=>navigate(Number(e.target.value));
  $('prev').onclick=()=>navigate(n-1);
  $('next').onclick=()=>navigate(n+1);
  $('pick').onclick=()=>navigate(n+1+Math.floor(Math.random()*(total-1)));
  $('paper').onclick=()=>{paper=true;render()};
  $('ember').onclick=()=>{paper=false;render()};
  $('portrait').onclick=()=>{story=false;track();render()};
  $('story').onclick=()=>{story=true;track();render()};
  $('copy').onclick=()=>copy(copyContent());
  $('share').onclick=share;
  track();
  render();
}
init();
})();
