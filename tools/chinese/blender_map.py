"""Blender 脚本：渲染"语文岛"首页地图（8 个单元 = 8 座小岛），并导出每座岛在画面上的坐标。
用法: blender -b -P blender_map.py -- <输出目录> [samples]
"""
import json
import math
import os
import random
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
OUT = argv[0]
SAMPLES = int(argv[1]) if len(argv) > 1 else 96
VOL = argv[2] if len(argv) > 2 else '上'
random.seed(11)

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
scene = bpy.context.scene


def lin(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


_mats = {}


def M(hexcol, rough=0.7, emit=0.0, spec=0.3):
    key = (hexcol, rough, emit)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(hexcol)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*lin(hexcol), 1)
    b.inputs["Roughness"].default_value = rough
    if "Specular IOR Level" in b.inputs:
        b.inputs["Specular IOR Level"].default_value = spec
    if emit:
        b.inputs["Emission Color"].default_value = (*lin(hexcol), 1)
        b.inputs["Emission Strength"].default_value = emit
    _mats[key] = m
    return m


def put(obj, mat, smooth=False):
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    if smooth:
        for p in obj.data.polygons:
            p.use_smooth = True
    return obj


def cyl(x, y, z, r, depth, mat, verts=32, sx=1, sy=1, bevel=0.0, smooth=False, rot=0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=(x, y, z + depth / 2))
    o = bpy.context.active_object
    o.scale = (sx, sy, 1)
    o.rotation_euler[2] = rot
    if bevel:
        bm = o.modifiers.new("bev", "BEVEL")
        bm.width = bevel
        bm.segments = 4
        bm.limit_method = "ANGLE"
    return put(o, mat, smooth)


def cone(x, y, z, r, h, mat, verts=8, r2=0.0, rot=0):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=h, location=(x, y, z + h / 2))
    o = bpy.context.active_object
    o.rotation_euler[2] = rot
    return put(o, mat)


def ball(x, y, z, r, mat, sub=2, sx=1, sy=1, sz=1, smooth=False):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=(x, y, z))
    o = bpy.context.active_object
    o.scale = (sx, sy, sz)
    return put(o, mat, smooth)


def box(x, y, z, w, d, h, mat, rot=0, tilt=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + h / 2))
    o = bpy.context.active_object
    o.scale = (w, d, h)
    o.rotation_euler = (0, tilt, rot)
    return put(o, mat)


# ---------- 部件 ----------
def tree_round(x, y, z, s=1.0, leaf="#4FA84E", trunk="#8A5A3B"):
    cyl(x, y, z, 0.07 * s, 0.45 * s, M(trunk), verts=8)
    ball(x, y, z + 0.62 * s, 0.36 * s, M(leaf, 0.8), sub=1)
    ball(x + 0.18 * s, y - 0.1 * s, z + 0.5 * s, 0.24 * s, M(leaf, 0.8), sub=1)


def tree_cone(x, y, z, s=1.0, leaf="#3E9C5A", trunk="#7A4F33"):
    cyl(x, y, z, 0.06 * s, 0.25 * s, M(trunk), verts=8)
    cone(x, y, z + 0.2 * s, 0.32 * s, 0.55 * s, M(leaf, 0.8), verts=7)
    cone(x, y, z + 0.5 * s, 0.24 * s, 0.45 * s, M(leaf, 0.8), verts=7)


def house(x, y, z, w=0.7, d=0.55, h=0.5, wall="#FFF4E0", roof="#E2574C", rot=0.0, tilt=0.0):
    box(x, y, z, w, d, h, M(wall, 0.6), rot=rot, tilt=tilt)
    r = cone(x, y, z + h, max(w, d) * 0.78, 0.42, M(roof, 0.6), verts=4, rot=rot + math.pi / 4)
    r.rotation_euler[1] = tilt
    # 门和窗
    dx, dy = -math.sin(rot), -math.cos(rot)
    box(x + dx * (d / 2 + 0.005), y + dy * (d / 2 + 0.005), z, 0.14, 0.02, 0.26, M("#6B4226"), rot=rot, tilt=tilt)


def flag(x, y, z, h=1.1):
    cyl(x, y, z, 0.025, h, M("#DDDDDD", 0.3), verts=8)
    box(x + 0.17, y, z + h - 0.24, 0.32, 0.02, 0.2, M("#E23B2E", 0.6, emit=0.15))


def island(x, y, R, grass, sand="#F4DFA8", sx=1.0, sy=0.85, rot=0.0):
    cyl(x, y, -0.25, R * 1.12, 0.36, M(sand, 0.9), verts=48, sx=sx, sy=sy, bevel=0.07, smooth=True, rot=rot)
    cyl(x, y, -0.05, R, 0.36, M(grass, 0.85), verts=48, sx=sx, sy=sy, bevel=0.1, smooth=True, rot=rot)
    # 浪花圈
    bpy.ops.mesh.primitive_torus_add(major_radius=R * 1.2, minor_radius=0.045, location=(x, y, 0.0))
    t = bpy.context.active_object
    t.scale = (sx, sy, 0.25)
    t.rotation_euler[2] = rot
    put(t, M("#FFFFFF", 0.4, emit=0.4), smooth=True)
    return 0.31  # 岛面高度


# ---------- 场景 ----------
ISL = [  # (单元, x, y, 半径)
    (1, -8.0, -3.4, 1.75), (2, -3.3, -4.3, 1.7), (3, 1.5, -3.7, 1.7), (4, 6.2, -4.2, 1.6),
    (5, 8.4, 1.0, 1.55), (6, 3.8, 2.5, 1.8), (7, -1.2, 2.0, 1.7), (8, -6.2, 2.7, 1.6),
]

# 海面
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0))
sea = bpy.context.active_object
sea.scale = (70, 50, 1)
m = bpy.data.materials.new("sea")
m.use_nodes = True
nt = m.node_tree
b = nt.nodes["Principled BSDF"]
b.inputs["Roughness"].default_value = 0.25
tc = nt.nodes.new("ShaderNodeTexCoord")
gr = nt.nodes.new("ShaderNodeTexGradient")
gr.gradient_type = "SPHERICAL"
mp = nt.nodes.new("ShaderNodeMapping")
mp.inputs["Scale"].default_value = (1.7, 2.3, 1)
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = (*lin("#2F7FB0"), 1)
ramp.color_ramp.elements[1].color = (*lin("#7CCFD8"), 1)
ramp.color_ramp.elements[0].position = 0.15
ramp.color_ramp.elements[1].position = 0.62
nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
nt.links.new(mp.outputs["Vector"], gr.inputs["Vector"])
nt.links.new(gr.outputs["Fac"], ramp.inputs["Fac"])
nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
noise = nt.nodes.new("ShaderNodeTexNoise")
noise.inputs["Scale"].default_value = 2.2
bump = nt.nodes.new("ShaderNodeBump")
bump.inputs["Strength"].default_value = 0.08
nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
sea.data.materials.append(m)

GRASS_X = {1: "#8FD16A", 2: "#B9C96A", 3: "#A9CF86", 4: "#93CF6A", 5: "#7FB8A0", 6: "#9FCB78", 7: "#E9D9A8", 8: "#A6C77A"}
GRASS = {1: "#86C96A", 2: "#C9B45A", 3: "#B7D98C", 4: "#9DBB6A", 5: "#7DC35E", 6: "#78C27A", 7: "#4FA65A", 8: "#9FCB78"}
tops = {}
for (u, x, y, R) in ISL:
    tops[u] = island(x, y, R, (GRASS_X if VOL == "下" else GRASS)[u], rot=random.uniform(-0.4, 0.4))

def props_shang():
    # 1 学校生活：大青树 + 小学 + 国旗
    x, y, R = ISL[0][1:]
    z = tops[1]
    cyl(x - 0.6, y + 0.35, z, 0.16, 0.9, M("#7A4F33"), verts=10)
    for dx, dy, dz, r in ((0, 0, 1.15, 0.7), (0.45, -0.1, 0.95, 0.5), (-0.45, 0.1, 0.98, 0.5), (0, 0.3, 1.4, 0.45)):
        ball(x - 0.6 + dx, y + 0.35 + dy, z + dz, r, M("#2F8F4E", 0.85), sub=2)
    house(x + 0.45, y - 0.1, z, w=0.9, d=0.6, h=0.5, wall="#FFF6E6", roof="#E2574C", rot=0.15)
    flag(x + 1.1, y + 0.4, z)
    # 2 秋天：彩色秋树 + 落叶
    x, y, R = ISL[1][1:]
    z = tops[2]
    for (dx, dy, s, col) in ((-0.7, 0.3, 1.2, "#F0A33A"), (0.2, 0.55, 1.35, "#E2574C"), (0.8, -0.1, 1.0, "#F6C945"),
                             (-0.2, -0.45, 0.95, "#E8833A"), (0.75, 0.75, 0.8, "#F6C945")):
        tree_round(x + dx, y + dy, z, s, leaf=col)
    for i in range(26):
        a, rr = random.uniform(0, 6.28), random.uniform(0.2, R * 0.9)
        box(x + rr * math.cos(a), y + rr * math.sin(a) * 0.85, z, 0.09, 0.09, 0.015,
            M(random.choice(["#F0A33A", "#E2574C", "#F6C945"])), rot=random.uniform(0, 3))
    # 3 童话：城堡
    x, y, R = ISL[2][1:]
    z = tops[3]
    box(x, y + 0.1, z, 0.9, 0.7, 0.75, M("#F7EDF8", 0.6))
    for (dx, dy, h) in ((-0.55, -0.25, 1.15), (0.55, -0.25, 1.15), (-0.55, 0.45, 1.0), (0.55, 0.45, 1.0), (0, 0.1, 1.55)):
        cyl(x + dx, y + dy, z, 0.2 if dx else 0.24, h, M("#F7EDF8", 0.6), verts=16)
        cone(x + dx, y + dy, z + h, 0.27 if dx else 0.31, 0.55, M("#B07CD8", 0.5), verts=16)
    box(x, y - 0.26, z, 0.24, 0.02, 0.36, M("#8A5A3B"))
    for i in range(5):
        ball(x + random.uniform(-1.2, 1.2), y + random.uniform(-1.0, -0.6), z + 0.08, 0.09, M("#F49AC1", 0.6), sub=1)
    # 4 预测：总也倒不了的老屋（歪着的木屋）+ 小树
    x, y, R = ISL[3][1:]
    z = tops[4]
    house(x - 0.1, y + 0.1, z, w=1.0, d=0.75, h=0.7, wall="#B98A5E", roof="#6E4B3A", rot=-0.2, tilt=0.12)
    box(x - 0.38, y - 0.27, z + 0.35, 0.2, 0.02, 0.18, M("#2B2B2B"), rot=-0.2, tilt=0.12)
    tree_cone(x + 0.95, y + 0.3, z, 0.9)
    tree_cone(x - 1.0, y + 0.45, z, 0.75)
    # 5 观察：金色草地上的蒲公英
    x, y, R = ISL[4][1:]
    z = tops[5]
    for i in range(70):
        a, rr = random.uniform(0, 6.28), random.uniform(0.0, R * 0.92) ** 0.9
        px, py = x + rr * math.cos(a), y + rr * math.sin(a) * 0.82
        h = random.uniform(0.12, 0.3)
        cyl(px, py, z, 0.012, h, M("#5C9E3F"), verts=5)
        white = random.random() < 0.15
        ball(px, py, z + h + 0.05, 0.075 if white else 0.06, M("#FFFFFF" if white else "#FFD233", 0.6,
                                                            emit=0.0 if white else 0.12), sub=1)
    # 6 祖国山河：天门山（两座山夹着江）+ 帆船
    x, y, R = ISL[5][1:]
    z = tops[6]
    cone(x - 0.75, y + 0.2, z, 0.85, 1.7, M("#5E9E7E", 0.85), verts=7)
    cone(x - 0.95, y + 0.55, z, 0.6, 1.1, M("#7DB894", 0.85), verts=6)
    cone(x + 0.75, y + 0.25, z, 0.8, 1.55, M("#4E8E7A", 0.85), verts=7)
    cone(x + 1.0, y + 0.6, z, 0.55, 0.95, M("#7DB894", 0.85), verts=6)
    cyl(x, y - 0.3, z - 0.02, 0.32, 0.03, M("#5CC0D8", 0.2), verts=24, sx=0.8, sy=2.4)
    bx, by = x + 0.1, y - 2.3
    box(bx, by, 0.0, 0.55, 0.2, 0.1, M("#A0663F"))
    cone(bx + 0.05, by, 0.1, 0.2, 0.6, M("#FFFFFF", 0.5), verts=3)
    # 7 大自然：森林 + 小鸟
    x, y, R = ISL[6][1:]
    z = tops[7]
    for i in range(16):
        a, rr = random.uniform(0, 6.28), random.uniform(0.15, R * 0.85)
        tree_cone(x + rr * math.cos(a), y + rr * math.sin(a) * 0.8, z, random.uniform(0.7, 1.15),
                  leaf=random.choice(["#3E9C5A", "#2F7D4B", "#58B26A"]))
    ball(x + 0.2, y - 0.9, z + 1.3, 0.1, M("#F2B544", 0.5), sub=2, sx=1.4)
    # 8 美好品质：司马光砸缸（大缸 + 水花 + 石头）
    x, y, R = ISL[7][1:]
    z = tops[8]
    ball(x, y, z + 0.55, 0.55, M("#C8774A", 0.55), sub=3, sz=1.05, smooth=True)
    cyl(x, y, z + 1.0, 0.33, 0.2, M("#B5663D", 0.55), verts=24, smooth=True)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.36, minor_radius=0.06, location=(x, y, z + 1.2))
    put(bpy.context.active_object, M("#A85A33", 0.5), smooth=True)
    for i in range(12):
        a = random.uniform(-1.2, 1.2)
        ball(x + 0.55 * math.cos(a - 1.57), y + 0.55 * math.sin(a - 1.57), z + random.uniform(0.15, 0.6),
             random.uniform(0.05, 0.1), M("#9FE3F2", 0.1, emit=0.25), sub=2, smooth=True)
    for i in range(4):
        ball(x + random.uniform(-1.0, 1.0), y + random.uniform(-0.9, -0.5), z + 0.07, random.uniform(0.09, 0.15),
             M("#A9A9A0", 0.9), sub=1)
    tree_round(x + 1.0, y + 0.5, z, 0.9, leaf="#5DAE5C")



exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "blender_props_xia.py"), encoding="utf-8").read())
(props_xia if VOL == "下" else props_shang)()

# 岛与岛之间的石头小路
order = [ISL[i] for i in range(8)]
for (u1, x1, y1, r1), (u2, x2, y2, r2) in zip(order, order[1:]):
    d = math.hypot(x2 - x1, y2 - y1)
    ux, uy = (x2 - x1) / d, (y2 - y1) / d
    s = r1 * 1.2 + 0.25
    while s < d - r2 * 1.2 - 0.2:
        px, py = x1 + ux * s, y1 + uy * s
        wob = math.sin(s * 1.7) * 0.25
        cyl(px - uy * wob, py + ux * wob, -0.02, 0.16, 0.08, M("#EBDDBB", 0.9), verts=12, sx=1.2)
        s += 0.5

# 云朵
for (cx, cy, cz, s) in ((-11.5, 7.5, 3.2, 1.2), (11, 7.0, 3.6, 1.0), (0.5, 9.5, 4.0, 0.9), (-12.5, -1.0, 2.8, 0.8)):
    for (dx, dy, dz, r) in ((0, 0, 0, 0.7), (0.7, 0.1, -0.1, 0.55), (-0.7, 0.05, -0.15, 0.5), (0.25, 0.2, 0.35, 0.5)):
        cl = ball(cx + dx * s, cy + dy * s, cz + dz * s, r * s, M("#FFFFFF", 0.9, emit=0.6), sub=3, smooth=True)
        cl.visible_shadow = False

# ---------- 灯光、相机 ----------
bpy.ops.object.light_add(type="SUN", location=(0, 0, 20))
sun = bpy.context.active_object
sun.data.energy = 3.6
sun.data.angle = math.radians(8)
sun.data.color = (1.0, 0.95, 0.86)
sun.rotation_euler = (math.radians(48), math.radians(-20), math.radians(-35))
world = bpy.data.worlds.new("w")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (*lin("#BFE6F5"), 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.1

bpy.ops.object.camera_add(location=(0, -19.5, 17.5))
cam = bpy.context.active_object
cam.data.lens = 40
bpy.ops.object.empty_add(location=(0, -0.6, 0))
tgt = bpy.context.active_object
c = cam.constraints.new("TRACK_TO")
c.target = tgt
c.track_axis = "TRACK_NEGATIVE_Z"
c.up_axis = "UP_Y"
scene.camera = cam

scene.render.engine = "CYCLES"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.film_transparent = False
scene.view_settings.view_transform = "Standard"
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for dt in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = dt
            prefs.get_devices()
            devs = [d for d in prefs.devices if d.type == dt]
            if devs:
                for d in prefs.devices:
                    d.use = d.type == dt
                scene.cycles.device = "GPU"
                print("GPU:", dt, [d.name for d in devs])
                break
        except Exception as e:  # noqa
            print("no", dt, e)
except Exception as e:  # noqa
    print("GPU setup failed", e)

bpy.context.view_layer.update()
os.makedirs(OUT, exist_ok=True)
spots = []
for (u, x, y, R) in ISL:
    p = world_to_camera_view(scene, cam, Vector((x, y, 0.9)))
    e = world_to_camera_view(scene, cam, Vector((x + R, y, 0.3)))
    spots.append(dict(n=u, x=round(p.x, 4), y=round(1 - p.y, 4), r=round(abs(e.x - p.x), 4)))
with open(os.path.join(OUT, "map_spots.json"), "w") as f:
    json.dump(spots, f)
scene.render.filepath = os.path.join(OUT, "map.png")
bpy.ops.render.render(write_still=True)
print("DONE", spots)
