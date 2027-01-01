"""Blender：闯关模式的 3D 人物和全部装备 -> GLB + 每件装备的商店图标
用法: blender -b -P blender_avatar.py -- <输出目录> [icons]
坐标：Z 向上，人物面朝 -Y（导出 glTF 后面朝 +Z）
"""
import math
import os
import sys

import bmesh
import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bkit import (M, apply_mods, ball, box, capsule, cone, cyl, export_glb, frame, join, render_to,  # noqa: E402
                  reset, setup_render, torus)

argv = sys.argv[sys.argv.index("--") + 1:]
OUT = argv[0]
ICONS = "icons" in argv
reset()
P = math.pi
H = (0, 0, 1.55)          # 头的中心
SKIN = M("#FFD9BF", 0.6, name="skin")
DARK = M("#2B2233", 0.4, name="eye")
GOLD = M("#F2C14E", 0.22, 1.0, name="gold")
SILV = M("#D7DEE6", 0.25, 1.0, name="silver")


def star(loc, ro, ri, th, mat, rot=(P / 2, 0, 0)):
    bm = bmesh.new()
    vs = [bm.verts.new((math.cos(P / 2 + i * P / 5) * (ro if i % 2 == 0 else ri), math.sin(P / 2 + i * P / 5) * (ro if i % 2 == 0 else ri), 0)) for i in range(10)]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, 0, th), verts=[v for v in r["geom"] if isinstance(v, bmesh.types.BMVert)])
    me = bpy.data.meshes.new("star")
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new("star", me)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = loc, rot
    o.data.materials.append(mat)
    bpy.context.view_layer.objects.active = o
    return o


def shell(loc, r, mat, keep, s=(1, 1, 1), thick=0.035, seg=28, rings=16):
    """球壳，只保留 keep(局部坐标) 为真的部分（头发、帽子、披风用）"""
    o = ball(loc, r, mat, s=s, seg=seg, rings=rings)
    apply_mods(o)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not keep(v.co)], context="VERTS")
    bm.to_mesh(o.data)
    bm.free()
    if thick:
        m = o.modifiers.new("sol", "SOLIDIFY")
        m.thickness, m.offset = thick, 1
    return o


def eyes_face(parts, cx, cy, cz, k=1.0, eye="#2B2233"):
    for sx in (-1, 1):
        parts.append(ball((cx + sx * 0.07 * k, cy - 0.02 * k, cz + 0.03 * k), 0.035 * k, M(eye, 0.3), seg=12, rings=8))
        parts.append(ball((cx + sx * 0.06 * k, cy - 0.05 * k, cz + 0.05 * k), 0.012 * k, M("#FFFFFF", 0.2, emit=0.5), seg=8, rings=6))


done = []


def item(name, parts):
    o = join(parts, name)
    done.append(o)
    return o


# ---------- 身体（头、脸、耳朵、手臂、手） ----------
b = [ball(H, 0.62, SKIN, seg=32, rings=20)]
for sx in (-1, 1):
    b += [ball((sx * 0.21, -0.575, 1.56), 0.085, DARK, s=(1, 0.55, 1.25), seg=16, rings=10),
          ball((sx * 0.18, -0.64, 1.63), 0.028, M("#FFFFFF", 0.2, emit=0.6), seg=10, rings=6),
          ball((sx * 0.36, -0.48, 1.42), 0.085, M("#FF9BB0", 0.7), s=(1, 0.35, 0.65), seg=12, rings=8),
          box((sx * 0.21, -0.575, 1.73), (0.12, 0.03, 0.026), M("#5B3A22", 0.6), rot=(0, sx * 0.15, 0)),
          ball((sx * 0.6, 0, 1.5), 0.11, SKIN, s=(0.6, 1, 1), seg=12, rings=8)]
b.append(ball((0, -0.585, 1.36), 0.06, M("#B8404F", 0.5), s=(1.5, 0.4, 0.7), seg=12, rings=8))
b.append(capsule((-0.38, 0, 0.98), (-0.55, -0.05, 0.68), 0.085, SKIN))
b.append(capsule((0.38, 0, 0.98), (0.6, -0.18, 0.72), 0.085, SKIN))
b.append(ball((-0.56, -0.06, 0.62), 0.115, SKIN, seg=14, rings=10))
b.append(ball((0.62, -0.2, 0.68), 0.115, SKIN, seg=14, rings=10))
item("body", b)

# ---------- 发型 ----------
HAIR = M("#3B2A20", 0.5, name="hair")
front_cut = lambda c: not (c.y < -0.1 and c.z < 0.2) and c.z > -0.3  # noqa: E731
item("hair_short", [shell(H, 0.665, HAIR, front_cut)] + [ball((x, -0.5 - 0.06 * (x == 0), 1.88), 0.15, HAIR, s=(1.3, 0.6, 0.75), seg=14, rings=8) for x in (-0.26, 0, 0.26)])
item("hair_pony", [shell(H, 0.665, HAIR, front_cut)] + [ball((x, -0.5, 1.88), 0.15, HAIR, s=(1.3, 0.6, 0.75), seg=14, rings=8) for x in (-0.26, 0, 0.26)] +
     [ball((0, 0.68, 1.45), 0.2, HAIR, s=(0.9, 0.8, 1.6), seg=16, rings=10), torus((0, 0.62, 1.72), 0.09, 0.035, M("#E2574C", 0.4), rot=(P / 2.6, 0, 0))])
item("hair_bun", [shell(H, 0.665, HAIR, front_cut)] + [ball((x, -0.5, 1.88), 0.15, HAIR, s=(1.3, 0.6, 0.75), seg=14, rings=8) for x in (-0.26, 0, 0.26)] +
     [ball((sx * 0.45, 0.1, 2.05), 0.2, HAIR, seg=16, rings=10) for sx in (-1, 1)] + [torus((sx * 0.4, 0.08, 1.93), 0.1, 0.03, M("#FF8FB1", 0.4), rot=(0, sx * 0.6, 0)) for sx in (-1, 1)])

# ---------- 帽子 ----------
dome = lambda c: c.z > 0.08  # noqa: E731
item("hat_cap", [shell((0, 0, 1.62), 0.68, M("#E2574C", 0.5), dome, s=(1, 1, 0.95)), cyl((0, -0.62, 1.73), 0.36, 0.04, M("#E2574C", 0.5), s=(1, 0.7, 1), rot=(0.15, 0, 0)),
                 ball((0, 0, 2.27), 0.06, M("#FFFFFF", 0.5), seg=12, rings=8)])
item("hat_explorer", [shell((0, 0, 1.64), 0.69, M("#C9A66B", 0.7), dome, s=(1, 1, 0.9)), cyl((0, 0, 1.73), 1.0, 0.04, M("#C9A66B", 0.7), v=40),
                      cyl((0, 0, 1.8), 0.69, 0.12, M("#6B4226", 0.6), v=40)])
item("hat_grad", [cyl((0, 0, 2.05), 0.5, 0.32, M("#22232E", 0.5), v=32), box((0, 0, 2.24), (1.15, 1.15, 0.05), M("#22232E", 0.5), rot=(0, 0, P / 4), bevel=0.01),
                  ball((0, 0, 2.28), 0.05, GOLD, seg=10, rings=6), cyl((0.38, -0.38, 2.05), 0.02, 0.4, GOLD, v=8), cyl((0.38, -0.38, 1.82), 0.06, 0.12, GOLD, v=10, r2=0.02)])
item("hat_helmet", [shell((0, 0, 1.6), 0.71, SILV, lambda c: not (c.y < -0.3 and -0.28 < c.z < -0.02), s=(1, 1, 1.02)),
                    box((0, -0.68, 1.6), (0.75, 0.06, 0.06), M("#22232E", 0.4)), box((0, -0.68, 1.6), (0.06, 0.06, 0.5), SILV),
                    ball((0, 0.1, 2.38), 0.16, M("#E2574C", 0.6), s=(0.6, 1.6, 1.4), seg=14, rings=8), cyl((0, 0, 2.25), 0.06, 0.15, GOLD, v=10)])
crown = [cyl((0, 0, 2.08), 0.5, 0.26, GOLD, v=40, r2=0.56), torus((0, 0, 1.96), 0.5, 0.04, GOLD)]
for i in range(8):
    a = i / 8 * 2 * P
    crown.append(cone((0.52 * math.cos(a), 0.52 * math.sin(a), 2.3), 0.09, 0.22, GOLD, v=8))
    crown.append(ball((0.54 * math.cos(a), 0.54 * math.sin(a), 2.06), 0.045, M(["#E2574C", "#3D8FD1", "#2FA58A", "#B07CD8"][i % 4], 0.1, emit=0.6), seg=10, rings=6))
item("hat_crown", crown)
sc = [o.copy() for o in []]
starc = [cyl((0, 0, 2.08), 0.5, 0.26, M("#FFF1C2", 0.15, 1.0), v=40, r2=0.58), torus((0, 0, 1.96), 0.5, 0.045, GOLD)]
for i in range(5):
    a = i / 5 * 2 * P + P / 2
    starc.append(star((0.55 * math.cos(a), 0.55 * math.sin(a) - 0.0, 2.36), 0.13, 0.055, 0.05, M("#FFE07A", 0.2, emit=2.0), rot=(P / 2, 0, a - P / 2)))
starc.append(star((0, -0.05, 2.62), 0.24, 0.1, 0.08, M("#FFE07A", 0.2, emit=3.0)))
item("hat_star", starc)


# ---------- 衣服（上身 + 裤腿） ----------
def outfit(name, top, legs, extra=(), legs_on=True, sleeve=None):
    p = [ball((0, 0, 0.82), 0.42, top, s=(1, 0.8, 0.78), seg=28, rings=16), ball((0, 0, 0.55), 0.36, legs, s=(1, 0.8, 0.45), seg=24, rings=12)]
    for sx in (-1, 1):
        p.append(capsule((sx * 0.36, 0, 1.0), (sx * 0.47, -0.03, 0.85), 0.11, sleeve or top))
        if legs_on:
            p.append(capsule((sx * 0.17, 0, 0.16), (sx * 0.17, 0, 0.55), 0.13, legs))
    return item(name, p + list(extra))


outfit("outfit_tee", M("#4F9BD8", 0.6), M("#2E3A59", 0.7), [box((0, -0.335, 0.88), (0.3, 0.02, 0.06), M("#FFFFFF", 0.6)), box((0, -0.335, 0.8), (0.3, 0.02, 0.06), M("#FFFFFF", 0.6))])
DEN = M("#3E6FB0", 0.75)
outfit("outfit_overall", M("#F6C945", 0.6), DEN, [box((0, -0.3, 0.74), (0.42, 0.08, 0.3), DEN, bevel=0.02)] + [box((sx * 0.16, -0.16, 1.0), (0.06, 0.3, 0.05), DEN, rot=(0.9, 0, 0)) for sx in (-1, 1)] +
       [ball((sx * 0.16, -0.345, 0.86), 0.03, GOLD, seg=10, rings=6) for sx in (-1, 1)])
KH = M("#C9A66B", 0.7)
outfit("outfit_explorer", KH, M("#7A5230", 0.7), [box((sx * 0.17, -0.31, 0.88), (0.15, 0.06, 0.13), M("#B48E55", 0.7), bevel=0.01) for sx in (-1, 1)] +
       [torus((0, 0, 0.6), 0.36, 0.035, M("#5B3A22", 0.5), s=(1, 0.8, 1)), box((0, -0.29, 0.6), (0.1, 0.03, 0.08), GOLD)])
outfit("outfit_armor", SILV, M("#8A939E", 0.4, 0.8), [ball((sx * 0.4, 0, 1.02), 0.15, SILV, s=(1, 1, 0.7)) for sx in (-1, 1)] +
       [box((0, -0.335, 0.86), (0.18, 0.03, 0.22), M("#3D8FD1", 0.2, 0.6), bevel=0.02), ball((0, -0.35, 0.86), 0.05, M("#FFE07A", 0.2, emit=1.0), seg=12, rings=8)] +
       [ball((sx * 0.17, -0.11, 0.32), 0.07, SILV, seg=12, rings=8) for sx in (-1, 1)])
ROBE = M("#6A4BB8", 0.55)
robe_extra = [cyl((0, 0, 0.42), 0.52, 0.8, ROBE, v=36, r2=0.36), torus((0, 0, 0.04), 0.52, 0.035, GOLD), torus((0, 0, 1.06), 0.33, 0.04, GOLD)]
for i in range(9):
    a = i * 2.3
    robe_extra.append(ball((0.47 * math.cos(a), 0.47 * math.sin(a) - 0.02, 0.2 + (i % 4) * 0.17), 0.03, M("#FFE07A", 0.2, emit=2.0), seg=8, rings=6))
outfit("outfit_robe", ROBE, ROBE, robe_extra, legs_on=False)
outfit("outfit_gold", GOLD, M("#E0A93A", 0.3, 0.9), [ball((sx * 0.4, 0, 1.02), 0.16, GOLD, s=(1, 1, 0.7)) for sx in (-1, 1)] +
       [ball((0, -0.35, 0.86), 0.08, M("#E2574C", 0.1, emit=1.2), s=(1, 0.6, 1.2), seg=14, rings=10), torus((0, 0, 0.6), 0.36, 0.04, M("#FFF1C2", 0.2, 1.0), s=(1, 0.8, 1))])


# ---------- 披风（挂在背后） ----------
def cape(name, mat, trim=None, dots=None):
    o = shell((0, 0.16, 0.66), 0.5, mat, lambda c: c.y > 0.05 and -0.6 < c.z < 0.45, s=(1.05, 0.55, 1.35), thick=0.03)
    p = [o, torus((0, 0.02, 1.08), 0.3, 0.05, trim or mat, s=(1, 0.75, 1))]
    if dots:
        for i in range(10):
            a = -0.9 + i * 0.2
            p.append(ball((0.42 * math.sin(a * 1.6), 0.38 + 0.03 * math.cos(a), 0.35 + (i % 5) * 0.14), 0.03, dots, seg=8, rings=6))
    return item(name, p)


cape("cape_red", M("#D93F3F", 0.6))
cape("cape_silk", M("#3D8FD1", 0.3), GOLD)
cape("cape_gold", M("#F2C14E", 0.25, 0.8), M("#E2574C", 0.2, emit=0.8))
cape("cape_star", M("#1E2A5A", 0.4), GOLD, M("#FFE07A", 0.2, emit=3.0))

# ---------- 手里拿的 ----------
HX, HY, HZ = 0.62, -0.2, 0.68
item("hand_pencil", [cyl((HX, HY, HZ + 0.2), 0.06, 0.8, M("#F6C945", 0.5), v=6), cone((HX, HY, HZ - 0.28), 0.06, 0.16, M("#E8C9A0", 0.7), v=6, rot=(P, 0, 0)),
                     cone((HX, HY, HZ - 0.34), 0.022, 0.05, M("#333333", 0.5), v=8, rot=(P, 0, 0)), cyl((HX, HY, HZ + 0.62), 0.062, 0.05, SILV, v=12), cyl((HX, HY, HZ + 0.68), 0.06, 0.07, M("#F49AC1", 0.6), v=12)])
item("hand_brush", [cyl((HX, HY, HZ + 0.2), 0.04, 0.82, M("#C9A66B", 0.5), v=12), cyl((HX, HY, HZ - 0.24), 0.05, 0.07, M("#2B2B2B", 0.5), v=12),
                    cone((HX, HY, HZ - 0.36), 0.05, 0.18, M("#1A1A1A", 0.8), v=12, rot=(P, 0, 0)), torus((HX, HY, HZ + 0.62), 0.03, 0.008, M("#E2574C", 0.5))])
item("hand_wand", [cyl((HX, HY, HZ + 0.2), 0.03, 0.75, M("#2B2233", 0.3), v=12), cyl((HX, HY, HZ + 0.55), 0.032, 0.08, M("#FFFFFF", 0.3), v=12),
                   star((HX, HY + 0.02, HZ + 0.72), 0.15, 0.065, 0.05, M("#FFE07A", 0.2, emit=2.5))])
item("hand_sword", [box((HX, HY, HZ + 0.55), (0.11, 0.025, 0.8), SILV, bevel=0.01), cone((HX, HY, HZ + 1.0), 0.078, 0.12, SILV, v=4, rot=(0, 0, P / 4)),
                    box((HX, HY, HZ + 0.13), (0.34, 0.06, 0.06), GOLD, bevel=0.015), cyl((HX, HY, HZ - 0.02), 0.035, 0.22, M("#6B4226", 0.6), v=10),
                    ball((HX, HY, HZ - 0.15), 0.05, GOLD, seg=12, rings=8), ball((HX, HY - 0.04, HZ + 0.13), 0.03, M("#3D8FD1", 0.1, emit=1.0), seg=10, rings=6)])
item("hand_staf", [cyl((HX, HY, HZ + 0.25), 0.035, 1.6, GOLD, v=12), torus((HX, HY, HZ + 0.9), 0.07, 0.02, GOLD), torus((HX, HY, HZ - 0.3), 0.06, 0.02, GOLD),
                    star((HX, HY + 0.03, HZ + 1.2), 0.22, 0.09, 0.07, M("#9FE3F2", 0.1, emit=2.2)), ball((HX, HY, HZ + 1.17), 0.06, M("#FFFFFF", 0.1, emit=3.0), seg=12, rings=8)])

# ---------- 背上的 ----------
item("back_bag", [box((0, 0.42, 0.85), (0.55, 0.24, 0.6), M("#E2574C", 0.6), bevel=0.06), box((0, 0.42, 1.08), (0.57, 0.26, 0.14), M("#C23B33", 0.6), bevel=0.04),
                  box((0, 0.55, 0.78), (0.32, 0.04, 0.2), M("#F6C945", 0.6), bevel=0.02)] + [torus((sx * 0.22, 0.05, 0.95), 0.26, 0.03, M("#3B2A20", 0.6), rot=(0, P / 2, 0), s=(1, 0.75, 1)) for sx in (-1, 1)])
rk = []
for sx in (-1, 1):
    rk += [cyl((sx * 0.17, 0.45, 0.85), 0.13, 0.55, M("#FFFFFF", 0.3, 0.3), v=20), cone((sx * 0.17, 0.45, 1.2), 0.13, 0.18, M("#E2574C", 0.4), v=20),
           cone((sx * 0.17, 0.45, 0.5), 0.1, 0.12, M("#666B75", 0.3, 0.8), v=16, rot=(P, 0, 0)), cone((sx * 0.17, 0.45, 0.32), 0.08, 0.3, M("#FF9D3B", 0.4, emit=4.0), v=16, rot=(P, 0, 0))]
item("back_rocket", rk + [box((0, 0.36, 0.86), (0.2, 0.08, 0.35), M("#3D8FD1", 0.4))])
wa = []
for sx in (-1, 1):
    for k in range(3):
        wa.append(ball((sx * (0.45 + 0.18 * k), 0.42, 1.05 - 0.1 * k), 0.32 - 0.06 * k, M("#FFFFFF", 0.5, emit=0.15), s=(1.2, 0.18, 0.55), seg=20, rings=10))
item("back_angel", wa)
ph = []
for sx in (-1, 1):
    for k in range(5):
        ph.append(ball((sx * (0.4 + 0.17 * k), 0.42, 1.1 - 0.06 * k + 0.05 * (k % 2)), 0.3 - 0.03 * k, M(["#FF5A3C", "#FF8A3C", "#FFB53C", "#FF6F3C", "#FFD24C"][k], 0.3, emit=1.6),
                       s=(0.45, 0.12, 1.3), seg=16, rings=8))
item("back_phoenix", ph)


# ---------- 鞋子 ----------
def shoes(name, mat, sole, extra=None):
    p = []
    for sx in (-1, 1):
        p += [ball((sx * 0.17, -0.06, 0.08), 0.15, mat, s=(0.9, 1.4, 0.6), seg=16, rings=10), box((sx * 0.17, -0.06, 0.015), (0.27, 0.42, 0.04), sole, bevel=0.015)]
        if extra:
            p += extra(sx)
    return item(name, p)


shoes("shoes_sneaker", M("#FFFFFF", 0.5), M("#E2574C", 0.5))
shoes("shoes_boot", M("#7A4F33", 0.6), M("#3B2A20", 0.6), lambda sx: [cyl((sx * 0.17, 0, 0.2), 0.15, 0.24, M("#7A4F33", 0.6), v=16)])
shoes("shoes_gold", GOLD, M("#B9862A", 0.3, 0.9), lambda sx: [ball((sx * 0.17, -0.25, 0.12), 0.035, M("#3D8FD1", 0.1, emit=1.0), seg=10, rings=6)])
shoes("shoes_wing", M("#FFFFFF", 0.4), GOLD, lambda sx: [ball((sx * 0.3, 0.05, 0.16), 0.12, M("#FFFFFF", 0.4, emit=0.3), s=(0.25, 1.1, 0.5), seg=14, rings=8)])


# ---------- 宠物（在人物左边） ----------
PX, PY, PZ = -1.15, 0.1, 0.55
ink = [ball((PX, PY, PZ), 0.28, M("#3442A8", 0.25), s=(1, 1, 1.05)), cone((PX, PY, PZ + 0.38), 0.2, 0.3, M("#3442A8", 0.25), v=24),
       ball((PX + 0.1, PY - 0.08, PZ + 0.6), 0.07, M("#5FC27E", 0.5), s=(1.6, 0.5, 0.5))]
eyes_face(ink, PX, PY - 0.24, PZ, k=1.6)
item("pet_ink", ink)
cat = [ball((PX, PY, PZ - 0.1), 0.25, M("#F2A65A", 0.6), s=(1, 1.15, 0.85)), ball((PX, PY - 0.2, PZ + 0.18), 0.2, M("#F2A65A", 0.6))]
for sx in (-1, 1):
    cat.append(cone((PX + sx * 0.11, PY - 0.2, PZ + 0.36), 0.07, 0.14, M("#F2A65A", 0.6), v=4))
cat.append(capsule((PX, PY + 0.25, PZ - 0.05), (PX + 0.05, PY + 0.4, PZ + 0.3), 0.04, M("#F2A65A", 0.6)))
eyes_face(cat, PX, PY - 0.37, PZ + 0.17, k=1.0)
item("pet_cat", cat)
WH, BK = M("#FFFFFF", 0.6), M("#24242C", 0.6)
pan = [ball((PX, PY, PZ - 0.1), 0.27, WH, s=(1, 1, 0.9)), ball((PX, PY - 0.08, PZ + 0.22), 0.22, WH)]
for sx in (-1, 1):
    pan += [ball((PX + sx * 0.16, PY - 0.08, PZ + 0.4), 0.07, BK), ball((PX + sx * 0.08, PY - 0.27, PZ + 0.25), 0.055, BK, s=(0.8, 0.5, 1.1)),
            ball((PX + sx * 0.08, PY - 0.31, PZ + 0.26), 0.02, M("#FFFFFF", 0.2, emit=0.6), seg=8, rings=6), ball((PX + sx * 0.22, PY - 0.05, PZ - 0.05), 0.09, BK, s=(1, 1, 1.4))]
pan.append(ball((PX, PY - 0.29, PZ + 0.16), 0.03, BK))
item("pet_panda", pan)
DR = M("#3FBF8A", 0.4)
drg = [ball((PX, PY, PZ), 0.24, DR, s=(1, 1.3, 0.9)), ball((PX, PY - 0.25, PZ + 0.25), 0.18, DR, s=(1, 1.2, 1)), ball((PX, PY - 0.42, PZ + 0.2), 0.09, M("#8EE0B5", 0.5), s=(1.3, 1, 0.8))]
for sx in (-1, 1):
    drg += [cone((PX + sx * 0.08, PY - 0.2, PZ + 0.42), 0.04, 0.16, M("#FFE07A", 0.4), v=8), ball((PX + sx * 0.25, PY + 0.05, PZ + 0.15), 0.16, M("#9FE3C8", 0.4, emit=0.3), s=(1.2, 0.15, 0.7))]
for k in range(4):
    drg.append(cone((PX, PY + 0.05 + k * 0.12, PZ + 0.22 - k * 0.04), 0.04, 0.1, M("#FFB53C", 0.4), v=6))
eyes_face(drg, PX, PY - 0.4, PZ + 0.28, k=1.0)
item("pet_dragon", drg)
PH = M("#FF6F3C", 0.3, emit=1.2)
phx = [ball((PX, PY, PZ + 0.1), 0.2, PH, s=(1, 1.3, 1)), ball((PX, PY - 0.2, PZ + 0.32), 0.13, M("#FFB53C", 0.3, emit=1.4)), cone((PX, PY - 0.36, PZ + 0.32), 0.04, 0.12, M("#F2C14E", 0.3), v=8, rot=(P / 2, 0, 0))]
for sx in (-1, 1):
    for k in range(3):
        phx.append(ball((PX + sx * (0.25 + 0.13 * k), PY + 0.05, PZ + 0.2 + 0.08 * k), 0.16 - 0.03 * k, M(["#FF5A3C", "#FF8A3C", "#FFD24C"][k], 0.3, emit=1.6), s=(0.5, 0.12, 1.2)))
for k in range(3):
    phx.append(ball((PX + (k - 1) * 0.08, PY + 0.35, PZ - 0.05 - 0.05 * k), 0.07, M("#FFD24C", 0.3, emit=1.8), s=(0.5, 2.2, 0.4)))
eyes_face(phx, PX, PY - 0.3, PZ + 0.36, k=0.8)
item("pet_phoenix", phx)

# ---------- 底座 ----------
item("base_grass", [cyl((0, 0, -0.1), 1.25, 0.2, M("#7CC36E", 0.8), v=48, bevel=0.04), cyl((0, 0, -0.22), 1.3, 0.1, M("#B98A5E", 0.9), v=48)] +
     [ball((1.05 * math.cos(a), 1.05 * math.sin(a), 0.02), 0.07, M(["#F49AC1", "#FFE07A", "#FFFFFF"][i % 3], 0.5), seg=10, rings=6) for i, a in enumerate([0.3, 1.4, 2.6, 3.7, 4.9, 5.8])])
item("base_stone", [cyl((0, 0, -0.12), 1.25, 0.24, M("#B9B4A8", 0.85), v=10, bevel=0.05), cyl((0, 0, -0.3), 1.35, 0.14, M("#9C978B", 0.85), v=10, bevel=0.04)])
cl = [ball((1.0 * math.cos(a), 0.9 * math.sin(a), -0.1), 0.45, M("#FFFFFF", 0.7, emit=0.2), s=(1, 1, 0.55)) for a in [i * P / 3.5 for i in range(7)]]
item("base_cloud", cl + [ball((0, 0, -0.12), 0.9, M("#FFFFFF", 0.7, emit=0.2), s=(1, 1, 0.3))])
item("base_crystal", [cyl((0, 0, -0.12), 1.25, 0.24, M("#9FE3F2", 0.05, 0.3, emit=0.4), v=6, bevel=0.03)] +
     [cone((1.15 * math.cos(a), 1.15 * math.sin(a), 0.05), 0.12, 0.45, M("#B9A2FF", 0.05, 0.2, emit=0.8), v=6) for a in [i * P / 3 + 0.5 for i in range(6)]])
item("base_gold", [cyl((0, 0, -0.1), 1.25, 0.2, GOLD, v=48, bevel=0.03), cyl((0, 0, -0.3), 1.4, 0.2, M("#E0A93A", 0.3, 0.9), v=48, bevel=0.03),
                   torus((0, 0, 0.0), 1.15, 0.035, M("#FFF1C2", 0.2, 1.0), maj=48)] +
     [ball((1.33 * math.cos(a), 1.33 * math.sin(a), -0.22), 0.06, M(["#E2574C", "#3D8FD1", "#2FA58A"][i % 3], 0.1, emit=0.8), seg=10, rings=6) for i, a in enumerate([j * P / 4 for j in range(8)])])


# ---------- 宝箱（奖励动画用，盖子的原点在合页上） ----------
WOOD, WD2 = M("#A86B3C", 0.6), M("#7A4A26", 0.6)
item("chest_base", [box((0, 0, 0.35), (1.2, 0.8, 0.7), WOOD, bevel=0.04), box((0, -0.41, 0.35), (1.24, 0.04, 0.12), GOLD), box((0, 0, 0.02), (1.26, 0.86, 0.06), WD2, bevel=0.02)] +
     [box((sx * 0.55, 0, 0.35), (0.1, 0.84, 0.72), GOLD, bevel=0.01) for sx in (-1, 1)] + [box((0, -0.42, 0.62), (0.18, 0.06, 0.2), GOLD, bevel=0.02)])
lid = item("chest_lid", [cyl((0, 0, 0.72), 0.4, 1.2, WOOD, v=24, rot=(0, P / 2, 0), s=(1, 1, 1)), box((0, 0, 0.7), (1.2, 0.8, 0.04), WD2)] +
           [cyl((sx * 0.55, 0, 0.72), 0.41, 0.1, GOLD, v=24, rot=(0, P / 2, 0)) for sx in (-1, 1)] + [box((0, -0.4, 0.75), (0.16, 0.06, 0.16), GOLD, bevel=0.02)])

# ---------- 导出 ----------
import bpy as _b
for o in done:
    _b.context.scene.cursor.location = (0, 0.4, 0.72) if o.name == "chest_lid" else (0, 0, 0)
    _b.ops.object.select_all(action="DESELECT"); o.select_set(True); _b.context.view_layer.objects.active = o
    _b.ops.object.origin_set(type="ORIGIN_CURSOR")
size = export_glb(os.path.join(OUT, "avatar.glb"), done)
print("EXPORTED", len(done), "objects", size, "bytes")
if ICONS:
    cam = setup_render((256, 256), 20)
    show = {"body", "hair_short", "outfit_tee", "shoes_sneaker"}
    for o in done:
        targets = [o]
        for x in done:
            x.hide_render = True
        if o.name.startswith(("outfit_", "hair_")):
            for x in done:
                if x.name in ("body", "shoes_sneaker") or x is o or (o.name.startswith("outfit_") and x.name == "hair_short"):
                    x.hide_render = False
            targets = [x for x in done if not x.hide_render]
        else:
            o.hide_render = False
        frame(cam, targets, pad=1.05, elev=14, azim=-24, lens=70)
        render_to(os.path.join(OUT, "icons", o.name + ".png"))
    print("ICONS DONE")
