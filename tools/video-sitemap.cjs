// Build video-sitemap.xml from the live, localized watch pages. No packages required.
// Run "node tools/video-sitemap.cjs" or add "--check" to test the existing file.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const languages = ['ru','en','he','es','fr','ar','zh','hi'];
const host = 'https://arthur1984ddd.github.io/last-god/';
const target = path.join(root,'video-sitemap.xml');
const escape = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const plain = html => html.replace(/<[^>]*>/g,'')
  .replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&#x27;',"'")
  .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&').trim();
const films = path.join(root,'films');
const chapters = language => fs.readdirSync(path.join(films,language),{withFileTypes:true})
  .filter(entry => entry.isDirectory() && /^[1-9]\d*$/.test(entry.name))
  .map(entry => Number(entry.name)).sort((a,b) => a-b);
const ids = chapters('ru');
assert.ok(ids.length > 0, 'No watch pages found');
for (const lang of languages) assert.deepEqual(chapters(lang),ids,'Incomplete film set for ' + lang);
const records = [];
const seen = new Set();
for (const lang of languages) for (const n of ids) {
  const html = fs.readFileSync(path.join(films,lang,String(n),'index.html'),'utf8');
  const url = host + 'films/' + lang + '/' + n + '/';
  const tags = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
    .flatMap(m => {const obj = JSON.parse(m[1]); return obj['@graph'] || obj;});
  const videos = tags.filter(v => v['@type'] === 'VideoObject');
  assert.equal(videos.length,1,'Expected one primary video at ' + url);
  const v = videos[0];
  const player = html.match(/<video\b[^>]*>/i)?.[0];
  assert.ok(player, 'Missing player ' + url);
  assert.ok(html.includes('rel="canonical" href="' + url + '"'), 'Wrong canonical ' + url);
  assert.ok(html.includes('<html lang="' + lang + '"'), 'Wrong language ' + url);
  assert.ok(!seen.has(url), 'Duplicate URL ' + url);
  seen.add(url);
  if (v.url) assert.equal(v.url,url);
  const poster = Array.isArray(v.thumbnailUrl) ? v.thumbnailUrl[0] : v.thumbnailUrl;
  for (const [attr,expected] of [['src',v.contentUrl],['poster',poster]]) {
    const field = player.match(new RegExp('\\s' + attr + '="([^"]+)"'));
    assert.ok(field, 'Missing ' + attr + ' at ' + url);
    assert.equal(new URL(plain(field[1]),url).href,expected,'Player mismatch at ' + url);
    assert.ok(expected.startsWith(host + 'films/'), 'External or invalid media ' + expected);
    const asset = path.join(root,expected.slice(host.length));
    assert.ok(fs.statSync(asset).size > 0,'Empty file ' + asset);
  }
  assert.ok(v.name && v.description && v.description.length <= 2048, 'Invalid metadata ' + url);
  const title = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  assert.ok(title && plain(title[1]) === v.name,'Title mismatch at ' + url);
  assert.ok(plain(html.split('<body')[1]).includes(v.description), 'Invisible description ' + url);
  const duration = v.duration ? Number(/^PT(\d+)S$/.exec(v.duration)?.[1])
    : [23,32,58].includes(n) ? 44 : [1,9,12,19,57].includes(n) ? 24 : null;
  if (duration !== null) assert.ok(Number.isInteger(duration) && duration >= 1 && duration <= 28800,'Invalid duration ' + url);
  if (v.uploadDate) assert.ok(Number.isFinite(Date.parse(v.uploadDate)), 'Invalid uploadDate ' + url);
  const fields = {
    thumbnail_loc:poster,title:v.name,description:v.description,content_loc:v.contentUrl,
    duration,publication_date:v.uploadDate
  };
  const lines = Object.entries(fields).filter(([,value]) => value != null)
    .map(([key,value]) => '      <video:' + key + '>' + escape(value) + '</video:' + key + '>');
  records.push(['  <url>', '    <loc>' + escape(url) + '</loc>', '    <video:video>', ...lines,
    '    </video:video>', '  </url>'].join('\n'));
}
const xml = ['<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
  ...records,'</urlset>',''].join('\n');
if (process.argv.includes('--check')) assert.equal(xml,fs.readFileSync(target,'utf8'),'Rebuild outdated video sitemap');
else fs.writeFileSync(target,xml);
console.log('Verified ' + records.length + ' localized watch pages for chapters ' + ids.join(', ') + '.');
