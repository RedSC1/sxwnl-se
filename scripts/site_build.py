"""Build the static website. Only the generated files contain deployment URLs."""
import os
import re
import shutil
from html import escape
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

from package import ROOT, distribution_files

# Vercel Web Analytics for static HTML. Never include query strings or fragments.
ANALYTICS = """<script>
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
window.va('beforeSend', function (event) {
  event.url = event.url.split(/[?#]/)[0];
  return event;
});
</script>
<script defer src="/_vercel/insights/script.js"></script>"""

HOME = '寿星天文历 SE（寿星万年历）｜在线农历、节气与日月食计算'
INTRO = '寿星天文历 SE 基于许剑伟原作修订，可查询农历、节假日与调休、二十四节气和月相时刻，推演日月食，按观测地计算日月升降与天文星历。'
PAGES = {
    'index.htm': (HOME, INTRO),
    'indexmp.htm': (HOME + ' · 移动版', INTRO),
    'readme.htm': ('寿星天文历 SE 使用说明｜快速入门与历算手册',
                   '从选择时区和观测站开始，了解如何查农历、看节气、推演日月食，阅读星历表和日月升降数据。附九章历算手册。'),
}
CHAPTERS = [
    ('计算方法与精度检验', '了解寿星天文历的计算方法、星历模型和精度检验，查阅原作者声明、版本沿革及 SE 修订记录。'),
    ('公历与儒略日', '介绍公历闰年规则、天文纪年和儒略日的含义，说明如何在历法日期与儒略日之间换算。'),
    ('回历计算', '了解算术回历的月长、三十年置闰规则和积日换算，以及它与观测新月定月的差异。'),
    ('天文坐标', '区分地心和站心位置，了解黄道、赤道与地平坐标，读懂星历中的天体位置。'),
    ('近现代农历的规则及其天文学性质', '从合朔和中气出发，说明农历初一、冬至所在月和闰月如何确定，以及气朔跨午夜对历日的影响。'),
    ('离散序列的直线拟合算法', '以古代朔日表为例，介绍如何从离散的历日记录中拟合直线，推求平朔参数。'),
    ('ΔT 的计算与气朔归日', '解释地球时 TT、世界时 UT1、协调世界时 UTC 和 ΔT 的关系，说明闰秒、午夜换日与远期气朔推算。'),
    ('月食原理与计算', '从月球穿过地影的过程理解月食，了解本影、半影、食分和月食各阶段的时刻计算。'),
    ('日食原理与计算', '介绍月影轴、本影、伪本影与半影，解释日全食、日环食和日偏食的形成及食带计算。'),
]
for i, (title, summary) in enumerate(CHAPTERS, 1):
    PAGES[f'sm{i}.htm'] = (f'{title}｜寿星天文历 SE 历算手册第{"一二三四五六七八九"[i-1]}章', summary)


def site_origin(env):
    url = env.get('SITE_URL', '').rstrip('/')
    if not url and env.get('VERCEL_PROJECT_PRODUCTION_URL'):
        url = 'https://' + env['VERCEL_PROJECT_PRODUCTION_URL']
    if not url and env.get('VERCEL_ENV') != 'production':
        return 'http://localhost:8000'
    parts = urlsplit(url)
    if (not parts.hostname or parts.scheme != 'https' or parts.username is not None
            or not re.fullmatch(r'https://[a-zA-Z0-9.-]+', url)):
        raise ValueError('Set SITE_URL to the HTTPS origin, or enable VERCEL_PROJECT_PRODUCTION_URL')
    return url


def page(data, name, origin, production):
    title, summary = PAGES[name]
    canonical = origin + '/' + ('' if name in ('index.htm', 'indexmp.htm') else name)
    tags = [
        f'<title>{escape(title)}</title>',
        f'<meta name="description" content="{escape(summary)}">',
        f'<link rel="canonical" href="{canonical}">',
        '<link rel="icon" type="image/x-icon" href="/favicon.ico" sizes="64x64">',
        '<link rel="icon" type="image/svg+xml" href="/favicon.svg" sizes="any">',
    ]
    if name == 'index.htm':
        tags.append(f'<link rel="alternate" media="only screen and (max-width: 900px)" href="{origin}/indexmp.htm">')
    if production:
        tags.append(ANALYTICS)
    else:
        tags.append('<meta name="robots" content="noindex">')
    og = {'type': 'website', 'locale': 'zh_CN', 'site_name': '寿星天文历 SE',
          'title': title, 'description': summary, 'url': canonical,
          'image': origin + '/calendar.png', 'image:alt': '寿星天文历 SE 月历与节气月相时刻'}
    tags.extend(f'<meta property="og:{k}" content="{escape(v)}">' for k, v in og.items())
    tags.append('<meta name="twitter:card" content="summary_large_image">')
    html = re.sub(r'<meta\s[^>]*name=keywords>', '', data.decode(), flags=re.I)
    # Keep the character encoding before the generated metadata.
    html = re.sub(r'<title>.*?</title>', '', html, flags=re.I)
    end = re.search(r'<meta [^>]*charset=[^>]*>', html, re.I).end()
    return (html[:end] + '\n' + '\n'.join(tags) + html[end:]).encode()


def build(env, out):
    origin = site_origin(env)
    production = env.get('VERCEL_ENV') == 'production'
    files = distribution_files()
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    sitemap = ET.Element('urlset', xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
    for name, data in files.items():
        if name in ('START.txt', 'VERSION'):
            continue
        if name.endswith('.htm'):
            data = page(data, name, origin, production)
            if name != 'indexmp.htm':
                path = '' if name == 'index.htm' else name
                ET.SubElement(ET.SubElement(sitemap, 'url'), 'loc').text = origin + '/' + path
            if name == 'index.htm':
                name = 'index.html'
        if name.endswith(('.htm', '.js', '.md')):
            data = data.replace(b'"index.htm"', b'"/"').replace(b"'index.htm'", b"'/'").replace(b'(../index.htm)', b'(/)')
        target = out / name
        target.parent.mkdir(exist_ok=True)
        target.write_bytes(data)
    shutil.copyfile(ROOT / 'docs/calendar.png', out / 'calendar.png')
    for icon in ('favicon.svg', 'favicon.ico'):
        shutil.copyfile(ROOT / icon, out / icon)
    ET.ElementTree(sitemap).write(out / 'sitemap.xml', encoding='utf-8', xml_declaration=True)
    robots = 'User-agent: *\nAllow: /\n'
    if production:
        robots += f'Sitemap: {origin}/sitemap.xml\n'
    (out / 'robots.txt').write_text(robots, encoding='utf-8')
    print(f'{out} — {origin} — {"production" if production else "noindex"}')


if __name__ == '__main__':
    build(os.environ, ROOT / 'dist' / 'site')
