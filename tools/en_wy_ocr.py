from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""外研社（刘兆义）三年级上册：页面图 OCR（RapidOCR，CPU 两个线程，慢慢跑）。
结果：textbooks/new/英语三年级上册（外研社刘兆义）/ocr/NNN.json = [[x0, y0, x1, y1, 置信度, 文字], ...]（像素坐标，图宽 1050 左右）
跑过的页会跳过，可以随时停、随时接着跑。"""
import glob
import json
import os
import sys
import time

from rapidocr_onnxruntime import RapidOCR

D = f"{_PROJECT_ROOT}/textbooks/new/英语三年级上册（外研社刘兆义）"
OUT = os.path.join(D, "ocr")
os.makedirs(OUT, exist_ok=True)
eng = RapidOCR(intra_op_num_threads=2, inter_op_num_threads=1)
pages = sorted(glob.glob(os.path.join(D, "pages", "*.jpg")))
only = set(sys.argv[1:])
for p in pages:
    n = os.path.basename(p)[:3]
    if only and n not in only:
        continue
    o = os.path.join(OUT, n + ".json")
    if os.path.exists(o):
        continue
    t = time.time()
    res, _ = eng(p)
    rows = []
    for box, txt, sc in (res or []):
        xs = [q[0] for q in box]; ys = [q[1] for q in box]
        if "外语教学与研究出版社" in txt:
            continue
        rows.append([int(min(xs)), int(min(ys)), int(max(xs)), int(max(ys)), round(float(sc), 3), txt])
    with open(o, "w", encoding="utf-8") as f:
        json.dump(rows, f, ensure_ascii=False)
    print(n, len(rows), round(time.time() - t, 1), "s", flush=True)
