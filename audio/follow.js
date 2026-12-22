(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const audio=document.querySelector('audio'),seek=$('seek');
  if(!window.BookAudio||!audio||!seek||$('controls').hidden||$('readAlong'))return;
  const {voice,lang,t}=window.BookAudio;
  const [label,autoLabel,hint,loading,failed]={
    ru:['Читать с подсветкой','Автопрокрутка','Подсветка приблизительная. Нажмите на абзац, чтобы перейти к нему в записи.','Загружаем главу…','Не удалось загрузить текст.'],
    en:['Read along','Auto-scroll','Highlighting is approximate. Select a paragraph to jump to it in the recording.','Loading chapter…','Couldn’t load the text.'],
    fr:['Lire en écoutant','Défilement automatique','Le surlignage est approximatif. Sélectionnez un paragraphe pour le retrouver dans l’enregistrement.','Chargement du chapitre…','Impossible de charger le texte.'],
    es:['Leer mientras escuchas','Desplazamiento automático','El resaltado es aproximado. Pulsa un párrafo para ir a ese punto del audio.','Cargando el capítulo…','No se pudo cargar el texto.'],
    zh:['边听边读','自动滚动','高亮与朗读大致同步。点按段落可跳转到录音中的对应位置。','正在加载章节…','无法加载正文。'],
    hi:['सुनते हुए पढ़ें','अपने आप स्क्रॉल करें','हाइलाइट और आवाज़ में थोड़ा अंतर हो सकता है। किसी अनुच्छेद पर टैप करके रिकॉर्डिंग में उस जगह पर जाएँ।','अध्याय लोड हो रहा है…','पाठ लोड नहीं हो सका।'],
    he:['קריאה תוך כדי האזנה','גלילה אוטומטית','ההדגשה מסונכרנת בקירוב. לחיצה על פסקה תעביר את ההקלטה לתחילת הפסקה.','הפרק בטעינה…','לא ניתן לטעון את הטקסט.'],
    ar:['اقرأ أثناء الاستماع','تمرير تلقائي','توقيت التظليل تقريبي. اضغط على فقرة للانتقال إلى موضعها في التسجيل.','جارٍ تحميل الفصل…','تعذّر تحميل النص.']
  }[lang];
  function element(tag,text){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    return el;
  }
  const panel=element('details'),summary=element('summary',label);
  const bar=element('div'),toggle=element('label'),auto=element('input');
  const note=element('p',hint),status=element('p'),page=element('div');
  panel.id='readAlong';
  bar.className='follow-bar';
  note.className='follow-note';
  page.className='follow-page';
  page.lang=lang;
  page.setAttribute('role','group');
  page.setAttribute('aria-labelledby','current');
  status.setAttribute('role','status');
  auto.type='checkbox';
  auto.checked=true;
  toggle.append(auto,autoLabel);
  bar.append(toggle);
  panel.append(summary,bar,note,status,page);
  $('controls').after(panel);

  // Fetch only on first expansion. Parse chapter content in a detached document.
  // Only strings are copied into the player, never the book's HTML or scripts.
  const editions=new Map();
  function book(code){
    if(!editions.has(code)){
      const request=fetch('../../'+code+'/').then(async response=>{
        if(!response.ok)throw Error('book');
        const html=await response.text();
        const article=html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
        if(!article)throw Error('article');
        const doc=new DOMParser().parseFromString(article[1],'text/html');
        const chapters=new Map();
        let lines;
        for(const node of doc.querySelectorAll('h3.chapter,h4,p,li')){
          if(node.tagName==='H3'){
            lines=[];
            chapters.set(node.id,lines);
          }
          if(!lines)continue;
          for(const br of node.querySelectorAll('br'))br.replaceWith('\n');
          lines.push(node.textContent.trim());
        }
        if(!chapters.size)throw Error('chapters');
        return chapters;
      }).catch(e=>{editions.delete(code);throw e});
      editions.set(code,request);
    }
    return editions.get(code);
  }

  // Each edition uses the same block order. Spoken lengths are always estimated
  // from the recording's edition, even if the displayed text is a translation.
  const timeHints={
    // Independently timed starts from the six film source recordings.
    ru23:{13:73.7,14:92.24,17:109.79},en23:{13:75.3,14:94.73,17:115.5},
    ru32:{2:12,12:73.04,16:114.61,32:294.21,33:309.33},en32:{2:11.5,12:69.82,16:106.39,32:289.14,33:303.58},
    ru58:{3:26.38,4:28.85,46:402.61,47:410.32,48:412.88,49:422.21},en58:{3:26.55,4:29.37,46:401.24,47:409.8,48:411.45,49:421}
  };
  function gaps(bytes,duration){
    const view=new DataView(bytes);
    for(let i=4;i+16<=view.byteLength;i++){
      if(view.getUint32(i)!==0x7374737a)continue; // stsz
      if(view.getUint32(i+8)!==0)return [];
      const count=view.getUint32(i+12);
      if(!count||count*4+i+16>view.byteLength||view.getUint32(i-4)!==20+count*4)return [];
      if(Math.abs(count*1024/44100-duration)>1)return [];
      const step=duration/count,pauses=[];
      let length=0;
      for(let j=0;j<=count;j++){
        if(j<count&&view.getUint32(i+16+j*4)<30)length++;
        else {
          if(length>=5)pauses.push([(j-length)*step,j*step]);
          length=0;
        }
      }
      return pauses;
    }
    return [];
  }
  function timing(lines,voice,n,duration,pauses){
    const ru=voice==='ru',last=lines.length;
    const weights=lines.map((s,i)=>{
      const stops=(s.match(/[.?!…]/g)||[]).length;
      const short=(s.match(/[—,;:\n]/g)||[]).length;
      return s.length+(i?6:ru?21:15)+4.1*stops+2.1*short;
    });
    const cumulative=[0];
    for(const w of weights)cumulative.push(cumulative.at(-1)+w);
    const first=pauses.find(([a,b])=>a>.8&&b-a>.65&&b<9);
    const end=pauses.at(-1);
    const tail=end&&duration-end[1]<.08?end[0]:duration-(ru?2.6:1.65);
    const intro=first?first[1]:(ru?2.8:2.3)+lines[0].length/(ru?14:18);
    const start=Math.min(duration*.38,intro);
    const anchors=[[0,0],[1,start]];
    const timed=timeHints[voice+n]||{};
    for(const [key,seconds] of Object.entries(timed)){
      if(+key<last&&seconds>anchors.at(-1)[1]&&seconds<tail)anchors.push([+key,seconds]);
    }
    anchors.push([last,Math.max(tail,start+.1)]);
    const times=[0];
    for(let a=1;a<anchors.length;a++){
      const [lo,from]=anchors[a-1],[hi,to]=anchors[a];
      const seconds=to-from, span=cumulative[hi]-cumulative[lo];
      const breaks=pauses.filter(([s,e])=>s>=from&&e<to);
      const extra=([s,e])=>Math.max(0,e-s-.23);
      const free=seconds-breaks.reduce((v,p)=>v+extra(p),0);
      for(let i=lo;i<hi;i++){
        let at=from+(cumulative[i]-cumulative[lo])*free/span;
        if(i>lo){
          for(const p of breaks)if(at>=p[0])at+=extra(p);
          // Keep neighbouring highlights ordered and avoid snapping across
          // short dialogue turns just because there is a nearby pause.
          const window=Math.min(1.75,.42*seconds*Math.min(weights[i-1],weights[i])/span);
          let best=window;
          const estimate=at;
          for(const [s,e] of breaks){
            const score=Math.abs(e-estimate)/(1+Math.min(.8,e-s));
            if(score<best&&Math.abs(e-estimate)<window){at=e;best=score}
          }
          at=Math.max(times[i-1]+.04,Math.min(to-(hi-i)*.04,at));
        }
        times[i]=at;
      }
    }
    return times;
  }


  // A ranged request reads the sample-size table only. If the host ignores
  // Range, stop without downloading another full copy of the recording.
  const pausesByUrl=new Map();
  let inflight;
  async function getPauses(src,duration){
    if(pausesByUrl.has(src))return pausesByUrl.get(src);
    if(navigator.connection?.saveData||!window.AbortController)return [];
    const size=Math.min(262144,Math.ceil(duration*44100/1024)*4+4096);
    const controller=new AbortController();
    inflight=controller;
    const timeout=setTimeout(()=>controller.abort(),6000);
    try{
      const r=await fetch(src,{headers:{Range:'bytes=0-'+(size-1)},signal:controller.signal});
      if(r.status!==206||+r.headers.get('Content-Length')>size){
        controller.abort();
        return [];
      }
      const data=await r.arrayBuffer();
      if(data.byteLength>size)return [];
      const pauses=gaps(data,duration);
      pausesByUrl.set(src,pauses);
      return pauses;
    }catch(_){return []}
    finally{
      clearTimeout(timeout);
      if(inflight===controller)inflight=null;
    }
  }

  let sequence=0,times=[],buttons=[],selected=-1;
  function highlight(){
    if(!panel.open||!times.length)return;
    const now=+seek.value;
    let i=0;
    while(i+1<times.length&&times[i+1]<=now)i++;
    const line=buttons[i];
    if(i!==selected){
      if(selected>=0)buttons[selected].removeAttribute('aria-current');
      line.setAttribute('aria-current','true');
      selected=i;
    }
    if(!auto.checked)return;
    const h=page.clientHeight,block=line.offsetHeight;
    let position=line.offsetTop-(h-block)*.42;
    if(block>h){
      const fraction=(now-times[i])/((times[i+1]||+seek.max)-times[i]);
      position=line.offsetTop+(block-h)*Math.min(1,Math.max(0,1.4*fraction-.2));
    }
    // Do not scroll the main document or move keyboard focus during playback.
    if(Math.abs(page.scrollTop-position)>1)page.scrollTop=position;
  }

  async function refresh(){
    const turn=++sequence;
    if(inflight)inflight.abort();
    if(!panel.open)return;
    const id=$('read').hash.slice(1);
    const n=Number(id.slice(2)),src=audio.src,duration=+seek.max;
    buttons=[];
    times=[];
    selected=-1;
    page.replaceChildren();
    bar.hidden=note.hidden=page.hidden=true;
    status.textContent=loading;
    try{
      const [display,spoken]=await Promise.all([book(lang),book(voice).catch(()=>null)]);
      if(turn!==sequence)return;
      const text=display.get(id),original=spoken?.get(id);
      if(!text?.length||!n||!(duration>0))throw Error('chapter');
      const lines=original?.length===text.length?original:text;
      times=timing(lines,voice,n,duration,[]);
      buttons=text.map((line,i)=>{
        const button=element('button',line);
        button.type='button';
        button.addEventListener('click',()=>{
          if(turn!==sequence)return;
          // Keep the player's pending seek, resume position and rate intact.
          seek.value=Math.ceil(times[i]*10)/10;
          seek.dispatchEvent(new Event('input',{bubbles:true}));
          seek.dispatchEvent(new Event('change',{bubbles:true}));
        });
        return button;
      });
      page.replaceChildren(...buttons);
      status.textContent='';
      bar.hidden=note.hidden=page.hidden=false;
      page.scrollTop=0;
      highlight();
      const pauses=await getPauses(src,duration);
      if(turn!==sequence||!pauses.length)return;
      times=timing(lines,voice,n,duration,pauses);
      highlight();
    }catch(_){
      if(turn!==sequence)return;
      const a=element('a',t.read);
      a.href=$('read').href;
      status.replaceChildren(failed+' ',a);
    }
  }

  panel.addEventListener('toggle',()=>{
    $('player').classList.toggle('following',panel.open);
    refresh();
  });
  const manual=()=>{auto.checked=false};
  for(const event of ['wheel','touchmove'])page.addEventListener(event,manual,{passive:true});
  page.addEventListener('keydown',e=>{
    if(['Tab','PageUp','PageDown','Home','End','ArrowDown','ArrowUp'].includes(e.key))manual();
  });
  auto.addEventListener('change',highlight);
  new MutationObserver(refresh).observe(audio,{attributes:true,attributeFilter:['src']});
  for(const event of ['loadedmetadata','timeupdate','seeked'])audio.addEventListener(event,highlight);
  for(const id of ['rew','fwd'])$(id).addEventListener('click',highlight);
  seek.addEventListener('input',highlight);
  window.addEventListener('resize',highlight);
})();
