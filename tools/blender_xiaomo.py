"""Blender：3D 小墨（一滴墨水，头顶一片小叶子）四种表情 -> PNG（透明底）
用法: blender -b --factory-startup -t 2 -P tools/blender_xiaomo.py -- <输出目录> [分辨率] [采样数]
为了不影响别的程序：只用 CPU 渲染，线程数由 -t 控制。
坐标：Z 向上，小墨面朝 -Y（相机在 -Y 方向）。
"""
import math
import os
import sys

import bmesh
import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bkit import M, ball, box, capsule, cut, frame, join, lin, reset, torus  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:]
OUT = argv[0]
RES = int(argv[1]) if len(argv) > 1 else 640
SAMPLES = int(argv[2]) if len(argv) > 2 else 48
os.makedirs(OUT, exist_ok=True)


def principled(name, base, rough=0.35, coat=0.0, sss=0.0, emit=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*lin(base), 1)
    b.inputs["Roughness"].default_value = rough
    for k, v in (("Coat Weight", coat), ("Coat Roughness", 0.12), ("Subsurface Weight", sss), ("Specular IOR Level", 0.55)):
        if k in b.inputs:
            b.inputs[k].default_value = v
    if sss and "Subsurface Radius" in b.inputs:
        b.inputs["Subsurface Radius"].default_value = (0.3, 0.4, 1.0)
    if emit:
        b.inputs["Emission Color"].default_value = (*lin(base), 1)
        b.inputs["Emission Strength"].default_value = emit
    return m


INK = WHITE = PUPIL = SHINE = BLUSH = LIP = TONGUE = LEAF = None


def make_materials():
    """reset() 会清空场景里的材质，所以每次 reset 之后重新建。"""
    global INK, WHITE, PUPIL, SHINE, BLUSH, LIP, TONGUE, LEAF
    INK = principled("ink", "#2E3A9E", 0.32, coat=0.45, sss=0.05)
    WHITE = principled("white", "#FFFFFF", 0.4)
    PUPIL = principled("pupil", "#15152A", 0.25, coat=0.5)
    SHINE = principled("shine", "#FFFFFF", 0.1, emit=3.0)
    BLUSH = principled("blush", "#FF7FA6", 0.6)
    LIP = principled("lip", "#6E2232", 0.4)
    TONGUE = principled("tongue", "#E8606A", 0.45)
    LEAF = principled("leaf", "#4DB86E", 0.4, coat=0.3)


def drop():
    """一滴墨：球的上半部分往上拉成尖，底部圆润。"""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=40, radius=1.0, location=(0, 0, 0))
    o = bpy.context.active_object
    bm = bmesh.new()
    bm.from_mesh(o.data)
    for v in bm.verts:
        z = v.co.z
        if z > 0:
            k = (1 - z) ** 0.85            # 越往上越细
            v.co.x *= 0.15 + 0.85 * k
            v.co.y *= 0.15 + 0.85 * k
            v.co.z = z * 1.55
        else:
            v.co.z = z * 0.92               # 底部稍微扁一点，像坐着
    bm.to_mesh(o.data)
    bm.free()
    for p in o.data.polygons:
        p.use_smooth = True
    o.data.materials.append(INK)
    s = o.modifiers.new("sub", "SUBSURF")
    s.levels = s.render_levels = 1
    o.name = "body"
    return o


def face(mood):
    parts = []
    look = (-0.03, 0) if mood == "think" else (0.0, 0.0)
    up = 0.04 if mood == "think" else 0.0
    for sx in (-1, 1):
        x = sx * 0.34
        eye = ball((x, -0.84, 0.2), 0.25, WHITE, s=(1.0, 0.5, 1.22 if mood != "wow" else 1.4), seg=32, rings=16)
        pu = ball((x + look[0] + sx * 0.015, -1.0, 0.17 + up), 0.135, PUPIL, s=(1, 0.55, 1.15), seg=24, rings=12)
        sh = ball((x + 0.055 + look[0], -1.07, 0.25 + up), 0.045, SHINE, seg=12, rings=8)
        bl = ball((sx * 0.6, -0.76, -0.1), 0.13, BLUSH, s=(1.2, 0.35, 0.7), seg=20, rings=10)
        parts += [eye, pu, sh, bl]
    if mood in ("happy", "cheer"):
        r = 0.16 if mood == "happy" else 0.2
        t = torus((0, -0.93, -0.16), r, 0.035 if mood == "happy" else 0.04, LIP, rot=(math.pi / 2, 0, 0), maj=40, mn=10)
        cutter = box((0, -0.93, -0.16 + 0.5), (1, 1, 1), WHITE)
        parts.append(cut(t, cutter))
        if mood == "cheer":
            m = ball((0, -0.9, -0.2), 0.17, TONGUE, s=(1.05, 0.4, 0.62), seg=24, rings=12)
            cutter = box((0, -0.9, -0.2 + 0.5), (1, 1, 1), WHITE)
            parts.append(cut(m, cutter))
    elif mood == "wow":
        parts.append(ball((0, -0.92, -0.2), 0.09, LIP, s=(1, 0.5, 1.25), seg=24, rings=12))
    else:  # think：嘴巴抿成一条小斜线
        parts.append(capsule((-0.07, -0.95, -0.2), (0.09, -0.95, -0.17), 0.028, LIP))
    return parts


def leaf():
    stem = capsule((0, 0, 1.45), (0.02, 0, 1.62), 0.025, LEAF)
    lf = ball((0.16, 0, 1.68), 0.17, LEAF, s=(1.0, 0.25, 0.48), seg=24, rings=12)
    lf.rotation_euler = (0, -0.5, 0)
    return [stem, lf]


def arms(mood):
    """胖乎乎的小短手：圆柱 + 圆头，贴着身体。"""
    if mood == "cheer":
        return [capsule((sx * 0.8, -0.15, 0.0), (sx * 1.08, -0.25, 0.42), 0.12, INK) for sx in (-1, 1)]
    if mood == "think":
        return [capsule((0.7, -0.35, -0.3), (0.36, -0.88, -0.42), 0.11, INK)]   # 手托着下巴
    return [capsule((sx * 0.84, -0.2, -0.28), (sx * 1.02, -0.3, -0.52), 0.11, INK) for sx in (-1, 1)]


def scene_setup():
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
    bg = w.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (*lin("#FFF4E6"), 1)
    bg.inputs["Strength"].default_value = 0.45
    # 主光（左上前）、补光（右前）、轮廓光（后上）
    for loc, rot, e, size in (((-3, -4, 4), (55, 0, -35), 420, 5), ((4, -3, 1.5), (75, 0, 55), 140, 4), ((0, 3, 3.5), (-55, 0, 0), 320, 3)):
        bpy.ops.object.light_add(type="AREA", location=loc)
        L = bpy.context.active_object
        L.data.energy, L.data.size = e, size
        L.rotation_euler = tuple(math.radians(a) for a in rot)
    bpy.ops.object.camera_add()
    cam = bpy.context.active_object
    sc.camera = cam
    return cam


for mood in ("happy", "cheer", "think", "wow"):
    reset()
    make_materials()
    cam = scene_setup()
    objs = [drop()] + face(mood) + leaf() + arms(mood)
    frame(cam, objs, pad=1.08, elev=12, azim=-18, lens=70)
    bpy.context.scene.render.filepath = os.path.join(OUT, f"{mood}.png")
    bpy.ops.render.render(write_still=True)
    print("rendered", mood, flush=True)
