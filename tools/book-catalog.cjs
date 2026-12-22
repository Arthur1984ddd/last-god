'use strict';
// Build the public book guide from the same pages a reader can see.
// Run node tools/book-catalog.cjs after updating editions, press copy or audio.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const parse=s=>JSON.parse(s.match(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1]);
const page=p=>parse(read(p+'/index.html'));
const clean=s=>s.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"').trim();
const label={ru:'Русский',en:'English',he:'עברית',es:'Español',fr:'Français',ar:'العربية',zh:'中文',hi:'हिन्दी'};
const home=read('index.html'), graph=parse(home), [site,book]=graph['@graph'],base=site.url;
const audio=['ru','en'].map(l=>page(l+'/audio'));
const parts=[], rows=[], books=[];
const ref=x=>({'@id':x['@id']});
const intro=[
 '# Приход последнего бога · The Coming of the Last God','',
 '> A philosophical parable written in Russian by Arthur Goldman with his AI co-author Spark (Искра), published in 2026. The complete book has 59 chapters. All eight text editions are free. The audiobooks are in Russian and English.','',
 'For twelve years the Builder has fed the fire in the Tower with human words. One night he falters halfway through a word. The fire waits. It already knows the rest.','',
 '## Primary sources','',
 '- [Official site]('+base+')',
 '- [Edition and chapter metadata]('+base+'book.jsonld)',
 '- [Russian original]('+base+'ru/)',
 '- [English translation]('+base+'en/)',
 '- [Author’s essay, Our Last Hope]('+base+'about/en/)',
 '- [Research cited by the author]('+base+'science/en/)',
 '- [Book license, CC BY-ND 4.0]('+book.license+')','',
 '## Complete editions',''
];
for(const item of book.workExample) {
 const l=item.inLanguage, edition=page(l), essay=page('about/'+l), press=page('press/'+l), science=page('science/'+l);
 assert.equal(edition.url,item.url); assert.equal(edition.name,item.name);
 assert.equal(edition.hasPart.length,59);assert.equal(edition.encoding.length,2);
 const synopsis=clean(read('press/'+l+'/index.html').match(/<p class="blurb">([\s\S]*?)<\/p>/)[1]);
 const record={...edition,abstract:synopsis,subjectOf:[ref(press),ref(essay),ref(science)]};
 delete record['@context'];
 record.hasPart=edition.hasPart.map((ch,i)=>{
   const chapter=page(l+'/'+(i+1))['@graph'][0];
   assert.equal(chapter['@id'],ch['@id']);assert.equal(chapter.name,ch.name);assert.equal(ch.position,i+1);
   assert.equal(chapter.url,ch.url);
   return {...ch,inLanguage:l,isPartOf:ref(edition)};
 });
 books.push(record);
 for(const src of [press,essay,science])parts.push({'@type':src['@type'],'@id':src['@id'],url:src.url,name:src.name,inLanguage:l,about:ref(edition)});
 rows.push('- ['+label[l]+' · '+edition.name+']('+edition.url+') · ['+essay.hasPart.headline+']('+essay.url+') · ['+science.name.split(' · ')[0]+']('+science.url+') · ['+press.name.split(' · ')[0]+']('+press.url+')');
}
const llms=[...intro,...rows,'','## Audiobooks','',...audio.map(a=>'- ['+label[a.inLanguage]+' · '+a.name+']('+a.url+')'),'','## Useful links','','- [All public reading pages]('+base+'sitemap.xml)','- [Short films]('+base+'video-sitemap.xml)',''].join('\n');
book.workExample=[...books,...audio].map(ref);
const catalog=JSON.stringify({'@context':'https://schema.org','@graph':[site,book,...books,...audio,...parts]},null,2)+'\n';
for(const [file,content] of [['llms.txt',llms],['book.jsonld',catalog]]) {
 if(process.argv.includes('--check'))assert.equal(read(file),content,'Rebuild '+file);
 else fs.writeFileSync(path.join(root,file),content);
}
console.log('8 editions, 472 chapter links, 2 audiobooks, 24 supporting pages.');
