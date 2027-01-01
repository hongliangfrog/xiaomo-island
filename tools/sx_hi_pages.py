"""把课本复刻的几页拼成一张图，方便看例题原图：python3 tools/sx_hi_pages.py 书号 输出.jpg 书页1 书页2 …"""
import os
import sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sx_hi_books import BOOKS, G, ROOT  # noqa: E402

book, out, pages = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3:]]
R = os.path.join(ROOT, f"web/books/{G[book[0]]}年级{book[1]}册/数学/img/")
off = BOOKS[book]["of"]
ims = [Image.open(R + f"p{p + off:03d}.webp").convert("RGB") for p in pages]
w = 620
ims = [im.resize((w, int(im.height * w / im.width))) for im in ims]
sheet = Image.new("RGB", (w * len(ims), max(i.height for i in ims)), "white")
for i, im in enumerate(ims):
    sheet.paste(im, (i * w, 0))
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
sheet.save(out, quality=85)
print(out, sheet.size)
