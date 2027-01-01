"""Blender：闯关用的小道具 -> PNG（透明底）：宝箱（关着、打开）、奖杯、星星。
用法: blender -b --factory-startup -t 2 -P tools/blender_props.py -- <输出目录> [分辨率] [采样数]
只用 CPU 渲染。
"""
import math
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bkit import box, cut, cyl, frame, join, lin, reset, torus  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:]
OUT = argv[0]
RES = int(argv[1]) if len(argv) > 1 else 384
SAMPLES = int(argv[2]) if len(argv) > 2 else 40
os.makedirs(OUT, exist_ok=True)


def mat(name, base, rough=0.4, metal=0.0, coat=0.0, emit=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*lin(base), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
    if emit:
        b.inputs["Emission Color"].default_value = (*lin(base), 1)
        b.inputs["Emission Strength"].default_value = emit
    return m


def setup():
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = SAMPLES
    sc.cycles.use_denoising = True
    sc.render.resolution_x = sc.render.resolution_y = RES
    sc.render.film_transparent = True
    sc.view_settings.view_transform = "Standard"
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (*lin("#FFF4E6"), 1)
    w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.55
    for loc, rot, e, size in (((-3, -4, 4), (55, 0, -35), 520, 5), ((4, -3, 1.5), (75, 0, 55), 160, 4), ((0, 3, 3.5), (-55, 0, 0), 300, 3)):
        bpy.ops.object.light_add(type="AREA", location=loc)
        L = bpy.context.active_object
        L.data.energy, L.data.size = e, size
        L.rotation_euler = tuple(math.radians(a) for a in rot)
    bpy.ops.object.camera_add()
    cam = bpy.context.active_object
    sc.camera = cam
    return cam


def render(name, objs, elev=22, azim=-30):
    cam = bpy.context.scene.camera
    frame(cam, objs, pad=1.1, elev=elev, azim=azim, lens=60)
    bpy.context.scene.render.filepath = os.path.join(OUT, name + ".png")
    bpy.ops.render.render(write_still=True)
    print("rendered", name, flush=True)


def half_cyl(x0, x1, r, material, name):
    """沿 x 方向的半个圆柱（只要 z>=0 的上半边），后沿在 y=0，前沿在 y=-2r。用 bmesh 直接拼，不用布尔运算。"""
    import bmesh
    bm = bmesh.new()
    n = 32
    ring0, ring1 = [], []
    for i in range(n + 1):
        a = math.pi * i / n                       # 0..180 度：从后沿 (y=0) 经过顶部到前沿 (y=-2r)
        y = -r + r * math.cos(a); z = r * math.sin(a)
        ring0.append(bm.verts.new((x0, y, z))); ring1.append(bm.verts.new((x1, y, z)))
    for i in range(n):
        bm.faces.new((ring0[i], ring0[i + 1], ring1[i + 1], ring1[i]))
    bm.faces.new(list(reversed(ring0))); bm.faces.new(ring1)    # 两头的半圆盖
    bm.faces.new((ring0[0], ring1[0], ring1[-1], ring0[-1]))     # 底面
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(material)
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def half_lid(material, gold):
    """半圆柱的箱盖（加两条金边），合页（后沿）在原点。"""
    parts = [half_cyl(-0.71, 0.71, 0.45, material, "lid")]
    parts += [half_cyl(x - 0.06, x + 0.06, 0.47, gold, f"band{x}") for x in (-0.55, 0.55)]
    for p in parts[1:]:
        p.data.transform(__import__("mathutils").Matrix.Translation((0, 0.02, -0.0)))
    return parts


def chest(open_lid):
    reset()
    setup()
    wood = mat("wood", "#7A3E18", 0.55, coat=0.25)
    wood2 = mat("wood2", "#5E2F12", 0.6, coat=0.2)
    gold = mat("gold", "#F2C14E", 0.25, metal=1.0)
    glow = mat("glow", "#FFE27A", 0.3, emit=6.0)
    objs = [box((0, 0, 0.35), (1.4, 0.9, 0.7), wood, bevel=0.06)]
    objs += [box((x, 0, 0.35), (0.12, 0.94, 0.74), gold, bevel=0.02) for x in (-0.55, 0.55)]
    objs.append(box((0, -0.47, 0.5), (0.22, 0.06, 0.28), gold, bevel=0.03))          # 锁扣
    for part in half_lid(wood2, gold):
        part.location = (0, 0.45, 0.7)
        if open_lid:
            part.rotation_euler = (math.radians(-108), 0, 0)                        # 绕后沿往后翻开
        objs.append(part)
    if open_lid:
        objs.append(box((0, 0, 0.72), (1.25, 0.78, 0.04), glow))                       # 宝箱里金光闪闪
        for i, (x, y) in enumerate(((-0.3, -0.12), (0.26, 0.04), (0.0, 0.16), (-0.1, -0.02))):
            objs.append(cyl((x, y, 0.77 + i * 0.045), 0.15, 0.05, gold, v=32))         # 金币
    render("chest_open" if open_lid else "chest", objs)


def trophy():
    reset()
    setup()
    gold = mat("gold", "#F2C14E", 0.2, metal=1.0)
    base = mat("base", "#3442A8", 0.35, coat=0.5)
    objs = [box((0, 0, 0.12), (0.9, 0.9, 0.24), base, bevel=0.05), cyl((0, 0, 0.3), 0.18, 0.18, gold, v=32),
            cyl((0, 0, 0.55), 0.06, 0.4, gold, v=24), cyl((0, 0, 1.05), 0.48, 0.7, gold, v=48, r2=0.25)]
    objs[-1].rotation_euler = (math.pi, 0, 0)
    objs += [torus((sx * 0.5, 0, 1.15), 0.18, 0.05, gold, rot=(math.pi / 2, 0, 0)) for sx in (-1, 1)]
    render("trophy", objs, elev=15)


def star():
    reset()
    setup()
    gold = mat("gold", "#FFC94A", 0.25, metal=0.6, coat=0.6)
    import bmesh
    bm = bmesh.new()
    pts = []
    for i in range(10):
        r = 1.0 if i % 2 == 0 else 0.45
        a = math.pi / 2 + i * math.pi / 5
        pts.append(bm.verts.new((r * math.cos(a), 0, r * math.sin(a))))
    f = bm.faces.new(pts)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in ext["geom"] if isinstance(e, bmesh.types.BMVert)]:
        v.co.y += 0.3
    me = bpy.data.meshes.new("star")
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new("star", me)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(gold)
    b = o.modifiers.new("bev", "BEVEL")
    b.width, b.segments = 0.06, 3
    render("star", [o], elev=10, azim=-20)


ONLY = set(argv[3].split(",")) if len(argv) > 3 else None
for name, fn in (("chest", lambda: chest(False)), ("chest_open", lambda: chest(True)), ("trophy", trophy), ("star", star)):
    if ONLY is None or name in ONLY:
        fn()
