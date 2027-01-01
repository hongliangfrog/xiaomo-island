"""六年级上册 · 数学：Blender 建模 → GLB（"3D 滚动的车轮"实验室用）：Wheel（自行车车轮：轮胎、轮圈、花鼓、辐条、气门嘴、一块红色反光片）。
原点在轮子中心，轮子半径 1（three.js 里按需要缩放），车轮平面是 Blender 的 XZ 面（导出后在 three.js 的 XY 面，正对镜头）。
用法：flock /tmp/ai_learn_heavy.lock env MEM=1200 CPU=200 tools/safe.sh blender -b -t 2 --python tools/sx_hi_6s_blender.py
输出：web/math/media/3d/6上-wheel.glb 和 6上-wheel.js（K3.reg('6上-wheel', …)）"""
import base64
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bkit import M, ball, box, capsule, cyl, export_glb, join, reset, torus  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "web/math", "media", "3d")
reset()
tire, rim, steel, hub_m, red = M("#2B2B2E", 0.85, name="tire"), M("#C9CED4", 0.25, 0.85, name="rim"), M("#B8BEC6", 0.3, 0.7, name="spoke"), M("#4A4F57", 0.4, 0.6, name="hub"), M("#E0402F", 0.35, 0.1, emit=0.15, name="reflector")
X90 = (math.pi / 2, 0, 0)          # 圆环、圆柱转到 XZ 面（轴沿 Y）
parts = [torus((0, 0, 0), 0.94, 0.07, tire, rot=X90, maj=64, mn=12),            # 轮胎
         torus((0, 0, 0), 0.86, 0.025, rim, rot=X90, maj=64, mn=8),             # 轮圈
         cyl((0, 0, 0), 0.07, 0.16, hub_m, v=24, rot=X90, bevel=0.01),          # 花鼓
         cyl((0, 0, 0), 0.12, 0.02, rim, v=24, rot=X90)]                        # 花鼓两边的盘
for k in range(24):                                                               # 24 根辐条（两侧交叉）
    a = k * 2 * math.pi / 24
    y = 0.05 if k % 2 else -0.05
    parts.append(capsule((math.cos(a) * 0.1, y, math.sin(a) * 0.1), (math.cos(a + 0.2) * 0.85, 0, math.sin(a + 0.2) * 0.85), 0.006, steel, v=6))
parts.append(cyl((0, 0, -0.82), 0.012, 0.1, steel, v=8))                         # 气门嘴
parts.append(box((0.62, 0.0, 0.0), (0.1, 0.02, 0.05), red, bevel=0.005))          # 反光片（滚动时看得出转了几圈）
wheel = join(parts, "Wheel")
size = export_glb(os.path.join(OUT, "6上-wheel.glb"), [wheel])
b64 = base64.b64encode(open(os.path.join(OUT, "6上-wheel.glb"), "rb").read()).decode()
open(os.path.join(OUT, "6上-wheel.js"), "w", encoding="utf-8").write(f"K3.reg('6上-wheel','{b64}');\n")
print("GLB 大小", size, "字节")
