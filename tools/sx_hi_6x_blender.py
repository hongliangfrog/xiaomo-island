"""六年级下册 · 数学：Blender 建模 → GLB
  Bottle（"3D 瓶子倒过来"：透明塑料水瓶，瓶身是圆柱，内半径 0.4 = 4 cm，瓶身高 2.2 = 22 cm，原点在瓶底中心）
  Can（"3D 圆柱的展开"：罐头盒，没有商标纸——商标纸在 three.js 里现做，好展开；半径 0.5，高 1.1，原点在底面中心）
  Gear48 / Gear40 / Gear28 / Gear24 / Gear20 / Gear18 / Gear16 / Gear14（"3D 自行车里的数学"：齿轮，齿距一样，半径和齿数成正比；
    齿轮平面是 Blender 的 XZ 面，导出后在 three.js 的 XY 面，正对镜头；原点在齿轮中心）
用法：flock /tmp/ai_learn_heavy.lock env MEM=1200 CPU=200 tools/safe.sh blender -b -t 2 --python tools/sx_hi_6x_blender.py
输出：web/math/media/3d/6下-solids.glb 和 6下-solids.js（K3.reg('6下-solids', …)）"""
import base64
import bpy
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bkit import M, box, cyl, export_glb, join, reset, torus  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "web/math", "media", "3d")
reset()
glass = M("#DDF1FF", 0.08, alpha=0.28, name="bottle")
capm = M("#2F7DD1", 0.35, name="cap")
tin, tin2 = M("#C9CED4", 0.25, 0.85, name="tin"), M("#9EA6AF", 0.3, 0.8, name="tinrim")
steel, dark = M("#B8BEC6", 0.3, 0.75, name="gear"), M("#4A4F57", 0.4, 0.6, name="gearhub")
X90 = (math.pi / 2, 0, 0)


def origin0(o):
    """把物体的原点放到世界原点（join 以后原点在第一个零件的中心）"""
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.context.scene.cursor.location = (0, 0, 0)
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    return o


# ---------- 水瓶：瓶身（圆柱）+ 瓶肩（圆台）+ 瓶颈 + 瓶盖 + 几道加强筋 ----------
R, H = 0.41, 2.2
parts = [cyl((0, 0, H / 2), R, H, glass, v=48),
         cyl((0, 0, H + 0.15), R, 0.3, glass, v=48, r2=0.17),
         cyl((0, 0, H + 0.42), 0.17, 0.24, glass, v=32),
         cyl((0, 0, H + 0.64), 0.2, 0.2, capm, v=32)]
for z in (0.5, 0.56, 1.7, 1.76):
    parts.append(torus((0, 0, z), R, 0.012, glass, maj=40, mn=4))
for k in range(16):                                                     # 瓶盖上的竖纹
    a = k * 2 * math.pi / 16
    parts.append(box((math.cos(a) * 0.2, math.sin(a) * 0.2, H + 0.64), (0.02, 0.02, 0.17), capm, rot=(0, 0, a)))
bottle = origin0(join(parts, "Bottle"))

# ---------- 罐头盒：薄铁皮圆柱 + 上下卷边 + 顶上的拉环 ----------
cr, ch = 0.5, 1.1
cparts = [cyl((0, 0, ch / 2), cr * 0.985, ch, tin, v=64),
          torus((0, 0, ch), cr, 0.025, tin2, maj=48, mn=6),
          torus((0, 0, 0), cr, 0.025, tin2, maj=48, mn=6),
          torus((0, 0, ch - 0.06), cr * 0.99, 0.012, tin2, maj=48, mn=4),
          torus((0, 0, 0.06), cr * 0.99, 0.012, tin2, maj=48, mn=4),
          torus((0.18, 0, ch + 0.02), 0.09, 0.015, tin2, maj=24, mn=6, s=(1.3, 1, 1)),
          cyl((0.05, 0, ch + 0.015), 0.03, 0.02, tin2, v=12)]
can = origin0(join(cparts, "Can"))
can.location = (2, 0, 0)


def gear(n, name, x):
    """齿数 n 的链轮：齿距固定，半径 = n × 0.02"""
    r = n * 0.02
    gp = [cyl((0, 0, 0), r - 0.03, 0.06, steel, v=max(24, n), rot=X90)]
    for k in range(n):
        a = k * 2 * math.pi / n
        gp.append(box((math.cos(a) * (r + 0.012), 0, math.sin(a) * (r + 0.012)), (0.05, 0.05, 0.034), steel, rot=(0, -a, 0)))
    holes = 5 if n >= 28 else 0
    for k in range(holes):                                              # 大齿轮的五个"花瓣"形镂空，用深色片表示
        a = k * 2 * math.pi / holes + 0.3
        gp.append(cyl((math.cos(a) * r * 0.55, 0, math.sin(a) * r * 0.55), r * 0.22, 0.07, dark, v=16, rot=X90))
    gp.append(cyl((0, 0, 0), max(0.06, r * 0.18), 0.1, dark, v=16, rot=X90))
    o = join(gp, name)
    o.location = (x, 3, 0)
    return o


gears = [gear(n, f"Gear{n}", i * 2.2) for i, n in enumerate((48, 40, 28, 24, 20, 18, 16, 14))]
size = export_glb(os.path.join(OUT, "6下-solids.glb"), [bottle, can] + gears)
b64 = base64.b64encode(open(os.path.join(OUT, "6下-solids.glb"), "rb").read()).decode()
open(os.path.join(OUT, "6下-solids.js"), "w", encoding="utf-8").write(f"K3.reg('6下-solids','{b64}');\n")
print("GLB 大小", size, "字节")
