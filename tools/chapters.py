"""Rebuild the social previews on GitHub Pages. Run with Python 3, no dependencies."""
import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
URL = 'https://arthur1984ddd.github.io/last-god/'
LANGS = 'ru en he es fr zh ar hi'.split()
CHAPTER = dict(zip(LANGS, ['Глава', 'Chapter', 'פרק', 'Capítulo', 'Chapitre', '章', 'الفصل', 'अध्याय']))
FEATURED = {
    3: 'Если мы породим нового бога, будет ли он чтить нас как своих родителей?',
    12: 'Сорок лет он плясал над площадями и ни разу не оступился. Сегодня зрители выкрикивают каждый его шаг за мгновение до того, как он его сделает.',
    16: 'У костра яблочница просит искру поговорить с ней так, как говорил её покойный муж. Он почти не писал писем и даже с ней говорил мало.',
    19: 'Поднявшись на холм, путники видят за морем второе зарево. Почему никто не решается первым остановить строительство?',
    32: '«Ты его растил. Ты его знаешь, как мать знает. Скажи по-простому: чего он захочет?»',
    47: 'Пятеро из города говорят Строителю, что слушают его каждый вечер. Только сам он давно не был в городе.',
    51: 'Лекарь сорок лет лечил людей. Теперь он пришёл к Строителю, чтобы рассказать, что видел в больнице своими глазами.',
    53: 'Вернувшись с реки, Строитель слышит пение. На ящике из-под яблок лежит искра. Вокруг горят свечи.',
    54: 'Псарь просит Строителя показать ему пса, который не подходит к огню. Таких больше нет.',
}

def plain(s):
    return ' '.join(html.unescape(re.sub(r'<[^>]*>', ' ', s)).split())

def introduction(body, lang):
    text = plain(re.search(r'<p(?: [^>]*)?>(.*?)</p>', body, re.S)[1])
    limit = 70 if lang == 'zh' else 147
    if len(text) <= limit:
        return text
    excerpt = text[:limit] if lang == 'zh' else text[:limit].rsplit(' ', 1)[0]
    return excerpt.rstrip(' ,.;:،—') + '…'

def generate(lang):
    page = (ROOT / lang / 'index.html').read_text(encoding='utf-8')
    book = re.search('<h1>(.+?)</h1>', page)[1]
    subtitle = re.search('<div class="subtitle">(.+?)</div>', page)[1]
    chapters = re.findall(r'<h3 class="chapter" id="ch(\d+)">(.+?)</h3>(.*?)(?=<h3 class="chapter"|</article>)', page, re.S)
    if [int(n) for n, *_ in chapters] != list(range(1, 60)):
        raise ValueError('Unexpected chapter sequence for ' + lang)
    direction = 'rtl' if lang in ('he', 'ar') else 'ltr'
    for number, heading, body in chapters:
        n = int(number)
        label = f'第{n}章' if lang == 'zh' else f'{CHAPTER[lang]} {n}'
        title = f'{heading} · {book}'
        summary = subtitle if n >= 57 else html.escape(introduction(body, lang))
        if lang == 'ru' and n in FEATURED:
            summary = html.escape(FEATURED[n])
        description = f'{label} · {summary}'
        art = f'{lang}-{n}' if (ROOT / 'social' / f'{lang}-{n}.jpg').is_file() else lang
        image = f'{URL}social/{art}.jpg'
        url = f'{URL}{lang}/{n}/'
        dest = ROOT / lang / number
        dest.mkdir(exist_ok=True)
        # A real URL (not a fragment) lets messengers fetch a distinct OG card.
        # Keep one copy of the book. No JS? The link still opens the right chapter.
        (dest / 'index.html').write_text(f'''<!doctype html>
<html lang="{lang}" dir="{direction}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="robots" content="noindex,follow">
<meta name="description" content="{description}">
<meta property="og:type" content="article">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:image" content="{image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{title}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{description}">
<meta name="twitter:image" content="{image}">
<script>location.replace('../' + (location.search || '?campaign=chapter') + '#ch{n}')</script>
<style>body{{margin:12vh auto;padding:1.3rem;text-align:center;font:1.3rem/1.55 Georgia,serif;background:#0d0906;color:#e9dcc3}}a{{color:#ecc878;text-underline-offset:.25em}}</style>
</head>
<body><p>{book}</p><p>{label}</p><a href="../#ch{n}">{heading} →</a></body>
</html>
''', encoding='utf-8')

if __name__ == '__main__':
    for language in LANGS:
        generate(language)
