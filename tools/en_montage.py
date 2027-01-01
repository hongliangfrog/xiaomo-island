from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""对话场景拼图：每个气泡标上序号，人工核对说话人和顺序 -> _shots/en2/{vol}{n}.jpg"""
import glob, json, os, sys
import pymupdf
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '_shots', 'en2')
os.makedirs(OUT, exist_ok=True)
FONT = ImageFont.truetype(glob.glob(os.path.join(HERE, 'vendor', '*.ttf'))[0], 22)
KINDS = sys.argv[2].split(',') if len(sys.argv) > 2 else ['talk', 'story', 'recycle']
for vol in sys.argv[1].split(','):
    doc = pymupdf.open(glob.glob(f'{_PROJECT_ROOT}/textbooks/people/三年级/英语/PEP（三年级起点）/*{vol}册.pdf')[0])
    U = json.load(open(os.path.join(HERE, f'en_scenes-{vol}.json'), encoding='utf-8'))
    tiles = []
    for u in U:
        for s in u['secs']:
            if s['kind'] not in KINDS or (os.environ.get('SKIP') and f"{vol}{s['id']}" in os.environ['SKIP'].split(',')):
                continue
            for j, sh in enumerate(s['shots']):
                pg = doc[sh['p'] + 4]
                W, H = pg.rect.width, pg.rect.height
                pix = pg.get_pixmap(clip=pymupdf.Rect(0, sh['top'] * H, W, sh['bottom'] * H), dpi=110)
                im = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
                sc = 600 / im.width
                im = im.resize((600, int(im.height * sc)))
                d = ImageDraw.Draw(im)
                for i, it in enumerate(sh['items']):
                    x = it['bb'][0] * 600 - 14
                    y = (it['bb'][1] - sh['top']) / (sh['bottom'] - sh['top']) * im.height - 12
                    d.ellipse([x, y, x + 26, y + 26], fill=(230, 30, 60))
                    d.text((x + 13, y + 13), str(i), fill='white', font=FONT, anchor='mm')
                d.rectangle([0, 0, 200, 26], fill='white')
                d.text((4, 2), f"{s['id']} {s['kind']} p{sh['p']}" + (f".{j}" if j else ''), fill='black', font=FONT)
                tiles.append(im)
    # 两列排，每张图最多 1300 高
    pages, cur, colh = [], [], [0, 0]
    for t in tiles:
        c = 0 if colh[0] <= colh[1] else 1
        if colh[c] + t.height > 1300 and cur:
            pages.append(cur); cur, colh = [], [0, 0]; c = 0
        cur.append((c, colh[c], t)); colh[c] += t.height + 6
    if cur:
        pages.append(cur)
    for n, pgs in enumerate(pages):
        H = max(y + t.height for _, y, t in pgs)
        img = Image.new('RGB', (1206, H), 'white')
        for c, y, t in pgs:
            img.paste(t, (c * 606, y))
        img.save(os.path.join(OUT, f'{vol}{n}.jpg'), quality=72)
    print(vol, len(tiles), '张场景 ->', len(pages), '张拼图')
