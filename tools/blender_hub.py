"""Blender：首页"三座学科岛"（语 / 数 / 英，立体文字用霞鹜文楷）。
用法: blender -b -P blender_hub.py -- <输出目录> <采样数> <字体ttf>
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
OUT, SAMPLES, FONT = argv[0], int(argv[1]), argv[2]
random.seed(5)
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
scene = bpy.context.scene


def lin(hx):
    c = [int(hx.lstrip("#")[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


_m = {}


def M(hx, rough=0.6, emit=0.0):
    if (hx, rough, emit) in _m:
        return _m[(hx, rough, emit)]
    m = bpy.data.materials.new(hx)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*lin(hx), 1)
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*lin(hx), 1)
        b.inputs["Emission Strength"].default_value = emit
    _m[(hx, rough, emit)] = m
    return m


def put(o, m, smooth=False):
    o.data.materials.clear()
    o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
    return o


def cyl(x, y, z, r, d, m, v=32, sx=1, sy=1, bevel=0.0, smooth=False, rot=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=d, location=(x, y, z + d / 2))
    o = bpy.context.active_object
    o.scale = (sx, sy, 1)
    o.rotation_euler[2] = rot
    if bevel:
        bm = o.modifiers.new("b", "BEVEL")
        bm.width, bm.segments, bm.limit_method = bevel, 4, "ANGLE"
    return put(o, m, smooth)


def ball(x, y, z, r, m, sub=3, sx=1, sy=1, sz=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=(x, y, z))
    o = bpy.context.active_object
    o.scale = (sx, sy, sz)
    return put(o, m, True)


def box(x, y, z, w, d, h, m, rot=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + h / 2))
    o = bpy.context.active_object
    o.scale = (w, d, h)
    o.rotation_euler[2] = rot
    bm = o.modifiers.new("b", "BEVEL")
    bm.width, bm.segments = min(w, d, h) * 0.12, 3
    return put(o, m)


def txt(body, x, y, z, size, m, font=None, ext=0.16):
    bpy.ops.object.text_add(location=(x, y, z))
    t = bpy.context.active_object
    t.data.body = body
    if font:
        t.data.font = font
    t.data.size, t.data.extrude, t.data.bevel_depth, t.data.bevel_resolution = size, ext, 0.02, 2
    t.data.align_x, t.data.align_y = "CENTER", "BOTTOM"
    t.rotation_euler = (math.pi / 2, 0, 0)
    t.data.materials.append(m)
    return t


def island(x, y, R, grass):
    cyl(x, y, -0.25, R * 1.12, 0.36, M("#F4DFA8", 0.9), v=56, sy=0.82, bevel=0.07, smooth=True)
    cyl(x, y, -0.05, R, 0.36, M(grass, 0.85), v=56, sy=0.82, bevel=0.1, smooth=True)
    bpy.ops.mesh.primitive_torus_add(major_radius=R * 1.2, minor_radius=0.05, location=(x, y, 0.0))
    t = bpy.context.active_object
    t.scale = (1, 0.82, 0.25)
    put(t, M("#FFFFFF", 0.4, 0.4), True)
    return 0.31


# 海
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0))
sea = bpy.context.active_object
sea.scale = (80, 50, 1)
m = bpy.data.materials.new("sea")
m.use_nodes = True
nt = m.node_tree
bs = nt.nodes["Principled BSDF"]
bs.inputs["Roughness"].default_value = 0.25
tc, gr, mp, rp = (nt.nodes.new(n) for n in ("ShaderNodeTexCoord", "ShaderNodeTexGradient", "ShaderNodeMapping", "ShaderNodeValToRGB"))
gr.gradient_type = "SPHERICAL"
mp.inputs["Scale"].default_value = (1.5, 2.4, 1)
rp.color_ramp.elements[0].color, rp.color_ramp.elements[0].position = (*lin("#2F7FB0"), 1), 0.15
rp.color_ramp.elements[1].color, rp.color_ramp.elements[1].position = (*lin("#7CCFD8"), 1), 0.62
nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
nt.links.new(mp.outputs["Vector"], gr.inputs["Vector"])
nt.links.new(gr.outputs["Fac"], rp.inputs["Fac"])
nt.links.new(rp.outputs["Color"], bs.inputs["Base Color"])
sea.data.materials.append(m)

kai = bpy.data.fonts.load(FONT)
ISL = [("语", -7.2, "#9AD37A", "#2FA58A"), ("数", 0.0, "#8FD0A8", "#3D8FD1"), ("英", 7.2, "#B9D86A", "#E5872E")]
R = 2.6
for ch, x, grass, col in ISL:
    z = island(x, 0, R, grass)
    txt(ch, x - 0.45, 0.55, z, 2.5, M(col, 0.35), kai, 0.22)
# 语：书堆 + 笔筒
x = -7.2
for i, (c, r) in enumerate((("#E05A47", 0.1), ("#F2B135", -0.15), ("#3D8FD1", 0.05))):
    box(x + 1.35, -0.55, 0.31 + i * 0.2, 0.95, 0.7, 0.19, M(c, 0.5), rot=r)
cyl(x + 1.55, 0.55, 0.31, 0.22, 0.45, M("#8A5A3B", 0.6), v=20)
for dx in (-0.06, 0.07):
    cyl(x + 1.55 + dx, 0.55, 0.6, 0.035, 0.85, M("#5B3A22", 0.5), v=8)
    bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.07, depth=0.2, location=(x + 1.55 + dx, 0.55, 1.55))
    put(bpy.context.active_object, M("#1E1E1E", 0.6))
# 数：计数块（十个一排、一个面）+ 彩色小方块
x = 0.0
for i in range(3):
    for j in range(3):
        box(x + 1.0 + i * 0.27, -0.75 + j * 0.27, 0.31, 0.25, 0.25, 0.25, M("#3D8FD1", 0.4))
for k in range(5):
    box(x + 1.95, 0.35, 0.31 + k * 0.26, 0.25, 0.25, 0.25, M("#F2B135", 0.4))
for (dx, dy, c) in ((-1.6, -0.9, "#E05A47"), (-1.3, -1.2, "#2FA58A"), (1.6, -1.25, "#8E6BCF")):
    box(x + dx, dy, 0.31, 0.32, 0.32, 0.32, M(c, 0.4), rot=random.uniform(0, 1))
# 英：A B C 字母块 + 地球仪
x = 7.2
for i, (L, c) in enumerate((("A", "#E05A47"), ("B", "#3D8FD1"), ("C", "#2FA58A"))):
    box(x - 1.0 + i * 0.7, -1.15, 0.31, 0.55, 0.55, 0.55, M("#FFF6E6", 0.6))
    txt(L, x - 1.0 + i * 0.7, -1.44, 0.4, 0.42, M(c, 0.4), None, 0.05)
cyl(x + 1.65, 0.5, 0.31, 0.3, 0.08, M("#8A5A3B", 0.5), v=24)
cyl(x + 1.65, 0.5, 0.39, 0.04, 0.5, M("#8A5A3B", 0.5), v=8)
ball(x + 1.65, 0.5, 1.35, 0.55, M("#4F9BD8", 0.35))
for (a, b2, s) in ((0.3, 0.2, 0.28), (-0.5, 0.5, 0.22), (1.6, -0.3, 0.25), (2.6, 0.6, 0.2)):
    ball(x + 1.65 + 0.5 * math.cos(a) * math.cos(b2), 0.5 + 0.5 * math.sin(a) * math.cos(b2), 1.35 + 0.5 * math.sin(b2), s, M("#7CC36E", 0.6), sub=2, sz=0.45)
# 云
for (cx, cy, cz, s) in ((-12, 8, 3.5, 1.2), (12.5, 7.5, 3.8, 1.0), (0.5, 10, 4.2, 0.9)):
    for (dx, dy, dz, r) in ((0, 0, 0, 0.7), (0.7, 0.1, -0.1, 0.55), (-0.7, 0.05, -0.15, 0.5), (0.25, 0.2, 0.35, 0.5)):
        c = ball(cx + dx * s, cy + dy * s, cz + dz * s, r * s, M("#FFFFFF", 0.9, 0.6))
        c.visible_shadow = False

bpy.ops.object.light_add(type="SUN", location=(0, 0, 20))
sun = bpy.context.active_object
sun.data.energy, sun.data.angle, sun.data.color = 3.6, math.radians(8), (1.0, 0.95, 0.86)
sun.rotation_euler = (math.radians(48), math.radians(-20), math.radians(-35))
w = bpy.data.worlds.new("w")
scene.world = w
w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = (*lin("#BFE6F5"), 1)
bpy.ops.object.camera_add(location=(0, -19.5, 10.8))
cam = bpy.context.active_object
cam.data.lens = 33
bpy.ops.object.empty_add(location=(0, 0.4, 1.0))
tr = cam.constraints.new("TRACK_TO")
tr.target, tr.track_axis, tr.up_axis = bpy.context.active_object, "TRACK_NEGATIVE_Z", "UP_Y"
scene.camera = cam
scene.render.engine = "CYCLES"
scene.cycles.samples, scene.cycles.use_denoising = SAMPLES, True
scene.render.resolution_x, scene.render.resolution_y = 1920, 820
scene.view_settings.view_transform = "Standard"
try:
    pr = bpy.context.preferences.addons["cycles"].preferences
    pr.compute_device_type = "OPTIX"
    pr.get_devices()
    for d in pr.devices:
        d.use = d.type == "OPTIX"
    scene.cycles.device = "GPU"
except Exception as e:  # noqa
    print("GPU setup failed", e)
bpy.context.view_layer.update()
spots = []
for ch, x, _, _ in ISL:
    p = world_to_camera_view(scene, cam, Vector((x, 0, 1.2)))
    e = world_to_camera_view(scene, cam, Vector((x + R, 0, 0.3)))
    spots.append(dict(k=ch, x=round(p.x, 4), y=round(1 - p.y, 4), r=round(abs(e.x - p.x), 4)))
os.makedirs(OUT, exist_ok=True)
json.dump(spots, open(os.path.join(OUT, "hub_spots.json"), "w"), ensure_ascii=False)
scene.render.filepath = os.path.join(OUT, "hub.png")
bpy.ops.render.render(write_still=True)
print("DONE", spots)
