#!/usr/bin/env python3
"""三年级下册（PEP）英语 3D 小屋用的玩具图：网页版的玩具是 three.js 现场搭的（web/shared/toys.js），
在无头浏览器里一件一件搭出来、对准、渲染成透明底的图，给 App 的 3D 小屋（ToyRoom 的圆台）用。
输出 android/app/src/main/assets/books/3x/img/toys/<名字>.webp。
用法：tools/safe.sh tools/.venv/bin/python tools/android_toys_web.py
"""
import base64
import io
import os

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "android/app/src/main/assets/books/3x/img/toys")
PAGE = os.path.join(ROOT, "scratch/tmp/toys_render.html")
# 名字 → 网页里怎么搭（和 web/english/js/toys3d.js 的 TOY3D['下3']、['下5'] 一样）
MAKE = {
    "tall": "TOYS.giraffe()", "short": "TOYS.bear(0.62)", "fat": "(() => { const g = TOYS.pig(); g.scale.set(1.4, 1.1, 1.3); return g; })()",
    "thin": "TOYS.monkey(0.55)", "big": "TOYS.elephant()", "small": "TOYS.bird()", "long": "TOYS.snake()",
    "pear": "TOYS.pear()", "apple": "TOYS.apple()", "orange": "TOYS.orange()", "banana": "TOYS.banana()",
    "strawberry": "TOYS.strawberry()", "grape": "TOYS.grape()", "watermelon": "TOYS.watermelon()",
}
HTML = """<!doctype html><meta charset="utf-8"><body style="margin:0;background:transparent">
<div id="st" style="width:480px;height:480px"></div>
<script src="../../web/shared/three/three.min.js"></script><script src="../../web/shared/three/GLTFLoader.js"></script>
<script src="../../web/shared/three/OrbitControls.js"></script><script src="../../web/shared/three/RoomEnvironment.js"></script>
<script src="../../web/shared/kit3d.js"></script><script src="../../web/shared/toykit.js"></script><script src="../../web/shared/toys.js"></script>
<script>
window.go = async (make) => {
  const st = new Stage(document.getElementById('st'), { cam: [0, 1.2, 4], target: [0, 0.5, 0], controls: false, snapshot: true, shadows: false, fov: 30 });
  const out = {};
  for (const [n, code] of Object.entries(make)) {
    let o; try { o = await eval(code); } catch (e) { out[n] = 'ERR ' + e.message; continue; }
    st.add(o);
    const box = new THREE.Box3().setFromObject(o), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
    const r = Math.max(s.x, s.y, s.z) * 0.62 + 0.05;
    st.camera.position.set(c.x + r * 0.35, c.y + r * 0.55, c.z + r * 3.2); st.camera.lookAt(c);
    st.renderer.render(st.scene, st.camera);
    out[n] = st.renderer.domElement.toDataURL('image/png');
    st.scene.remove(o);
  }
  return out;
};
</script>"""


def main():
    os.makedirs(OUT, exist_ok=True)
    with open(PAGE, "w", encoding="utf-8") as f:
        f.write(HTML)
    with sync_playwright() as p:
        br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio"])
        pg = br.new_page(viewport={"width": 480, "height": 480}, device_scale_factor=1.25)
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto("file://" + PAGE)
        pg.wait_for_timeout(1200)
        d = pg.evaluate("m => window.go(m)", MAKE)
        br.close()
    ok = []
    for n, url in d.items():
        if url.startswith("ERR"):
            print(n, url)
            continue
        im = Image.open(io.BytesIO(base64.b64decode(url.split(",", 1)[1]))).convert("RGBA")
        bb = im.getbbox()
        if bb:
            im = im.crop((max(0, bb[0] - 8), max(0, bb[1] - 8), min(im.width, bb[2] + 8), min(im.height, bb[3] + 8)))
        im.save(os.path.join(OUT, n + ".webp"), "WEBP", quality=88, method=5)
        ok.append(n)
    os.remove(PAGE)
    print(f"渲染了 {len(ok)} 件：", " ".join(ok))
    if errs:
        print("页面错误：", errs[:3])


if __name__ == "__main__":
    main()
