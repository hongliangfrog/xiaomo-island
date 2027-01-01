#!/usr/bin/env python3
"""四到六年级语文：生成页面 web/chinese/{G}年级{V}册.html（模板照三年级新版上册，脚本顺序见 READY-语文.flag）；本书的专题文件 js/special-{BOOK}.js 没有就建一个空的。
用法：BOOK=4上 python3 tools/yw_hi_page.py"""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(HERE, "..", "web/chinese")
BOOK = os.environ.get("BOOK", "4上")
G = {"4": "四", "5": "五", "6": "六"}[BOOK[0]]
V = BOOK[1]
CODE = BOOK[0] + ("s" if V == "上" else "x")

HTML = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>语文岛 · {G}年级{V}册</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>💧</text></svg>">
<link rel="stylesheet" href="../shared/base.css">
<link rel="stylesheet" href="css/special.css">
<link rel="stylesheet" href="../shared/quest.css">
<script>window.GRADE = '{G}'; window.VOL = '{V}'; window.BOOK = '{BOOK}'; window.STORE_KEY = 'yw{CODE}-v1'; window.MAP_IMG = 'media/img/map-{BOOK}.webp';</script>
<link rel="stylesheet" href="../shared/agent/xiaomo.css">
</head>
<body>
<header id="topbar">
  <a id="logo" class="logo" href="#/" title="回到语文岛"></a>
  <a class="tb-chip" href="../index.html" title="回到学习岛首页">🏠<span class="lbl">首页</span></a>
  <nav id="crumb" class="crumb"></nav>
  <span class="tb-chip star" id="star-count" title="星星"><span class="ico">★</span><span class="n">0</span></span>
  <a class="tb-chip" href="#/review" title="今日复习">🔁<span class="lbl">复习</span><span class="badge hide" id="due-badge">0</span></a>
  <a class="tb-chip" href="#/bank" title="字宝库">💎<span class="lbl">字宝库</span></a>
  <a class="tb-chip" href="#/box" title="词句宝盒">⭐<span class="lbl">宝盒</span></a>
  <a class="tb-chip" href="#/parent" title="家长看板">👪<span class="lbl">家长</span></a>
</header>
<main></main>
<script src="data/content-{BOOK}.js"></script>
<script src="data/extras-{BOOK}.js"></script>
<script src="data/audio-{BOOK}.js"></script>
<script src="data/spots-{BOOK}.js"></script>
<script src="../shared/vendor/hanzi-writer.min.js"></script>
<script src="../shared/core.js"></script>
<script src="../shared/three/three.min.js"></script>
<script src="../shared/three/OrbitControls.js"></script>
<script src="../shared/three/GLTFLoader.js"></script>
<script src="../shared/three/RoomEnvironment.js"></script>
<script src="../shared/kit3d.js"></script>
<script src="../shared/quest-items.js"></script>
<script src="../shared/quest.js"></script>
<script src="../shared/quest-ui.js"></script>
<script src="../shared/quest-hooks.js"></script>
<script src="js/special.js"></script>
<script src="js/app.js"></script>
<script src="js/hi-yw.js"></script>
<script src="js/hi-yw-x.js"></script>
<script src="js/special-{BOOK}.js"></script>
<script src="js/extras.js"></script>
<script src="js/quest-yw.js"></script>
<script src="../shared/agent/token.js"></script>
<script src="../shared/agent/lines.js"></script>
<script src="../shared/agent/brain.js"></script>
<script src="../shared/agent/insight.js"></script>
<script src="../shared/agent/voice.js"></script>
<script src="../shared/agent/think.js"></script>
<script src="../shared/agent/xiaomo.js"></script>
</body>
</html>
"""


def main():
    with open(os.path.join(APP, f"{G}年级{V}册.html"), "w", encoding="utf-8") as f:
        f.write(HTML)
    sp = os.path.join(APP, "js", f"special-{BOOK}.js")
    if not os.path.exists(sp):
        with open(sp, "w", encoding="utf-8") as f:
            f.write(f"'use strict';\n/* ============ 语文{G}年级{V}册：专题互动（window.YWS）和综合性学习（window.XSPECIAL） ============ */\nwindow.YWS = window.YWS || {{}};\nhiRegister();\n")
    for name, body in ((f"audio-{BOOK}.js", "window.AUD=window.AUD||{};\n"), (f"spots-{BOOK}.js", "window.MAP_SPOTS=window.MAP_SPOTS||[];\n")):
        p = os.path.join(APP, "data", name)
        if not os.path.exists(p):
            with open(p, "w", encoding="utf-8") as f:
                f.write(body)
    print("页面", f"{G}年级{V}册.html")


if __name__ == "__main__":
    main()
