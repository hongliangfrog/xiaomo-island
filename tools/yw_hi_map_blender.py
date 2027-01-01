"""四到六年级语文岛地图：沿用三年级 tools/chinese/blender_map.py 的海面、小岛、小路、云、灯光和相机（读它的源码，只把“岛上的摆设”换成本书 8 个单元的主题），不改原文件。
用法：flock /tmp/ai_learn_heavy.lock env MEM=2500 CPU=200 tools/safe.sh blender -b -t 2 -P tools/yw_hi_map_blender.py -- <输出目录> <采样数> <书号>
输出：<输出目录>/map.png、map_spots.json（tools/yw_hi_map.py 再转成 web/chinese/media/img/map-{书号}.webp 和 data/spots-{书号}.js）"""
import os
import sys

SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "chinese", "blender_map.py")
argv = sys.argv[sys.argv.index("--") + 1:]
BOOK = argv[2]

PROPS = r'''
# ================= 四到六年级：每座岛的主题摆设 =================
def P_(u):
    return ISL[u - 1][1], ISL[u - 1][2], ISL[u - 1][3]
Z = 0.31
_house = house
def house(x, y, z=None, **kw):
    return _house(x, y, Z if z is None else z, **kw)
def trees(x, y, R, n=3, kind="round", leaf=None, seed=0):
    rr = random.Random(seed + int(x * 10))
    for k in range(n):
        a = rr.uniform(0, 6.28); d = rr.uniform(0.45, 0.6) * R
        (tree_round if kind == "round" else tree_cone)(x + math.cos(a) * d, y + math.sin(a) * d * 0.85, Z, s=rr.uniform(0.7, 1.0), **({"leaf": leaf} if leaf else {}))
def water(x, y, r=0.7):
    cyl(x, y, Z - 0.02, r, 0.04, M("#5FB7E5", 0.15), verts=32, sx=1.0, sy=0.8, smooth=True)
def boat(x, y, s=1.0, sail="#FFFFFF"):
    box(x, y, Z + 0.02, 0.6 * s, 0.22 * s, 0.14 * s, M("#B5703A", 0.7))
    cyl(x, y, Z + 0.16 * s, 0.02 * s, 0.55 * s, M("#7A4F33"), verts=6)
    cone(x + 0.08 * s, y, Z + 0.2 * s, 0.22 * s, 0.45 * s, M(sail, 0.6), verts=3, rot=0.2)
def mountain(x, y, s=1.0, col="#7FAF6A", snow=True):
    cone(x, y, Z, 0.75 * s, 1.3 * s, M(col, 0.85), verts=7)
    if snow: cone(x, y, Z + 0.95 * s, 0.25 * s, 0.36 * s, M("#FFFFFF", 0.6), verts=7)
def pagoda(x, y, s=1.0, col="#C9483A"):
    for k in range(4):
        cyl(x, y, Z + k * 0.32 * s, (0.32 - k * 0.05) * s, 0.22 * s, M("#F4E3C1", 0.7), verts=8)
        cone(x, y, Z + k * 0.32 * s + 0.2 * s, (0.46 - k * 0.06) * s, 0.14 * s, M(col, 0.6), verts=8)
    cone(x, y, Z + 1.32 * s, 0.05 * s, 0.3 * s, M("#E7B13C", 0.4), verts=6)
def books(x, y, s=1.0):
    for k, c in enumerate(("#E05A47", "#3D8FD1", "#F2B135", "#2FA58A")):
        box(x + 0.03 * k, y, Z + k * 0.13 * s, 0.7 * s, 0.5 * s, 0.12 * s, M(c, 0.6), rot=0.15 * k)
    box(x - 0.05, y, Z + 0.52 * s, 0.6 * s, 0.45 * s, 0.03 * s, M("#FFFFFF", 0.6), rot=0.5)
def lantern(x, y, s=1.0, h=0.9):
    cyl(x, y, Z, 0.03 * s, h * s, M("#7A4F33"), verts=6)
    ball(x, y, Z + (h + 0.22) * s, 0.24 * s, M("#E23B2E", 0.5, emit=0.6), sub=3, sz=0.85, smooth=True)
    cyl(x, y, Z + (h + 0.4) * s, 0.09 * s, 0.06 * s, M("#E7B13C", 0.4), verts=10)
def star(x, y, z, s=1.0):
    ball(x, y, z, 0.28 * s, M("#F7C948", 0.35, emit=0.8), sub=1)
def rocket(x, y, s=1.0):
    cyl(x, y, Z, 0.16 * s, 0.9 * s, M("#F3F5F8", 0.4), verts=16)
    cone(x, y, Z + 0.9 * s, 0.16 * s, 0.36 * s, M("#E05A47", 0.5), verts=16)
    for a in (0, 2.09, 4.19):
        box(x + math.cos(a) * 0.17 * s, y + math.sin(a) * 0.17 * s, Z, 0.05 * s, 0.18 * s, 0.3 * s, M("#E05A47", 0.5), rot=a)
def telescope(x, y, s=1.0):
    for a in (0, 2.09, 4.19):
        box(x + math.cos(a) * 0.15, y + math.sin(a) * 0.15, Z, 0.04, 0.04, 0.6 * s, M("#7A4F33"), tilt=0.25 * math.cos(a))
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.1 * s, depth=0.9 * s, location=(x, y, Z + 0.72 * s), rotation=(0.0, 1.0, 0.4))
    put(bpy.context.active_object, M("#3D8FD1", 0.4))
def magnifier(x, y, s=1.0):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.32 * s, minor_radius=0.05 * s, location=(x, y, Z + 0.7 * s), rotation=(1.3, 0, 0.3))
    put(bpy.context.active_object, M("#555B66", 0.3), smooth=True)
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.3 * s, depth=0.02, location=(x, y, Z + 0.7 * s), rotation=(1.3, 0, 0.3))
    put(bpy.context.active_object, M("#BFE6FF", 0.05, emit=0.2))
    box(x + 0.05, y + 0.05, Z, 0.07 * s, 0.07 * s, 0.42 * s, M("#7A4F33"))
def pen(x, y, s=1.0):
    cyl(x, y, Z + 0.25 * s, 0.09 * s, 0.8 * s, M("#3D8FD1", 0.4), verts=12)
    cone(x, y, Z, 0.09 * s, 0.26 * s, M("#F4E3C1", 0.6), verts=12)
def clock(x, y, s=1.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.42 * s, depth=0.08, location=(x, y, Z + 0.55 * s), rotation=(1.35, 0, 0))
    put(bpy.context.active_object, M("#FFFFFF", 0.4))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.42 * s, minor_radius=0.04 * s, location=(x, y, Z + 0.55 * s), rotation=(1.35, 0, 0))
    put(bpy.context.active_object, M("#E05A47", 0.4), smooth=True)
    box(x, y - 0.06, Z + 0.55 * s, 0.03, 0.02, 0.3 * s, M("#333333"))
    box(x + 0.1, y - 0.06, Z + 0.53 * s, 0.22 * s, 0.02, 0.03, M("#333333"))
    box(x, y + 0.05, Z, 0.08, 0.08, 0.2 * s, M("#7A4F33"))
def heart(x, y, s=1.0, col="#E86A8B"):
    ball(x - 0.16 * s, y, Z + 0.62 * s, 0.22 * s, M(col, 0.4), sub=3, smooth=True)
    ball(x + 0.16 * s, y, Z + 0.62 * s, 0.22 * s, M(col, 0.4), sub=3, smooth=True)
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.38 * s, depth=0.5 * s, location=(x, y, Z + 0.36 * s), rotation=(math.pi, 0, 0))
    put(bpy.context.active_object, M(col, 0.4), smooth=True)
def kite(x, y, s=1.0):
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.42 * s, depth=0.04, location=(x, y, Z + 1.3 * s), rotation=(1.2, 0, 0.3))
    put(bpy.context.active_object, M("#F27B35", 0.5))
    for k in range(5):
        ball(x + 0.05 * k, y - 0.02 * k, Z + 1.0 * s - 0.17 * k, 0.04, M("#3D8FD1"), sub=1)
def flower(x, y, s=1.0, col="#F6A6C0"):
    cyl(x, y, Z, 0.025 * s, 0.4 * s, M("#4FA84E"), verts=6)
    for a in range(5):
        ball(x + math.cos(a * 1.257) * 0.11 * s, y + math.sin(a * 1.257) * 0.11 * s, Z + 0.45 * s, 0.08 * s, M(col, 0.6), sub=1)
    ball(x, y, Z + 0.46 * s, 0.06 * s, M("#F7C948", 0.5), sub=1)
def bird(x, y, z, s=1.0, col="#FFFFFF"):
    ball(x, y, z, 0.14 * s, M(col, 0.6), sub=2, sx=1.6, smooth=True)
    ball(x + 0.2 * s, y, z + 0.08 * s, 0.08 * s, M(col, 0.6), sub=2, smooth=True)
    cone(x + 0.3 * s, y, z + 0.06 * s, 0.025, 0.12, M("#E7B13C"), verts=6)
def castle(x, y, s=1.0):
    box(x, y, Z, 0.9 * s, 0.6 * s, 0.6 * s, M("#F3E6FA", 0.6))
    for dx in (-0.45, 0.45):
        cyl(x + dx * s, y, Z, 0.17 * s, 0.95 * s, M("#E9D6F5", 0.6), verts=12)
        cone(x + dx * s, y, Z + 0.95 * s, 0.22 * s, 0.4 * s, M("#8E6BCF", 0.5), verts=12)
    box(x, y - 0.31 * s, Z, 0.2 * s, 0.02, 0.3 * s, M("#6B4226"))
def cat(x, y, s=1.0, col="#F2A65A"):
    ball(x, y, Z + 0.2 * s, 0.22 * s, M(col, 0.7), sub=2, sx=1.3, smooth=True)
    ball(x + 0.25 * s, y, Z + 0.42 * s, 0.15 * s, M(col, 0.7), sub=2, smooth=True)
    for dy in (-0.07, 0.07):
        cone(x + 0.27 * s, y + dy * s, Z + 0.52 * s, 0.05 * s, 0.12 * s, M(col, 0.7), verts=4)
def wheat(x, y, s=1.0):
    for k in range(9):
        a, d = k * 0.7, 0.15 + 0.06 * k
        cyl(x + math.cos(a) * d, y + math.sin(a) * d, Z, 0.015, 0.55 * s, M("#C9A227"), verts=5)
        ball(x + math.cos(a) * d, y + math.sin(a) * d, Z + 0.6 * s, 0.05, M("#E7B13C", 0.6), sub=1, sz=2.2)
def bulb(x, y, s=1.0):
    ball(x, y, Z + 0.75 * s, 0.32 * s, M("#FFE27A", 0.2, emit=1.2), sub=3, smooth=True)
    cyl(x, y, Z + 0.25 * s, 0.14 * s, 0.25 * s, M("#9AA3AD", 0.3), verts=12)
    box(x, y, Z, 0.08, 0.08, 0.25 * s, M("#7A4F33"))
def globe(x, y, s=1.0):
    ball(x, y, Z + 0.62 * s, 0.4 * s, M("#4FA3E0", 0.4), sub=3, smooth=True)
    for (dx, dy, dz) in ((0.2, -0.25, 0.75), (-0.25, -0.2, 0.55), (0.05, -0.33, 0.45)):
        ball(x + dx * s, y + dy * s, Z + dz * s, 0.13 * s, M("#6FBF5A", 0.6), sub=2, smooth=True)
    cyl(x, y, Z, 0.18 * s, 0.1, M("#B5703A"), verts=16)
    cyl(x, y, Z + 0.1, 0.03, 0.15 * s, M("#B5703A"), verts=8)
def smile(x, y, s=1.0):
    ball(x, y, Z + 0.55 * s, 0.4 * s, M("#F7C948", 0.4), sub=3, smooth=True)
    for dx in (-0.13, 0.13):
        ball(x + dx * s, y - 0.36 * s, Z + 0.65 * s, 0.05 * s, M("#333333"), sub=1)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.17 * s, minor_radius=0.025, location=(x, y - 0.33 * s, Z + 0.5 * s), rotation=(1.57, 0, 0))
    put(bpy.context.active_object, M("#C0392B"), smooth=True)
def target(x, y, s=1.0):
    for k, (r, c) in enumerate(((0.5, "#E05A47"), (0.36, "#FFFFFF"), (0.22, "#E05A47"), (0.09, "#F7C948"))):
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r * s, depth=0.05, location=(x, y - 0.02 * k, Z + 0.6 * s), rotation=(1.35, 0, 0))
        put(bpy.context.active_object, M(c, 0.5))
    box(x, y + 0.08, Z, 0.07, 0.07, 0.5 * s, M("#7A4F33"))
def tablet(x, y, s=1.0, col="#B9A27A"):
    box(x, y, Z, 0.7 * s, 0.18 * s, 0.95 * s, M(col, 0.8))
    for k in range(3):
        box(x, y - 0.1 * s, Z + (0.25 + 0.22 * k) * s, 0.45 * s, 0.02, 0.06 * s, M("#6B5634"))
def seal(x, y, s=1.0):
    box(x, y, Z, 0.5 * s, 0.5 * s, 0.5 * s, M("#C9483A", 0.5))
    ball(x, y, Z + 0.62 * s, 0.16 * s, M("#E7B13C", 0.4), sub=2, smooth=True)
def piano(x, y, s=1.0):
    box(x, y, Z, 0.9 * s, 0.4 * s, 0.35 * s, M("#2B2B2E", 0.3))
    for k in range(7):
        box(x - 0.39 * s + k * 0.13 * s, y - 0.2 * s, Z + 0.35 * s, 0.11 * s, 0.2 * s, 0.03, M("#FFFFFF", 0.4))
def note(x, y, z, s=1.0):
    ball(x, y, z, 0.1 * s, M("#8E6BCF", 0.4), sub=2, sx=1.3, smooth=True)
    cyl(x + 0.1 * s, y, z, 0.02, 0.4 * s, M("#8E6BCF"), verts=6)
def cap(x, y, s=1.0):
    box(x, y, Z + 0.45 * s, 0.75 * s, 0.75 * s, 0.05, M("#2B2B2E", 0.4), rot=0.6)
    cyl(x, y, Z + 0.2 * s, 0.24 * s, 0.25 * s, M("#2B2B2E", 0.4), verts=16)
    cyl(x + 0.32 * s, y, Z + 0.15, 0.015, 0.33 * s, M("#F7C948"), verts=6)
    box(x, y, Z, 0.12, 0.12, 0.2 * s, M("#7A4F33"))
def envelope(x, y, s=1.0):
    box(x, y, Z, 0.75 * s, 0.08 * s, 0.5 * s, M("#FFF4E0", 0.6))
    heart(x, y - 0.08, 0.35 * s)
def mask(x, y, s=1.0):
    ball(x, y, Z + 0.6 * s, 0.38 * s, M("#FFFFFF", 0.5), sub=3, sy=0.5, smooth=True)
    for dx in (-0.14, 0.14):
        ball(x + dx * s, y - 0.18 * s, Z + 0.66 * s, 0.07 * s, M("#C0392B"), sub=1)
    box(x, y, Z, 0.07, 0.07, 0.3 * s, M("#7A4F33"))
def gate(x, y, s=1.0):
    for dx in (-0.4, 0.4):
        cyl(x + dx * s, y, Z, 0.07 * s, 0.9 * s, M("#C9483A", 0.6), verts=10)
    box(x, y, Z + 0.85 * s, 1.1 * s, 0.16 * s, 0.1 * s, M("#C9483A", 0.6))
    box(x, y, Z + 0.98 * s, 1.25 * s, 0.2 * s, 0.07 * s, M("#2B2B2E", 0.5))
def compass(x, y, s=1.0):
    cyl(x, y, Z, 0.45 * s, 0.1, M("#E7B13C", 0.4), verts=32)
    cyl(x, y, Z + 0.1, 0.38 * s, 0.02, M("#FFFFFF", 0.5), verts=32)
    cone(x, y + 0.12 * s, Z + 0.12, 0.06 * s, 0.02, M("#E05A47"), verts=3)
    box(x, y, Z + 0.12, 0.05 * s, 0.5 * s, 0.03, M("#E05A47"), rot=0.4)
def top_toy(x, y, s=1.0):
    bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.3 * s, depth=0.4 * s, location=(x, y, Z + 0.22 * s), rotation=(math.pi, 0, 0))
    put(bpy.context.active_object, M("#E05A47", 0.5))
    cyl(x, y, Z + 0.42 * s, 0.3 * s, 0.08 * s, M("#F7C948", 0.5), verts=16)
    cyl(x, y, Z + 0.5 * s, 0.03, 0.2 * s, M("#7A4F33"), verts=6)
def dragon_cloud(x, y, s=1.0):
    for k in range(6):
        ball(x - 0.5 * s + 0.2 * k * s, y, Z + 0.9 * s + 0.15 * math.sin(k * 1.2) * s, 0.13 * s, M("#E2503F" if k else "#F7C948", 0.5), sub=2, smooth=True)
    for (dx, r) in ((-0.3, 0.22), (0.1, 0.28), (0.45, 0.2)):
        ball(x + dx * s, y + 0.1, Z + 0.55 * s, r * s, M("#FFFFFF", 0.9, emit=0.4), sub=2, smooth=True)
def fire(x, y, s=1.0):
    for (c, r, h) in (("#E05A47", 0.25, 0.6), ("#F27B35", 0.18, 0.75), ("#F7C948", 0.1, 0.85)):
        cone(x, y, Z, r * s, h * s, M(c, 0.4, emit=0.8), verts=10)
def soldier_flag(x, y, s=1.0):
    flag(x, y, Z, h=1.3 * s)
    star(x + 0.17, y, Z + 1.55 * s, 0.4)

THEME = {
 "4上": {1: lambda x, y, R: (water(x, y, 0.8), boat(x + 0.1, y - 0.1), trees(x, y, R, 2)),
        2: lambda x, y, R: (magnifier(x, y), books(x - 0.7, y + 0.3, 0.7), trees(x, y, R, 2)),
        3: lambda x, y, R: (magnifier(x - 0.2, y), flower(x + 0.6, y - 0.2), flower(x + 0.4, y + 0.3, col="#F7C948"), trees(x, y, R, 2, leaf="#3E9C5A")),
        4: lambda x, y, R: (dragon_cloud(x, y), mountain(x + 0.6, y + 0.4, 0.6, snow=False), trees(x, y, R, 1)),
        5: lambda x, y, R: (pen(x, y), books(x + 0.6, y + 0.2, 0.6), trees(x, y, R, 2)),
        6: lambda x, y, R: (top_toy(x, y), kite(x + 0.5, y + 0.3, 0.8), house(x - 0.7, y + 0.2), trees(x, y, R, 1)),
        7: lambda x, y, R: (gate(x, y + 0.2), soldier_flag(x - 0.7, y - 0.3, 0.8), trees(x, y, R, 2)),
        8: lambda x, y, R: (tablet(x, y), pagoda(x + 0.7, y + 0.2, 0.6), trees(x, y, R, 1))},
 "4下": {1: lambda x, y, R: (wheat(x, y), house(x - 0.7, y + 0.3, roof="#C9483A"), trees(x, y, R, 2)),
        2: lambda x, y, R: (rocket(x, y), telescope(x + 0.7, y + 0.2, 0.8), trees(x, y, R, 1)),
        3: lambda x, y, R: (piano(x, y, 0.8), note(x + 0.5, y, 1.4), note(x - 0.4, y + 0.2, 1.6), trees(x, y, R, 2)),
        4: lambda x, y, R: (cat(x, y), bird(x + 0.5, y + 0.3, Z + 0.25, col="#FFFFFF"), house(x - 0.7, y + 0.3, w=0.5, d=0.4, h=0.35), trees(x, y, R, 1)),
        5: lambda x, y, R: (mountain(x, y + 0.2, 0.9), water(x + 0.5, y - 0.4, 0.4), trees(x, y, R, 2, "cone")),
        6: lambda x, y, R: (tree_round(x, y, Z, 1.5), flower(x + 0.6, y - 0.3), flower(x - 0.6, y - 0.2, col="#F7C948"), trees(x, y, R, 1)),
        7: lambda x, y, R: (star(x, y, Z + 0.9, 1.4), soldier_flag(x + 0.6, y + 0.2, 0.7), trees(x, y, R, 2)),
        8: lambda x, y, R: (castle(x, y), trees(x, y, R, 2, leaf="#7FC36E"))},
 "5上": {1: lambda x, y, R: (bird(x, y, Z + 1.0, 1.5), flower(x + 0.5, y - 0.2), flower(x - 0.4, y - 0.3, col="#F7C948"), trees(x, y, R, 2)),
        2: lambda x, y, R: (clock(x, y), books(x + 0.7, y + 0.2, 0.6), trees(x, y, R, 1)),
        3: lambda x, y, R: (dragon_cloud(x, y), house(x + 0.6, y + 0.3, roof="#8E6BCF"), trees(x, y, R, 1)),
        4: lambda x, y, R: (gate(x, y + 0.1), soldier_flag(x - 0.7, y - 0.2, 0.8), trees(x, y, R, 2)),
        5: lambda x, y, R: (globe(x, y), books(x + 0.7, y + 0.2, 0.5), trees(x, y, R, 1)),
        6: lambda x, y, R: (heart(x, y), house(x - 0.7, y + 0.3, roof="#E86A8B"), trees(x, y, R, 1)),
        7: lambda x, y, R: (trees(x, y, R, 4, leaf="#E9A23B"), tree_round(x, y, Z, 1.3, leaf="#E2503F"), ball(x + 0.6, y + 0.6, Z + 1.6, 0.25, M("#FFF3B0", 0.3, emit=1.0), sub=3, smooth=True)),
        8: lambda x, y, R: (books(x, y), pagoda(x + 0.7, y + 0.3, 0.5), trees(x, y, R, 1))},
 "5下": {1: lambda x, y, R: (kite(x, y), house(x - 0.6, y + 0.3), flower(x + 0.5, y - 0.3), trees(x, y, R, 1)),
        2: lambda x, y, R: (pagoda(x, y), gate(x + 0.7, y + 0.2, 0.6), trees(x, y, R, 1)),
        3: lambda x, y, R: (seal(x, y), tablet(x + 0.7, y + 0.2, 0.7), books(x - 0.7, y + 0.2, 0.5)),
        4: lambda x, y, R: (soldier_flag(x, y), mountain(x + 0.6, y + 0.4, 0.6), trees(x, y, R, 2, "cone")),
        5: lambda x, y, R: (mask(x, y), books(x + 0.7, y + 0.2, 0.5), trees(x, y, R, 1)),
        6: lambda x, y, R: (bulb(x, y), books(x + 0.7, y + 0.2, 0.5), trees(x, y, R, 1)),
        7: lambda x, y, R: (globe(x, y), boat(x + 0.6, y - 0.4, 0.8), water(x + 0.6, y - 0.4, 0.45), trees(x, y, R, 1)),
        8: lambda x, y, R: (smile(x, y), books(x + 0.7, y + 0.2, 0.5), trees(x, y, R, 1))},
 "6上": {1: lambda x, y, R: (trees(x, y, R, 5, "cone"), flower(x + 0.3, y - 0.2), flower(x - 0.3, y - 0.3, col="#C7A2F2"), mountain(x, y + 0.5, 0.6, col="#6FBF5A", snow=False)),
        2: lambda x, y, R: (soldier_flag(x, y), mountain(x + 0.7, y + 0.4, 0.6, col="#A9A29A"), trees(x, y, R, 1, "cone")),
        3: lambda x, y, R: (target(x, y), books(x + 0.7, y + 0.2, 0.5), trees(x, y, R, 1)),
        4: lambda x, y, R: (books(x, y), house(x + 0.7, y + 0.3), trees(x, y, R, 1)),
        5: lambda x, y, R: (target(x, y, 0.8), tree_round(x + 0.6, y + 0.2, Z, 1.2), trees(x, y, R, 1)),
        6: lambda x, y, R: (globe(x, y), trees(x, y, R, 4, leaf="#4FA84E")),
        7: lambda x, y, R: (piano(x, y, 0.9), mask(x + 0.6, y + 0.3, 0.6), note(x - 0.5, y + 0.2, 1.5)),
        8: lambda x, y, R: (pen(x, y, 1.1), books(x + 0.7, y + 0.2, 0.5), house(x - 0.7, y + 0.3, wall="#E8E4DA", roof="#555B66"))},
 "6下": {1: lambda x, y, R: (lantern(x - 0.3, y), lantern(x + 0.3, y + 0.1, 0.8, 0.7), gate(x, y + 0.5, 0.7), trees(x, y, R, 1)),
        2: lambda x, y, R: (compass(x, y), boat(x + 0.6, y - 0.4), water(x + 0.6, y - 0.4, 0.45), trees(x, y, R, 1)),
        3: lambda x, y, R: (envelope(x, y), flower(x + 0.6, y - 0.3), trees(x, y, R, 2)),
        4: lambda x, y, R: (star(x, y, Z + 1.0, 1.5), soldier_flag(x + 0.6, y + 0.2, 0.7), trees(x, y, R, 1)),
        5: lambda x, y, R: (telescope(x, y), bulb(x + 0.7, y + 0.2, 0.7), trees(x, y, R, 1)),
        6: lambda x, y, R: (cap(x, y), house(x + 0.7, y + 0.3, w=0.9, roof="#3D8FD1"), flag(x - 0.6, y + 0.2, Z), trees(x, y, R, 1)),
        7: lambda x, y, R: (lantern(x, y, 1.1), pagoda(x + 0.7, y + 0.3, 0.5), trees(x, y, R, 1, leaf="#E9A23B")),
        8: lambda x, y, R: (trees(x, y, R, 4), flower(x, y, 1.4))},
}
GRASS_HI = {1: "#8FD16A", 2: "#B9C96A", 3: "#A9CF86", 4: "#93CF6A", 5: "#7FB8A0", 6: "#9FCB78", 7: "#C9D98A", 8: "#A6C77A"}
def props_hi():
    for u in range(1, 9):
        x, y, R = P_(u)
        before = set(bpy.data.objects)
        THEME[BOOK_HI][u](x, y, R)
        k = 1.32   # 摆设放大一点（绕岛心和岛面缩放，底面还贴着岛面）
        for o in set(bpy.data.objects) - before:
            o.location = (x + (o.location.x - x) * k, y + (o.location.y - y) * k, Z + (o.location.z - Z) * k)
            o.scale = (o.scale.x * k, o.scale.y * k, o.scale.z * k)
'''

src = open(SRC, encoding="utf-8").read()
start = src.index("def props_shang():")
end = src.index('(props_xia if VOL == "下" else props_shang)()')
src = src[:start] + PROPS + "\nprops_hi()\n" + src[end + len('(props_xia if VOL == "下" else props_shang)()'):]
src = src.replace('tops[u] = island(x, y, R, (GRASS_X if VOL == "下" else GRASS)[u], rot=random.uniform(-0.4, 0.4))',
                  'tops[u] = island(x, y, R, {1: "#8FD16A", 2: "#B9C96A", 3: "#A9CF86", 4: "#93CF6A", 5: "#7FB8A0", 6: "#9FCB78", 7: "#C9D98A", 8: "#A6C77A"}[u], rot=random.uniform(-0.4, 0.4))')
assert "props_hi()" in src
g = {"__name__": "__main__", "BOOK_HI": BOOK}
exec(compile(src, SRC, "exec"), g)
