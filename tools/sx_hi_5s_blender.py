"""五年级上册 · 数学：Blender 建模 → GLB（方程天平 3D 实验室用）：Stand（底座和立柱）、Beam（横梁，绕中心转）、Pan（秤盘，左右各用一个副本）。
用法：flock /tmp/ai_learn_heavy.lock env MEM=1200 CPU=200 tools/safe.sh blender -b -t 2 --python tools/sx_hi_5s_blender.py
输出：web/math/media/3d/5上-balance.glb 和 5上-balance.js（K3.reg('5上-balance', …)）"""
import base64
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bkit import M, ball, box, capsule, cone, cyl, export_glb, join, reset, torus  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "web/math", "media", "3d")
reset()
wood, brass, steel, red = M("#9A6A3A", 0.55, name="wood"), M("#D9A441", 0.3, 0.8, name="brass"), M("#B8BEC6", 0.3, 0.7, name="steel"), M("#C0392B", 0.5, name="red")
# 底座 + 立柱 + 顶上的指针刻度板（立柱顶在 z = 3.0）
stand = join([box((0, 0, 0.12), (3.2, 1.2, 0.24), wood, bevel=0.05), cyl((0, 0, 0.32), 0.42, 0.18, brass, v=40, bevel=0.03), cyl((0, 0, 1.65), 0.09, 2.6, brass, v=24),
              cyl((0, 0, 3.0), 0.16, 0.22, brass, v=24, rot=(math.pi / 2, 0, 0)), box((0, 0.12, 2.45), (0.7, 0.03, 0.5), steel, bevel=0.02), box((0, 0.14, 2.62), (0.03, 0.02, 0.16), red)], "Stand")
# 横梁：中心在原点（three.js 里放到立柱顶上再转）；两端各有一个挂钩
beam = join([box((0, 0, 0), (4.2, 0.12, 0.14), brass, bevel=0.03), cone((0, 0, -0.32), 0.05, 0.5, red, rot=(math.pi, 0, 0)),
             torus((-2.05, 0, -0.08), 0.06, 0.02, steel, rot=(math.pi / 2, 0, 0)), torus((2.05, 0, -0.08), 0.06, 0.02, steel, rot=(math.pi / 2, 0, 0))], "Beam")
# 秤盘：原点在挂钩处，三根细链向下到盘子（盘面在 z = -1.4）
links = []
for k in range(3):
    a = k * 2 * math.pi / 3
    links.append(capsule((0, 0, 0), (math.cos(a) * 0.62, math.sin(a) * 0.62, -1.32), 0.012, steel, v=6))
pan = join([cyl((0, 0, -1.38), 0.72, 0.06, brass, v=48, r2=0.66, bevel=0.02), torus((0, 0, -1.34), 0.7, 0.025, brass, maj=48, mn=8), ball((0, 0, -0.04), 0.05, steel)] + links, "Pan")
stand.location, beam.location, pan.location = (0, 0, 0), (0, 4, 3.0), (3, 4, 0)
size = export_glb(os.path.join(OUT, "5上-balance.glb"), [stand, beam, pan])
b64 = base64.b64encode(open(os.path.join(OUT, "5上-balance.glb"), "rb").read()).decode()
open(os.path.join(OUT, "5上-balance.js"), "w", encoding="utf-8").write(f"K3.reg('5上-balance','{b64}');\n")
print("GLB 大小", size, "字节")
