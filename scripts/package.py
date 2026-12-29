"""Build the offline SE distribution with Python 3.9+ and no network access."""
import hashlib
import re
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'src'


def distribution_files():
    version = (ROOT / 'VERSION').read_text(encoding='utf-8').strip()
    if not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', version):
        raise ValueError('Invalid VERSION')
    files = {
        'VERSION': (ROOT / 'VERSION').read_bytes(),
        'NOTICE.md': (ROOT / 'NOTICE.md').read_bytes(),
        'START.txt': (
            f'寿星天文历 SE {version}\n\n'
            '完整解压后，用浏览器打开 index.htm（桌面版）或 indexmp.htm（移动版）。\n'
            '使用说明和九章手册见 readme.htm。请保留同目录的脚本、样式和 img 文件夹。\n'
            '版权与来源见 NOTICE.md，精度说明见 docs/accuracy.md。\n'
        ).encode('utf-8-sig'),
    }
    pages = ['index.htm', 'indexmp.htm', 'readme.htm', 'manual.js', 'manual.css']
    pages += [f'sm{i}.htm' for i in range(1, 10)]
    scripts = 'tools eph0 ephB eph JW lunar vml help page_gj ui panels'.split()
    for file in pages + [s + '.js' for s in scripts]:
        files[file] = (SRC / file).read_bytes()
    for image in (SRC / 'img').iterdir():
        if image.suffix.lower() == '.gif':
            files['img/' + image.name] = image.read_bytes()

    # In the archive the entry points sit next to docs/, one level higher.
    files['sm1.htm'] = files['sm1.htm'].replace(b'../docs/accuracy.md', b'docs/accuracy.md')
    files['docs/accuracy.md'] = (ROOT / 'docs/accuracy.md').read_bytes().replace(
        b'../src/index.htm', b'../index.htm')
    for file, data in files.items():
        if not file.endswith('.htm'):
            continue
        for url in re.findall(r"""(?:src|href)\s*=\s*["']?([^"'\s>]+)""", data.decode(), re.I):
            path = re.split('[?#]', url)[0]
            if path and ':' not in path and path not in files:
                raise ValueError(f'{file}: missing {path}')

    return files


def build():
    files = distribution_files()
    name = 'sxwnl-se-' + files['VERSION'].decode().strip()
    out = ROOT / 'dist'
    out.mkdir(exist_ok=True)
    archive = out / (name + '.zip')
    with ZipFile(archive, 'w') as z:
        for file in sorted(files):
            entry = ZipInfo(name + '/' + file)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            z.writestr(entry, files[file], compress_type=ZIP_DEFLATED, compresslevel=9)
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    line = f'{digest}  {archive.name}\n'
    archive.with_suffix('.zip.sha256').write_bytes(line.encode('ascii'))
    print(line, end='')


if __name__ == '__main__':
    build()
