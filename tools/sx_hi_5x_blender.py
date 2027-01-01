"""五年级下册 · 数学：Blender 建模 → GLB（"3D 排水法求体积"实验室用）：Potato（土豆）、Stone（石块）、Clay（橡皮泥）。
量杯是透明玻璃，在 three.js 里现搭（玻璃材质和水位要能动）。
用法：flock /tmp/ai_learn_heavy.lock env MEM=1200 CPU=200 tools/safe.sh blender -b -t 2 --python tools/sx_hi_5x_blender.py
输出：web/math/media/3d/5下-water.glb 和 5下-water.js（K3.reg('5下-water', …)）"""
import base64
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bkit import M, apply_mods, ball, export_glb, join, reset  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "web/math", "media", "3d")
reset()
potato_m, eye_m, stone_m, clay_m = M("#C79A5B", 0.75, name="potato"), M("#7A5530", 0.8, name="eye"), M("#8C8F94", 0.85, name="stone"), M("#4F8FE0", 0.45, name="clay")


def lumpy(o, amp, fx=(3.1, 2.4, 3.7), ph=(0.4, 1.1, 2.0)):
    """顶点沿法向起伏一点，让形状不那么规整（确定的，不用随机数）"""
    apply_mods(o)
    for v in o.data.vertices:
        p = v.co
        f = 1 + amp * (math.sin(fx[0] * p.x + ph[0]) * math.cos(fx[1] * p.y + ph[1]) + 0.6 * math.sin(fx[2] * p.z + ph[2]))
        v.co = p * f
    return o


# 土豆：椭球 + 起伏 + 几个"芽眼"（原点在中心，大小约 0.9 × 0.65 × 0.55）
pot = lumpy(ball((0, 0, 0), 0.4, potato_m, s=(1.15, 0.82, 0.7), seg=40, rings=24), 0.06)
eyes = [ball((math.cos(a) * 0.36, math.sin(a) * 0.22, 0.12 * math.sin(3 * a)), 0.025, eye_m, s=(1, 1, 0.5), seg=10, rings=6) for a in (0.3, 1.9, 3.4, 4.6)]
potato = join([pot] + eyes, "Potato")
# 石块：低多边形 + 起伏
stone = lumpy(ball((0, 0, 0), 0.32, stone_m, s=(1.2, 0.95, 0.75), seg=12, rings=8, smooth=False), 0.12, fx=(5.3, 4.1, 6.2), ph=(0.9, 0.2, 1.7))
stone.name = stone.data.name = "Stone"
# 橡皮泥：圆鼓鼓的一团
clay = lumpy(ball((0, 0, 0), 0.34, clay_m, s=(1.1, 1.0, 0.8), seg=32, rings=20), 0.04, fx=(2.2, 2.9, 1.8), ph=(0.0, 0.7, 1.2))
apply_mods(clay)
clay.name = clay.data.name = "Clay"
potato.location, stone.location, clay.location = (0, 0, 0), (2, 0, 0), (4, 0, 0)
size = export_glb(os.path.join(OUT, "5下-water.glb"), [potato, stone, clay])
b64 = base64.b64encode(open(os.path.join(OUT, "5下-water.glb"), "rb").read()).decode()
open(os.path.join(OUT, "5下-water.js"), "w", encoding="utf-8").write(f"K3.reg('5下-water','{b64}');\n")
print("GLB 大小", size, "字节")
