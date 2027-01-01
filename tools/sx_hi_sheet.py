"""把几张截图拼成一张总览（每张缩到 w 宽，3 列）：python3 tools/sx_hi_sheet.py 输出.jpg 图1 图2 …"""
import sys
from PIL import Image

out, files = sys.argv[1], sys.argv[2:]
w, cols = 640, 3
ims = []
for f in files:
    im = Image.open(f).convert("RGB")
    im = im.crop((0, 0, im.width, min(im.height, int(im.width * 0.68))))
    ims.append(im.resize((w, int(im.height * w / im.width))))
rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]
H = sum(max(i.height for i in r) + 6 for r in rows)
sheet = Image.new("RGB", (w * cols + 12, H), "white")
y = 0
for r in rows:
    for c, im in enumerate(r):
        sheet.paste(im, (c * (w + 6), y))
    y += max(i.height for i in r) + 6
sheet.save(out, quality=78)
print(out, sheet.size)
