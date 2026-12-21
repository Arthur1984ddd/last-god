"""Build the two listening pages from the reader contents and the audio manifests."""
from html import escape, unescape
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://arthur1984ddd.github.io/last-god/'
PATHS = {
    'play':'M7 4v16l13-8Z',
    'pause':'M6 4h4v16H6zM14 4h4v16h-4z',
    'previous':'M5 5v14M19 5v14L8 12Z',
    'next':'M19 5v14M5 5v14l11-7Z',
    'back':'M4 10a8.4 8.4 0 1 1 .8 7M4 4v6h6',
    'forward':'M20 10a8.4 8.4 0 1 0-.8 7M20 4v6h-6',
    'book':'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    'arrow':'M4 12h16M11 5l-7 7 7 7',
    'save':'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
    'list':'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
}
def icon(key):
    number = '<text x="12" y="15.3" text-anchor="middle">15</text>' if key in ['back','forward'] else ''
    return f'<svg class="i-{key}" viewBox="0 0 24 24" aria-hidden="true"><path d="{PATHS[key]}"/>{number}</svg>'

def clock(secs):
    return '%d:%02d' % divmod(round(secs),60)

def render(lang):
    ru = lang == 'ru'
    def t(a,b): return a if ru else b
    other = t('en','ru')
    m = json.loads((ROOT/f'audio/{lang}/manifest.json').read_text())
    text = (ROOT/lang/'index.html').read_text()
    contents = text.split('<details id="contents">')[1].split('</details>')[0]
    rows, titles = [], []
    for part,num,name in re.findall(r'<div class="part">([^<]*)</div>|<a href="#ch(\d+)">([^<]*)</a>',contents):
        if part:
            rows.append(f'<h3>{part}</h3>')
            continue
        n = int(num)
        ch = m['chapters'][n-1]
        assert n == ch['number'] == len(titles)+1
        titles.append(name)
        file = f'../../audio/{lang}/{ch["file"]}'
        duration = clock(ch['duration'])
        title = f'{t("Глава","Chapter")} {n}. {name}'
        download = f'Last-God-{n:02}-{lang.upper()}.m4a'
        rows.append(f'''<div class="row">
<a class="chapter" href="{file}" data-duration="{ch['duration']}" aria-label="{t('Слушать','Listen')} · {title}"><span class="no">{n:02}</span><span class="name">{name}</span><time>{duration}</time></a>
<a class="get" href="{file}" download="{download}" title="{t("Скачать главу","Download chapter")} · M4A" aria-label="{t("Скачать","Download")} · {title} · M4A" data-goatcounter-click="download/{lang}/audio/{n}">{icon('save')}</a></div>''')
    assert len(titles)==len(m['chapters'])==59
    title = escape(m['title'])
    author = escape(m['artist'])
    dur = round(m['duration']/60)
    length = f'{dur//60} ч {dur%60} мин' if ru else f'{dur//60} h {dur%60} min'
    size = str(round(m['size']/1e6)) + t(' МБ',' MB')
    tag = t('Аудиокнига','Audiobook')
    desc = t('Слушайте по главам на русском языке или скачайте всю аудиокнигу с оглавлением.','Listen chapter by chapter in English or download the complete audiobook with chapter markers.')
    url = BASE+lang+'/audio/'
    doc = f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0d0906">
<title>{title} · {tag}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="ru" href="{BASE}ru/audio/">
<link rel="alternate" hreflang="en" href="{BASE}en/audio/">
<meta property="og:title" content="{title} · {tag}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}social/{lang}.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../../icon.png">
<link rel="preload" href="../../fonts/cormorant-audio.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../../audio/player.css?v=2">
<script defer src="../../audio/player.js"></script>
</head>
<body>
<header>
 <a href="../../">{icon("arrow")}{t("На главную","Home")}</a>
 <nav aria-label="{t('Язык озвучки','Audiobook language')}">
 <a lang="ru" href="../../ru/audio/" hreflang="ru" {'aria-current="page"' if ru else 'id="alt"'}>Русский</a>
 <a lang="en" href="../../en/audio/" hreflang="en" {'aria-current="page"' if not ru else 'id="alt"'}>English</a>
 </nav>
</header>
<main>
<section id="player" aria-label="{t('Аудиоплеер','Audio player')}">
 <div class="art">
 <div class="eyebrow">{tag} <span>·</span> {length}</div>
 <h1>{title}</h1>
 <p>{author}</p></div>
 <div class="panel">
 <div class="kicker"><a href="#contents">{icon("list")}<span id="now">{t("Глава","Chapter")} 1 / 59</span></a>
 <a id="read" href="../#ch1">{icon("book")}{t("Читать","Read")}</a></div>
 <h2 id="current" aria-live="polite">{titles[0]}</h2>
 <audio controls preload="none" src="../../audio/{lang}/01.m4a"></audio>
 <div id="controls" hidden>
  <input id="seek" type="range" aria-label="{t("Время воспроизведения","Playback position")}" min="0" max="{m['chapters'][0]['duration']}" step="0.1" value="0">
  <div class="times"><span id="elapsed">0:00</span><span id="duration">{clock(m['chapters'][0]['duration'])}</span></div>
  <div class="buttons">
   <button id="prev" aria-label="{t('Предыдущая глава','Previous chapter')}" disabled>{icon("previous")}</button>
   <button id="rew" aria-label="{t('Назад на 15 секунд','Back 15 seconds')}">{icon('back')}</button>
   <button id="play" aria-label="{t('Слушать','Play')}">{icon('play')}{icon('pause')}</button>
   <button id="fwd" aria-label="{t('Вперёд на 15 секунд','Forward 15 seconds')}">{icon('forward')}</button>
   <button id="next" aria-label="{t('Следующая глава','Next chapter')}">{icon("next")}</button>
  </div>
  <div class="options">
   <label class="rate"><select id="speed" aria-label="{t('Скорость','Playback speed')}">{''.join(f'<option value="{s}" {"selected" if s==1 else ""}>{s}×</option>' for s in [.75,1,1.1,1.25,1.5,1.75,2])}</select></label>
   <a class="one" id="single" href="../../audio/{lang}/01.m4a" download="Last-God-01-{lang.upper()}.m4a">{icon('save')}{t("Скачать главу","Download chapter")}</a>
  </div>
 </div>
 <div id="status" role="status"></div>
 <button id="whole" hidden>{icon('save')}<span>{t("Скачать всю книгу","Download full book")}</span> <small>M4B · {size}</small></button>
 <div id="job" hidden><progress max="100" value="0"></progress><button id="cancel">{t("Отмена","Cancel")}</button></div>
 <div id="notice" role="status"></div>
 <a id="ready" download="{m['file']}" hidden>{t("Сохранить M4B ещё раз","Save M4B again")}</a>
 </div>
</section>
<section id="contents" aria-labelledby="toc">
 <div class="toc"><h2 id="toc">{t('Оглавление','Chapters')}</h2><span>{t('59 глав','59 chapters')}</span></div>
 <label class="auto" hidden><input id="advance" type="checkbox" checked>{t('Автопереход к следующей главе','Play next chapter automatically')}</label>
 {chr(10).join(rows)}
 <a class="up" href="#player">{t("К плееру","Back to player")} ↑</a>
</section>
</main>
<footer>{author} · 2026 <span>·</span> {t("Озвучено в ElevenLabs","Narrated with ElevenLabs")} <span>·</span> <a href="https://creativecommons.org/licenses/by-nd/4.0/">CC BY-ND 4.0</a></footer>
<script data-goatcounter="https://arthur1984.goatcounter.com/count" async src="../../js/count.js"></script>
</body>
</html>'''
    path=ROOT/lang/'audio'
    path.mkdir(exist_ok=True)
    (path/'index.html').write_text(doc+'\n')

if __name__ == '__main__':
    for code in ('ru','en'):render(code)
