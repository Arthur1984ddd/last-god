// Run node tools/interactive-schema.cjs after rebuilding the site editions.
// With --check, validate generated tags without writing any pages.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const schema = require('../js/interactive.js');
const root = path.resolve(__dirname, '..');
const langs = ['ru','en','he','es','fr','ar','hi','zh'];
const load = p => fs.readFileSync(path.join(root,p),'utf8');
function source(file, globalName) {
  const prefix = 'window.' + globalName + ' = ';
  const text = load(file);
  assert.ok(text.includes(prefix), 'Missing ' + globalName);
  return JSON.parse(text.split(prefix)[1].trim().replace(/;$/, ''));
}
const sources = {
  control:source('control/story.js','RiverStories'),
  letters:source('letters/editions.js','LetterEditions')
};
const start = '<!-- Interactive metadata -->';
const end = '<!-- End interactive metadata -->';
function decorate(section, lang, html) {
  const data = sources[section][lang];
  const json = schema(section,lang,data);
  const address = JSON.parse(json).url;
  assert.ok(html.includes('rel="canonical" href="' + address + '"'), address);
  assert.ok(html.includes('<html lang="' + lang + '"'), lang);
  const block = [
    start,
    '<script type="application/ld+json" id="interactive-data" data-section="' + section + '">' + json + '</script>',
    '<script defer data-goatcounter="https://arthur1984.goatcounter.com/count" data-goatcounter-settings=\'{"no_onload":true,"no_events":true}\' src="../../js/count.js"></script>',
    '<script defer src="../../js/interactive.js"></script>',
    end
  ].join('\n');
  const cleaned = html.replace(/<!-- Interactive metadata -->[\s\S]*?<!-- End interactive metadata -->\r?\n/, '');
  assert.ok(!cleaned.includes('application/ld+json') && !cleaned.includes('data-goatcounter='), 'Unexpected existing metadata on ' + address);
  assert.ok(cleaned.includes('</head>'));
  return cleaned.replace('</head>', block + '\n</head>');
}
module.exports = decorate;
if (require.main === module) {
  const check = process.argv.includes('--check');
  let changed = 0;
  for (const [section,texts] of Object.entries(sources)) {
    assert.deepEqual(Object.keys(texts).sort(),langs.slice().sort());
    for (const lang of langs) {
      const target = section + '/' + lang + '/index.html';
      const html = load(target);
      const output = decorate(section,lang,html);
      const data = texts[lang];
      const plain = s => s.replaceAll('&quot;','"').replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>');
      assert.equal(plain(output.match(/<h1[^>]*>(.*?)<\/h1>/)[1]),data.title,target);
      assert.equal(plain(output.match(/<meta name="description" content="(.*?)">/)[1]),data.intro,target);
      assert.equal(decorate(section,lang,output),output,'Non-repeatable build of ' + target);
      if (html === output) continue;
      assert.ok(!check,'Out-of-date schema on ' + target);
      fs.writeFileSync(path.join(root,target),output);
      changed++;
    }
  }
  console.log('Checked 16 interactive pages. Updated ' + changed + '.');
}
