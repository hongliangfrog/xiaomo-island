#!/usr/bin/env python3
"""四到六年级语文岛地图：调 Blender 渲染（tools/yw_hi_map_blender.py），再转成 web/chinese/media/img/map-{BOOK}.webp（宽 1920）和 data/spots-{BOOK}.js。
用法：BOOK=4上 SAMPLES=64 python3 tools/yw_hi_map.py   （BOOK=all 依次做 6 本；重任务，自己加 flock）"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "chinese"))
import books_hi  # noqa: E402
from PIL import Image  # noqa: E402

APP = os.path.join(HERE, "..", "web/chinese")


def one(book, samples):
    out = f"/tmp/ywmap/{book}"
    os.makedirs(out, exist_ok=True)
    r = subprocess.run(["blender", "-b", "-t", "2", "-P", os.path.join(HERE, "yw_hi_map_blender.py"), "--", out, str(samples), book], capture_output=True, text=True)
    if r.returncode or not os.path.exists(os.path.join(out, "map.png")):
        print(r.stdout[-2000:], r.stderr[-2000:])
        raise SystemExit(f"{book} 渲染失败")
    Image.open(os.path.join(out, "map.png")).convert("RGB").save(os.path.join(APP, "media", "img", f"map-{book}.webp"), "WEBP", quality=84, method=5)
    n_units = len(books_hi.load(book)["units"])
    spots = [s for s in json.load(open(os.path.join(out, "map_spots.json"))) if s["n"] <= n_units]
    with open(os.path.join(APP, "data", f"spots-{book}.js"), "w", encoding="utf-8") as f:
        f.write("window.MAP_SPOTS=" + json.dumps(spots, separators=(",", ":")) + ";\n")
    print(book, "地图", os.path.getsize(os.path.join(APP, "media", "img", f"map-{book}.webp")) // 1024, "KB，岛", len(spots))


if __name__ == "__main__":
    b, smp = os.environ.get("BOOK", "4上"), int(os.environ.get("SAMPLES", "64"))
    for book in (books_hi.BOOKS if b == "all" else [b]):
        one(book, smp)
