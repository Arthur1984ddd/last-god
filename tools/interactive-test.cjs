'use strict';
// No requests are made. Use the deployed copy of count.js with a fake sendBeacon.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const read = p => fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const langs = ['ru','en','fr','he','ar','es','hi','zh'];
const host = 'https://arthur1984ddd.github.io/last-god/';
const script = p => new vm.Script(read(p),{filename:p});
const counter = script('js/count.js');
const shared = script('js/interactive.js');
for (const section of ['letters','control']) {
  const story = script(section === 'control' ? 'control/story.js' : 'letters/editions.js');
  const table = {};
  for (const l of langs) {
    const src = read(section+'/'+l+'/index.html');
    table[l] = JSON.parse(src.match(/<script type="application\/ld\+json" id="interactive-data".*?>(.*?)<\/script>/)[1]);
    assert.equal(table[l].inLanguage,l);
    assert.equal(table[l].url,host+section+'/'+l+'/');
    assert.equal(table[l].isAccessibleForFree,true);
    assert.equal(table[l].isPartOf['@id'],host+'#site');
    const info = table[l].isBasedOn || table[l].mainEntity.isBasedOn;
    if (section === 'control') assert.equal(info['@id'],host+l+'/#book');
    else {
      assert.equal(info['@id'],host+l+'/58/#chapter');
      assert.equal(info.isPartOf['@id'],host+l+'/#book');
    }
    assert.equal(src.match(/src="..\/..\/js\/count\.js"/g).length,1);
  }
  for (const start of langs) {
    const html = read(section+'/'+start+'/index.html');
    const output = [];
    const secret = 'TEST-PRIVATE-DRAFT';
    const fields = Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],{
      dataset:{},hasAttribute:attr => attr==='href',value:secret,events:{},
      addEventListener(type,handler){assert(!this.events[type]);this.events[type]=handler;}
    }]));
    fields['interactive-data'].dataset.section = section;
    const location = new URL(table[start].url+'#'+secret);
    const document = {
      body:{},title:secret,referrer:'https://example.org/?x='+secret,
      documentElement:{lang:start},hidden:false,visibilityState:'visible',
      querySelector(q) {
        assert.equal(q,'script[data-goatcounter]');
        return {dataset:{goatcounter:html.match(/data-goatcounter="([^"]+)"/)[1],
           goatcounterSettings:html.match(/data-goatcounter-settings='([^']+)'/)[1]}};
      },
      getElementById:id=>fields[id],addEventListener(tag,fn){this[tag]=fn;}
    };
    const ctx = {location,document,console,screen:{width:375},localStorage:{getItem(){return null}},
      navigator:{sendBeacon(url){assert.ok(!url.includes(secret));output.push(new URL(url).searchParams);return true;}}};
    ctx.window=ctx.parent=ctx;
    vm.createContext(ctx);
    story.runInContext(ctx);
    shared.runInContext(ctx);
    assert.equal(output.length,0,'No analytics when blocked');
    counter.runInContext(ctx);
    assert.equal(output.length,0,'No default events');
    shared.runInContext(ctx);
    assert.equal(output.length,1);
    assert.equal(output[0].get('p'),'/last-god/'+section+'/'+start+'/');
    for (const l of langs) {
      document.documentElement.lang=l;
      document.change({target:{matches:q=>q==='select.book-language'}});
      assert.deepEqual(JSON.parse(fields['interactive-data'].textContent),table[l]);
      const ids=section==='control'?['read']:['epub','fb2','read23','read58','read59','audio58','start'];
      assert.deepEqual(Object.keys(fields).filter(id=>fields[id].events.click).sort(),ids.slice().sort());
      for (const id of ids) {
        const prev=output.length;
        fields[id].events.click();
        assert.equal(output.length,prev+1);
        const data=output.at(-1);
        const expected=['epub','fb2'].includes(id)?'download/'+l+'/'+id:section+'/'+l+'/'+id;
        assert.equal(data.get('p'),expected);
        assert.equal(data.get('t'),id);
        assert.equal(data.get('e'),'true');
        for (const key of ['q','r']) assert.equal(data.has(key),false);
        location.search='?test='+secret;
        fields[id].events.click();
        location.search='';
        assert.equal(output.length,prev+1);
      }
    }
  }
}
console.log('PASS 16 pages, 128 localized metadata transitions, 512 isolated click events, private drafts, decisions, queries and referrers excluded.');
