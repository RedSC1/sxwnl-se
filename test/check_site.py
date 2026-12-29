"""Offline checks for the HTML emitted by scripts/site_build.py."""
from pathlib import Path
import sys
import tempfile
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import site_build as site


def check():
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp) / 'site'
        script = '/_vercel/insights/script.js'
        site.build({}, out)
        for path in out.glob('*.htm*'):
            assert script not in path.read_text(encoding='utf-8')
        assert all(script.encode() not in data for data in site.distribution_files().values())
        env = dict(VERCEL_ENV='preview', VERCEL_PROJECT_PRODUCTION_URL='example.org',
                   VERCEL_URL='preview.example.org')
        site.build(env, out)
        pages = list(out.glob('*.htm*'))
        assert len(pages) == 12
        for path in pages:
            html = path.read_text(encoding='utf-8')
            assert script not in html and 'window.vaq' not in html
            assert 'content="noindex"' in html and 'preview.example.org' not in html
            assert 'href="https://example.org/' in html
        env.update(VERCEL_ENV='production', SITE_URL='https://calendar.example.org/')
        site.build(env, out)
        base = 'https://calendar.example.org/'
        assert (out / 'robots.txt').read_text().endswith('Sitemap: ' + base + 'sitemap.xml\n')
        urls = [e.text for e in ET.parse(out / 'sitemap.xml').iterfind('.//{*}loc')]
        assert len(urls) == len(set(urls)) == 11 and base + 'indexmp.htm' not in urls
        titles = set()
        for path in pages:
            html = path.read_text(encoding='utf-8')
            canonical = base if path.name.startswith('index') else base + path.name
            assert canonical in urls and f'rel="canonical" href="{canonical}"' in html
            for icon in ('favicon.svg', 'favicon.ico'):
                assert f'href="/{icon}"' in html and (out / icon).is_file()
            assert 'favicon.png' not in html
            assert html.count(script) == 1 and html.index('window.vaq') < html.index(script)
            assert 'noindex' not in html and 'localhost' not in html
            assert html.count('<title>') == html.count('name="description"') == 1
            titles.add(html.split('<title>')[1].split('</title>')[0])
            assert f'property="og:image" content="{base}calendar.png"' in html[:3000]
        assert len(titles) == len(pages)
        assert 'rel="alternate"' in (out / 'index.html').read_text(encoding='utf-8')
        assert (out / 'calendar.png').is_file() and (out / 'NOTICE.md').is_file()
        assert not (out / 'index.htm').exists()


if __name__ == '__main__':
    check()
    print('SEO checks passed')
