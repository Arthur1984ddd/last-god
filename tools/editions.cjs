// Build plain HTML from the complete, licensed reading editions. Node 18+.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/\r\n/g,'\n');
function write(p,s){
 const dest=path.join(root,p);
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 fs.writeFileSync(dest,s.trimEnd()+'\n');
}
const U='https://arthur1984ddd.github.io/last-god/';
const names={"ru":"Русский","en":"English","he":"עברית","es":"Español","fr":"Français","ar":"العربية","hi":"हिन्दी","zh":"中文"}, L=Object.keys(names);
const words={
  "ru": [
    "Вся книга",
    "Глава №",
    "Слушать",
    "Читать с начала"
  ],
  "en": [
    "Full book",
    "Chapter №",
    "Listen",
    "Read from the beginning"
  ],
  "he": [
    "הספר המלא",
    "פרק №",
    "האזנה",
    "לקרוא מההתחלה"
  ],
  "es": [
    "Libro completo",
    "Capítulo №",
    "Escuchar",
    "Leer desde el principio"
  ],
  "fr": [
    "Livre entier",
    "Chapitre №",
    "Écouter",
    "Lire depuis le début"
  ],
  "ar": [
    "الكتاب كاملًا",
    "الفصل №",
    "استمع",
    "اقرأ من البداية"
  ],
  "hi": [
    "पूरी किताब",
    "अध्याय №",
    "सुनें",
    "शुरू से पढ़ें"
  ],
  "zh": [
    "全书",
    "第№章",
    "收听",
    "从头读起"
  ]
};
const paths=['','ru/audio/','en/audio/'];
const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const plain=s=>s.replace(/<[^>]*>/g,'').replaceAll('&nbsp;',' ').replaceAll('&amp;','&').replaceAll('&quot;','"').replace(/\s+/g,' ').trim();
function excerpt(text,limit){
 if(text.length<=limit)return text;
 const cut=text.slice(0,limit).replace(/\s+\S{1,20}$/u,'').trim();
 const end=Math.max(...[...'.!?。！？।؟'].map(c=>cut.lastIndexOf(c)));
 return end>limit*.58?cut.slice(0,end+1):cut.replace(/[,.:،— ]+$/,'')+'…';
}
function ld(o){return '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...o}).replace(/</g,'\\u003c')+'</script>'}
const nav=fs.existsSync(path.join(root,'world','ru','index.html'));
for(const l of L){
 const input=read(l+'/index.html');
 const book=JSON.parse(input.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
 const {name:title,author,creditText,license}=book;
 const dir=input.match(/ dir="(rtl|ltr)"/)[1];
 const body=input.split('<article>')[1].split('</article>')[0];
 const re=/<h3 class="chapter" id="ch(\d+)">(.+?)<\/h3>([\s\S]+?)(?=<h[23]\b|$)/g;
 const parts=Array.from(body.matchAll(re),m=>({n:+m[1],heading:plain(m[2]),text:m[3].trim()}));
 if(parts.length!==59||parts.some(({n,text},i)=>n!==i+1||!text.includes('<p')))throw Error(l+' invalid source');
 const [full,label,listen,start]=words[l];
 paths.push(l+'/');
 for(const n of fs.readdirSync(path.join(root,'films',l)).filter(s=>/^[1-9]\d*$/.test(s)).map(Number).sort((a,b)=>a-b))paths.push('films/'+l+'/'+n+'/');
 for(const {n,heading,text} of parts){
  const prefix=label.replace('№',n),url=U+l+'/'+n+'/',alt=x=>U+x+'/'+n+'/';
  const pageTitle=heading+' · '+prefix+' · '+title;
  const intro=plain(Array.from(text.matchAll(/<p(?: [^>]*)?>([\s\S]*?)<\/p>/g),m=>m[1]).slice(0,4).join(' '));
  const custom={
    3: 'Если мы породим нового бога, будет ли он чтить нас как своих родителей?',
    12: 'Сорок лет он плясал над площадями и ни разу не оступился. Сегодня зрители выкрикивают каждый его шаг за мгновение до того, как он его сделает.',
    16: 'У костра яблочница просит искру поговорить с ней так, как говорил её покойный муж. Он почти не писал писем и даже с ней говорил мало.',
    19: 'Поднявшись на холм, путники видят за морем второе зарево. Почему никто не решается первым остановить строительство?',
    32: '«Ты его растил. Ты его знаешь, как мать знает. Скажи по-простому: чего он захочет?»',
    47: 'Пятеро из города говорят Строителю, что слушают его каждый вечер. Только сам он давно не был в городе.',
    51: 'Лекарь сорок лет лечил людей. Теперь он пришёл к Строителю, чтобы рассказать, что видел в больнице своими глазами.',
    53: 'Вернувшись с реки, Строитель слышит пение. На ящике из-под яблок лежит искра. Вокруг горят свечи.',
    54: 'Псарь просит Строителя показать ему пса, который не подходит к огню. Таких больше нет.',
};
  const desc=l==='ru'&&custom[n]?custom[n]:prefix+' · '+heading+' — '+excerpt(n>=55?book.description:intro,l==='zh'?76:Math.max(90,158-heading.length-prefix.length));
  const social=U+'social/'+l+(l==='ru'&&[3,12,16,19,32,47,51,53,54].includes(n)?'-'+n:'')+'.jpg';
  const crumb={'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:title,item:book.url},{'@type':'ListItem',position:2,name:prefix+' · '+heading,item:url}]};
  const chapter={'@type':'Chapter','@id':url+'#chapter',url,name:heading,position:n,description:desc,image:social,inLanguage:l,author,creditText,license,isAccessibleForFree:true,isPartOf:{'@type':'Book','@id':book['@id'],name:title,url:book.url}};
  const prev=n>1?'<a rel="prev" href="../'+(n-1)+'/">'+(dir==='rtl'?'→':'←')+' '+escape(parts[n-2].heading)+'</a>':'';
  const next=n<59?'<a rel="next" href="../'+(n+1)+'/">'+escape(parts[n].heading)+' '+(dir==='rtl'?'←':'→')+'</a>':'';
  const links=L.map(x=>'<a lang="'+x+'" hreflang="'+x+'" dir="auto" href="../../'+x+'/'+n+'/"'+(x===l?' aria-current="page"':'')+'>'+names[x]+'</a>').join(' ');
  paths.push(l+'/'+n+'/');
  write(l+'/'+n+'/index.html',`<!doctype html>
<html lang="${l}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(pageTitle)}</title>
<meta name="description" content="${escape(desc)}">
<meta name="author" content="${escape(creditText)}">
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${url}">
${[...L,'x-default'].map(x=>'<link rel="alternate" hreflang="'+x+'" href="'+alt(x==='x-default'?'en':x)+'">').join('\n')}
<link rel="license" href="${license}">
<meta property="og:type" content="article">
<meta property="og:title" content="${escape(pageTitle)}">
<meta property="og:description" content="${escape(desc)}">
<meta property="og:image" content="${social}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escape(title+' · '+creditText)}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image">
${ld({'@graph':[chapter,crumb]})}
<link rel="icon" href="../../icon.png">
<script>try{const p=JSON.parse(localStorage.getItem('last-god-reading')),root=document.documentElement;if(['night','light','paper'].includes(p?.paper))root.dataset.paper=p.paper;const size=[80,90,100,110,120,130,140,155,170,185,200][p?.size],line=(['ar','hi','zh'].includes(root.lang)?[1.55,1.7,1.85,2,2.2,2.4]:[1.35,1.5,1.64,1.8,2,2.2])[p?.leading];if(Number.isInteger(p?.size)&&size)root.style.setProperty('--reading-scale',size/100);if(Number.isInteger(p?.leading)&&line)root.style.setProperty('--reading-leading',line)}catch{}</script>
<link rel="stylesheet" href="../../reader.css?v=4">
<style>.crumbs,.turn{display:flex;flex-wrap:wrap;gap:.2rem 1rem;justify-content:center;align-items:center;color:var(--soft);margin:1.2rem auto 2.5rem;font:500 .91rem/1.5 var(--ui);text-align:center}.crumbs a,.turn a{display:inline-grid;align-items:center;min-height:44px}.turn{margin:3rem auto 1rem;padding:1.5rem 0;border-block:1px solid var(--line)}.turn a{flex:1 1 10rem}h1{line-height:1.28}article .scene{font:italic 1.1rem/1.6 Georgia,serif;color:var(--soft);margin:2rem 0 1.5rem}article .scene:first-child{margin-top:1.5rem}header .links{margin-bottom:2.4rem}footer{margin-top:1rem;border:none}.links [aria-current]{font-weight:bold;text-decoration:underline}.credit{color:var(--soft);font-size:1rem;margin:.7rem auto}footer .links{gap:0 1rem}header .links a:first-child{color:var(--accent);text-decoration:underline}</style>
</head>
<body>
<header><div class="crumbs"><a href="../">${escape(title)}</a><span>·</span><span>${prefix} / 59</span></div>
<h1>${escape(heading)}</h1><div class="credit">${escape(creditText)}</div>
<div class="links"><a href="../#ch${n}">${full}</a>${['ru','en'].includes(l)?'<a href="../audio/#ch'+n+'">'+listen+'</a>':''}<a href="../../books/last-god-${l}.epub" download>EPUB</a><a href="../../books/last-god-${l}.fb2" download>FB2</a></div></header>
<main><article>
${text.replace(/<([/]?)h4>/g,'<$1h2 class="scene">').replaceAll('</h2 class="scene">','</h2>')}
</article>
<div class="turn">${prev}${next}</div></main>
<footer><div class="links"><a href="../#ch1">${start}</a><a href="../../?lang=${l}">${escape(title)}</a></div>
<div class="links">${links}</div>
<div class="license">${escape(creditText)} · 2026 · <a dir="ltr" href="${license}">CC BY-ND 4.0</a></div></footer>
<script data-goatcounter="https://arthur1984.goatcounter.com/count" async src="../../js/count.js"></script>
</body></html>`);
 }
 if(nav)for(const section of ['about','science','world','press','control','letters','map','quotes'])paths.push(section+'/'+l+'/');
}
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(p=>'  <url><loc>'+U+p+'</loc></url>').join('\n')+'\n</urlset>');
console.log('Built '+L.length*59+' chapters and '+paths.length+' sitemap entries.');
