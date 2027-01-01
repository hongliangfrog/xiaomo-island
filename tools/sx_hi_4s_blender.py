"""四年级上册 · 数学：Blender 建模 → GLB（烙饼实验室用）：平底锅 Pan、盘子 Plate、饼身 CakeBody、饼面 CakeDisc。
用法：flock /tmp/ai_learn_heavy.lock env MEM=1200 CPU=200 tools/safe.sh blender -b -t 2 --python tools/sx_hi_4s_blender.py
输出：web/math/media/3d/4上-pan.glb 和 4上-pan.js（把 GLB 做成 base64，file:// 也能直接加载：K3.reg('4上-pan', …)）"""
import base64
import math
import os
import sys
import bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bkit import M, box, cyl, export_glb, join, reset, torus  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "web/math", "media", "3d")
os.makedirs(OUT, exist_ok=True)
reset()

# 平底锅：锅身（略收口）、内壁、锅沿、木柄、柄座、挂孔
steel, inner, wood, rim = M("#4a4a50", 0.4, 0.6, name="pan_steel"), M("#2e2e33", 0.5, 0.3, name="pan_inner"), M("#9a6a35", 0.7, 0.0, name="pan_wood"), M("#6a6a72", 0.3, 0.8, name="pan_rim")
parts = [
    cyl((0, 0, 0.15), 2.1, 0.3, steel, v=64, r2=1.9, bevel=0.02),
    cyl((0, 0, 0.29), 1.86, 0.05, inner, v=64),
    torus((0, 0, 0.3), 2.0, 0.08, rim, maj=64, mn=12),
    box((2.55, 0, 0.3), (0.5, 0.34, 0.1), rim, bevel=0.02),
    cyl((3.75, 0, 0.3), 0.15, 2.2, wood, v=24, rot=(0, math.pi / 2, 0), bevel=0.03),
    cyl((4.85, 0, 0.3), 0.19, 0.12, rim, v=24, rot=(0, math.pi / 2, 0)),
]
pan = join(parts, "Pan")

# 盘子：浅碟 + 盘沿
ceramic, edge = M("#F7F2E8", 0.35, 0.0, name="plate"), M("#E2D8C4", 0.4, 0.0, name="plate_edge")
plate = join([cyl((0, 0, 0.06), 2.6, 0.12, ceramic, v=72, r2=2.4, bevel=0.015), torus((0, 0, 0.12), 2.5, 0.06, edge, maj=72, mn=12)], "Plate")

# 饼：饼身（圆角圆柱）和饼面（薄圆片，在 three.js 里按"烙过没烙过"换颜色）
body = join([cyl((0, 0, 0.0), 0.62, 0.16, M("#E8C77A", 0.8, 0.0, name="cake_body"), v=48, bevel=0.05)], "CakeBody")
disc = join([cyl((0, 0, 0.0), 0.6, 0.03, M("#F6E3A8", 0.85, 0.0, name="cake_face"), v=48)], "CakeDisc")
# 摆在不同位置，导出后 three.js 里自己取出来再放到 (0,0,0)
pan.location, plate.location, body.location, disc.location = (-4, 0, 0), (4, -4, 0), (-4, 5, 0), (0, 5, 0)
size = export_glb(os.path.join(OUT, "4上-pan.glb"), [pan, plate, body, disc])
b64 = base64.b64encode(open(os.path.join(OUT, "4上-pan.glb"), "rb").read()).decode()
open(os.path.join(OUT, "4上-pan.js"), "w", encoding="utf-8").write(f"K3.reg('4上-pan','{b64}');\n")
print("GLB 大小", size, "字节；base64 JS", len(b64), "字符")
