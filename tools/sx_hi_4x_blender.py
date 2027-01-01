"""四年级下册 · 数学：Blender 建模 → GLB（鸡兔同笼 3D 实验室用）：Chicken、Rabbit（不带腿，腿在 three.js 里做，好抬起来）、Cage（笼子底座）。
用法：flock /tmp/ai_learn_heavy.lock env MEM=1200 CPU=200 tools/safe.sh blender -b -t 2 --python tools/sx_hi_4x_blender.py
输出：web/math/media/3d/4下-animals.glb 和 4下-animals.js（K3.reg('4下-animals', …)）"""
import base64
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bkit import M, ball, box, cone, cyl, export_glb, join, reset  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "web/math", "media", "3d")
os.makedirs(OUT, exist_ok=True)
reset()

# 鸡：白身子、红鸡冠、橙嘴、翅膀、尾羽；身体中心在原点附近，脚的位置留给 three.js（y 方向朝上导出）
W, R, O, K = M("#FBF7EE", 0.6, name="feather"), M("#E0483C", 0.45, name="comb"), M("#F39A2B", 0.4, name="beak"), M("#2B2233", 0.3, name="eye")
ck = [
    ball((0, 0, 0.55), 0.42, W, s=(1.15, 0.9, 0.95)),
    ball((0.38, 0, 0.95), 0.24, W),
    ball((0.42, 0, 1.2), 0.07, R), ball((0.34, 0, 1.22), 0.08, R), ball((0.27, 0, 1.18), 0.06, R),
    cone((0.66, 0, 0.95), 0.07, 0.18, O, rot=(0, math.pi / 2, 0)),
    ball((0.6, 0, 0.8), 0.05, R, s=(1, 1, 1.6)),
    ball((0.5, 0.15, 1.0), 0.035, K), ball((0.5, -0.15, 1.0), 0.035, K),
    ball((-0.05, 0.36, 0.58), 0.22, W, s=(1.3, 0.35, 0.8)), ball((-0.05, -0.36, 0.58), 0.22, W, s=(1.3, 0.35, 0.8)),
    ball((-0.48, 0, 0.82), 0.16, W, s=(0.7, 0.6, 1.4)),
]
chicken = join(ck, "Chicken")

# 兔：灰褐身子、长耳朵（内侧粉色）、白尾巴、粉鼻子
B, P, Wt = M("#C9A98A", 0.65, name="fur"), M("#F4A7B9", 0.5, name="pink"), M("#FFFFFF", 0.7, name="tail")
rb = [
    ball((0, 0, 0.5), 0.45, B, s=(1.25, 0.95, 0.9)),
    ball((0.5, 0, 0.82), 0.3, B),
    ball((0.47, 0.12, 1.3), 0.09, B, s=(0.7, 0.5, 2.6)), ball((0.47, -0.12, 1.3), 0.09, B, s=(0.7, 0.5, 2.6)),
    ball((0.5, 0.12, 1.3), 0.05, P, s=(0.5, 0.4, 2.4)), ball((0.5, -0.12, 1.3), 0.05, P, s=(0.5, 0.4, 2.4)),
    ball((0.79, 0, 0.82), 0.05, P), ball((0.7, 0.14, 0.92), 0.04, K), ball((0.7, -0.14, 0.92), 0.04, K),
    ball((-0.58, 0, 0.6), 0.14, Wt),
]
rabbit = join(rb, "Rabbit")

# 笼子底座：木托盘 + 竹围栏
Wd, Bm = M("#B9874E", 0.7, name="wood"), M("#D9B26B", 0.6, name="bamboo")
cage = [box((0, 0, 0.05), (7.2, 4.6, 0.1), Wd, bevel=0.03)]
for i in range(19):
    x = -3.5 + i * 7 / 18
    cage += [cyl((x, 2.25, 0.45), 0.035, 0.8, Bm, v=10), cyl((x, -2.25, 0.45), 0.035, 0.8, Bm, v=10)]
for j in range(12):
    y = -2.2 + j * 4.4 / 11
    cage += [cyl((3.55, y, 0.45), 0.035, 0.8, Bm, v=10), cyl((-3.55, y, 0.45), 0.035, 0.8, Bm, v=10)]
cage += [cyl((0, 2.25, 0.85), 0.04, 7.1, Bm, v=10, rot=(0, math.pi / 2, 0)), cyl((0, -2.25, 0.85), 0.04, 7.1, Bm, v=10, rot=(0, math.pi / 2, 0)),
         cyl((3.55, 0, 0.85), 0.04, 4.5, Bm, v=10, rot=(math.pi / 2, 0, 0)), cyl((-3.55, 0, 0.85), 0.04, 4.5, Bm, v=10, rot=(math.pi / 2, 0, 0))]
cage_o = join(cage, "Cage")

chicken.location, rabbit.location, cage_o.location = (-3, 0, 0), (3, 0, 0), (0, 6, 0)
size = export_glb(os.path.join(OUT, "4下-animals.glb"), [chicken, rabbit, cage_o])
b64 = base64.b64encode(open(os.path.join(OUT, "4下-animals.glb"), "rb").read()).decode()
open(os.path.join(OUT, "4下-animals.js"), "w", encoding="utf-8").write(f"K3.reg('4下-animals','{b64}');\n")
print("GLB 大小", size, "字节；base64", len(b64))
