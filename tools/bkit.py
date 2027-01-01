"""Blender 建模小工具箱（被各个 blender_*.py 脚本 import）"""
import math
import os

import bpy
from mathutils import Vector


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def lin(hx):
    hx = hx.lstrip("#")
    c = [int(hx[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


_M = {}


def M(hx, rough=0.55, metal=0.0, emit=0.0, alpha=1.0, name=None):
    key = (hx, rough, metal, emit, alpha, name)
    if key in _M:
        return _M[key]
    m = bpy.data.materials.new(name or f"m{hx}")
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*lin(hx), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*lin(hx), 1)
        b.inputs["Emission Strength"].default_value = emit
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
        m.blend_method = "BLEND" if hasattr(m, "blend_method") else None
    _M[key] = m
    return m


def _fin(o, mat, smooth=True, bevel=0.0, sub=0):
    o.data.materials.clear()
    o.data.materials.append(mat)
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
    if bevel:
        b = o.modifiers.new("bev", "BEVEL")
        b.width, b.segments, b.limit_method = bevel, 3, "ANGLE"
    if sub:
        s = o.modifiers.new("sub", "SUBSURF")
        s.levels = s.render_levels = sub
    return o


def ball(loc, r, mat, s=(1, 1, 1), seg=24, rings=14, smooth=True):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=r, location=loc)
    o = bpy.context.active_object
    o.scale = s
    return _fin(o, mat, smooth)


def cyl(loc, r, depth, mat, s=(1, 1, 1), v=24, rot=(0, 0, 0), bevel=0.0, smooth=True, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=depth, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.scale = s
    return _fin(o, mat, smooth, bevel)


def cone(loc, r, depth, mat, v=24, rot=(0, 0, 0), r2=0.0, smooth=False):
    return cyl(loc, r, depth, mat, v=v, rot=rot, smooth=smooth, r2=r2)


def box(loc, size, mat, rot=(0, 0, 0), bevel=0.0, smooth=False):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.scale = size
    return _fin(o, mat, smooth or bevel > 0, bevel)


def torus(loc, R, r, mat, rot=(0, 0, 0), s=(1, 1, 1), maj=32, mn=12):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=maj, minor_segments=mn)
    o = bpy.context.active_object
    o.scale = s
    return _fin(o, mat, True)


def capsule(a, b, r, mat, v=16):
    """两点之间的圆柱 + 两端半球（胳膊、腿）"""
    a, b = Vector(a), Vector(b)
    d = b - a
    mid = (a + b) / 2
    o = cyl(mid, r, d.length, mat, v=v)
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = d.to_track_quat("Z", "Y")
    e1 = ball(a, r, mat, seg=v, rings=8)
    e2 = ball(b, r, mat, seg=v, rings=8)
    return join([o, e1, e2])


def text(body, loc, size, mat, font=None, extrude=0.08, rot=(math.pi / 2, 0, 0), bevel=0.012):
    bpy.ops.object.text_add(location=loc, rotation=rot)
    t = bpy.context.active_object
    t.data.body = body
    if font:
        t.data.font = bpy.data.fonts.load(font) if isinstance(font, str) else font
    t.data.size, t.data.extrude, t.data.bevel_depth, t.data.bevel_resolution = size, extrude, bevel, 2
    t.data.align_x, t.data.align_y = "CENTER", "CENTER"
    t.data.materials.append(mat)
    bpy.ops.object.convert(target="MESH")
    return bpy.context.active_object


def apply_mods(o):
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers):
        try:
            bpy.ops.object.modifier_apply(modifier=m.name)
        except Exception:
            o.modifiers.remove(m)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)


def join(objs, name=None):
    objs = [o for o in objs if o]
    for o in objs:
        apply_mods(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    o = bpy.context.active_object
    if name:
        o.name = name
        o.data.name = name
    return o


def cut(o, cutter):
    """布尔差集：从 o 里挖掉 cutter"""
    m = o.modifiers.new("cut", "BOOLEAN")
    m.object, m.operation = cutter, "DIFFERENCE"
    apply_mods(o)
    bpy.data.objects.remove(cutter, do_unlink=True)
    return o


def export_glb(path, objs):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.hide_set(False)
        o.select_set(True)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True, export_apply=True,
                              export_yup=True, export_normals=True, export_texcoords=False, export_materials="EXPORT")
    return os.path.getsize(path)


def setup_render(res=(256, 256), samples=24, transparent=True):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.film_transparent = transparent
    sc.view_settings.view_transform = "Standard"
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    try:
        pr = bpy.context.preferences.addons["cycles"].preferences
        pr.compute_device_type = "OPTIX"
        pr.get_devices()
        for d in pr.devices:
            d.use = d.type == "OPTIX"
        sc.cycles.device = "GPU"
    except Exception as e:  # noqa
        print("GPU setup failed", e)
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (*lin("#FFF8EC"), 1)
    bg.inputs["Strength"].default_value = 0.9
    bpy.ops.object.light_add(type="SUN", location=(3, -4, 8))
    sun = bpy.context.active_object
    sun.data.energy, sun.data.angle = 3.2, math.radians(12)
    sun.rotation_euler = (math.radians(40), math.radians(15), math.radians(-30))
    bpy.ops.object.light_add(type="AREA", location=(-3, -3, 3))
    fill = bpy.context.active_object
    fill.data.energy, fill.data.size = 120, 4
    fill.rotation_euler = (math.radians(60), 0, math.radians(-45))
    bpy.ops.object.camera_add(location=(0, -6, 2))
    cam = bpy.context.active_object
    sc.camera = cam
    return cam


def frame(cam, objs, pad=1.15, elev=18, azim=-28, lens=60):
    """让相机正好框住 objs（3/4 前视角）"""
    pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    ctr, rad = (lo + hi) / 2, (hi - lo).length / 2
    cam.data.lens = lens
    fov = 2 * math.atan(18 / lens)
    dist = rad * pad / math.sin(fov / 2)
    e, a = math.radians(elev), math.radians(azim)
    cam.location = ctr + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * dist
    d = ctr - cam.location
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def render_to(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
