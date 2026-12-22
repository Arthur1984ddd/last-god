(()=>{
'use strict';
const $=s=>document.querySelector(s), lang=document.documentElement.lang;
try{localStorage.setItem('last-god-lang',lang)}catch{}
const video=$('video'),voice=$('.voice select'),n=$('.list a[aria-current]').dataset.ch,story=$('.story'),prose=$('.prose');
const url=new URL(location.href);
const requested=url.searchParams.get('voice');
$('.book-language').onchange=e=>location.assign('../../'+e.target.value+'/'+n+'/'+url.search);
function setVoice(){
 const v=voice.value,src='../../'+v+n+'.mp4';
 if(video.getAttribute('src')!==src){video.src=src;video.load()}
 $('.listen').href='../../../'+v+'/audio/?lang='+lang+'#ch'+n;
 $('.get').href=src;
 for(const a of document.querySelectorAll('.list a'))a.href='../'+a.dataset.ch+'/'+url.search;
}
voice.value=['ru','en'].includes(requested)?requested:lang==='ru'?'ru':'en';
setVoice();
voice.onchange=()=>{url.searchParams.set('voice',voice.value);history.replaceState(null,'',url);setVoice()};
story.addEventListener('toggle',async()=>{
 if(!story.open||prose.children.length)return;
 prose.textContent=story.dataset.loading;
 try{
  const response=await fetch('../../../'+lang+'/'+n+'/');
  if(!response.ok)throw Error();
  const part=new DOMParser().parseFromString(await response.text(),'text/html').querySelector('article');
  if(!part)throw Error();
  prose.replaceChildren(...part.children);
 }catch{prose.replaceChildren($('.read').cloneNode(true))}
});
})();
