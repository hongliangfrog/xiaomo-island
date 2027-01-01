#!/usr/bin/env python3
"""闯关人物（网页版 web/shared/models/avatar.js 里的 3D 模型）一件一件渲染成透明底的图，给 App 叠起来用。

网页版用 three.js 实时渲染人物；App 是原生的，所以在无头浏览器里用同一份模型、同样的灯光和镜头（网页"我的人物"大图的镜头），
每一件装备单独渲染一张（身体、发型、衣服、帽子……），App 按前后顺序叠起来，光环在 App 里画粒子。
输出 android/app/src/main/assets/img/avatar/<部件>.webp（810×900，透明底）。
用法：tools/safe.sh tools/.venv/bin/python tools/android_avatar.py
"""
import base64
import io
import os

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "android/app/src/main/assets/img/avatar")
PAGE = os.path.join(ROOT, "scratch/tmp/avatar_render.html")

HTML = """<!doctype html><meta charset="utf-8"><body style="margin:0;background:transparent">
<div id="st" style="width:540px;height:600px"></div>
<script src="../../web/shared/three/three.min.js"></script><script src="../../web/shared/three/GLTFLoader.js"></script>
<script src="../../web/shared/three/OrbitControls.js"></script><script src="../../web/shared/three/RoomEnvironment.js"></script>
<script src="../../web/shared/kit3d.js"></script><script src="../../web/shared/models/avatar.js"></script>
<script>
window.go = async () => {
  const st = new Stage(document.getElementById('st'), { cam: [CAMX, 1.6, CAMZ], target: [0, 1.05, 0], controls: false, snapshot: true, shadows: false });
  st.resize && st.resize();
  const names = await K3.names('avatar');
  const out = {};
  // 身体只写深度、不画颜色：别的部件被身体挡住的地方（脸后面的头发、身后的披风）就不会画出来，叠图时前后关系才对
  const occ = await K3.obj('avatar', 'body');
  occ.traverse(m => { if (m.isMesh) { m.material = new THREE.MeshBasicMaterial({ colorWrite: false }); m.renderOrder = -10; } });   // 先画它，深度先写进去
  for (const n of names) {
    const o = await K3.obj('avatar', n); st.add(o);
    if (n !== 'body') st.add(occ);
    st.renderer.render(st.scene, st.camera);
    out[n] = st.renderer.domElement.toDataURL('image/png');
    st.scene.remove(o); st.scene.remove(occ);
  }
  return out;
};
</script>"""


def main():
    os.makedirs(OUT, exist_ok=True)
    cx, cz = os.environ.get("CAM", "0.6,5.4").split(",")
    with open(PAGE, "w", encoding="utf-8") as f:
        f.write(HTML.replace("CAMX", cx).replace("CAMZ", cz))
    with sync_playwright() as p:
        br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio"])
        pg = br.new_page(viewport={"width": 540, "height": 600}, device_scale_factor=1.5)
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto("file://" + PAGE)
        pg.wait_for_timeout(1500)
        d = pg.evaluate("window.go()")
        br.close()
    for n, url in d.items():
        im = Image.open(io.BytesIO(base64.b64decode(url.split(",", 1)[1]))).convert("RGBA")
        im.save(os.path.join(OUT, n + ".webp"), "WEBP", quality=88, method=5)
    os.remove(PAGE)
    print(f"渲染了 {len(d)} 件：", " ".join(sorted(d)))
    if errs:
        print("页面错误：", errs[:3])


if __name__ == "__main__":
    main()
