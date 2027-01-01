"""Blender：英语"3D 小屋"用的玩具（透明底 PNG），给 App 的 ui/english/ToyRoom.kt。
  颜料罐 10 色（外研 Unit 2）、数字气球 1～10（Unit 3）、文具 7 样（Unit 4）、家人 8 位（Unit 6）、
  教室（Unit 5：背景 + 球、书、小汽车、书包，以及每个位置在画面上的坐标 room.json）。
用法: blender -b --factory-startup -t 2 -P tools/blender_toys.py -- <输出目录> [分辨率] [采样数] [只渲染这些，逗号分隔]
只用 CPU，按 tools/ 下其他 blender_*.py 的规矩用 systemd-run 限内存跑。
"""
import json
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bkit  # noqa: E402
from bkit import M, ball, box, capsule, cone, cyl, frame, join, render_to, reset, setup_render, text, torus  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:]
OUT = argv[0]
RES = int(argv[1]) if len(argv) > 1 else 320
SAMPLES = int(argv[2]) if len(argv) > 2 else 32
ONLY = set(argv[3].split(",")) if len(argv) > 3 and argv[3] else None
os.makedirs(OUT, exist_ok=True)

COLORS = {"red": "#E2574C", "orange": "#F28C28", "yellow": "#F7D34A", "green": "#3FAE49", "blue": "#3D8FD1",
          "purple": "#8E6BCF", "pink": "#F49AA8", "brown": "#8B5A2B", "black": "#2B2B2B", "white": "#F4F4EE"}
BCOL = ["#E2574C", "#F28C28", "#F7D34A", "#3FAE49", "#3D8FD1", "#8E6BCF", "#F49AA8", "#2FB8B0", "#E86FB0", "#7A8CF0"]
SKIN = "#F6CBA8"


def fresh(res=None):
    reset()
    bkit._M.clear()   # reset() 把材质都删了，缓存也要清掉
    cam = setup_render((res or RES, res or RES), SAMPLES, transparent=True)
    bpy.context.scene.cycles.device = "CPU"
    return cam


def shot(name, objs, elev=16, azim=-24, pad=1.08, lens=60, res=None):
    if ONLY and name not in ONLY:
        return
    cam = bpy.context.scene.camera
    frame(cam, objs, pad=pad, elev=elev, azim=azim, lens=lens)
    render_to(os.path.join(OUT, name + ".png"))
    print("rendered", name, flush=True)


# ---------------- 颜料罐 ----------------
def paint_pot(hx):
    body = cyl((0, 0, 0.45), 0.5, 0.9, M(hx, rough=0.35), v=40, bevel=0.03)
    band = cyl((0, 0, 0.42), 0.505, 0.36, M("#FFFDF6", rough=0.6), v=40)
    rim = torus((0, 0, 0.9), 0.48, 0.05, M("#E9E4DA", rough=0.4))
    paint = cyl((0, 0, 0.9), 0.45, 0.04, M(hx, rough=0.15), v=40)
    drip = capsule((0.36, -0.3, 0.92), (0.4, -0.34, 0.62), 0.07, M(hx, rough=0.15))
    brush = join([cyl((0.15, 0.1, 1.25), 0.05, 0.9, M("#C8955A", rough=0.5), rot=(0.35, 0.2, 0)),
                  cyl((0.02, 0.06, 0.88), 0.07, 0.2, M("#B8BCC4", metal=0.8, rough=0.3), rot=(0.35, 0.2, 0))])
    return [body, band, rim, paint, drip, brush]


# ---------------- 数字气球 ----------------
def balloon(n, hx):
    b = ball((0, 0, 1.35), 0.62, M(hx, rough=0.25), s=(1, 1, 1.18), seg=40, rings=24)
    knot = cone((0, 0, 0.6), 0.09, 0.14, M(hx, rough=0.3), r2=0.02)
    string = cyl((0.05, 0, 0.22), 0.012, 0.8, M("#9A8F80"), rot=(0, 0.12, 0), v=8)
    num = text(str(n), (0, -0.6, 1.33), 0.62 if n < 10 else 0.5, M("#FFFFFF", rough=0.4), extrude=0.05)
    shine = ball((-0.36, -0.42, 1.82), 0.08, M("#FFFFFF", emit=0.6, rough=0.1), s=(1, 0.5, 1.6))
    return [b, knot, string, num, shine]


# ---------------- 文具 ----------------
def pencil():
    r = 0.13
    body = cyl((0, 0, 0), r, 1.6, M("#F7C934", rough=0.45), v=6, rot=(0, math.pi / 2, 0), bevel=0.01)
    wood = cone((0.98, 0, 0), r * 0.95, 0.36, M("#E8C79A", rough=0.7), v=6, rot=(0, math.pi / 2, 0), r2=0.03)
    lead = cone((1.2, 0, 0), 0.035, 0.1, M("#333333", rough=0.4), v=12, rot=(0, math.pi / 2, 0), r2=0.0)
    fer = cyl((-0.87, 0, 0), r * 1.02, 0.16, M("#C9CDD3", metal=0.8, rough=0.25), rot=(0, math.pi / 2, 0))
    rub = cyl((-1.02, 0, 0), r, 0.16, M("#F28C9C", rough=0.6), rot=(0, math.pi / 2, 0), bevel=0.03)
    return [body, wood, lead, fer, rub]


def pen():
    body = cyl((0, 0, 0), 0.11, 1.5, M("#2F6FD1", rough=0.25), rot=(0, math.pi / 2, 0), bevel=0.02)
    grip = cyl((0.82, 0, 0), 0.1, 0.22, M("#1D2A44", rough=0.6), rot=(0, math.pi / 2, 0))
    tip = cone((1.0, 0, 0), 0.08, 0.16, M("#D9DDE3", metal=0.9, rough=0.2), rot=(0, math.pi / 2, 0), r2=0.01)
    cap = cyl((-0.62, 0, 0), 0.125, 0.5, M("#1F4FA8", rough=0.25), rot=(0, math.pi / 2, 0), bevel=0.02)
    clip = box((-0.6, 0, 0.15), (0.42, 0.04, 0.03), M("#D9DDE3", metal=0.9, rough=0.2), bevel=0.01)
    return [body, grip, tip, cap, clip]


def eraser():
    e = box((0, 0, 0.2), (1.1, 0.6, 0.4), M("#FFFFFF", rough=0.8), bevel=0.06)
    sleeve = box((-0.18, 0, 0.2), (0.62, 0.62, 0.42), M("#3D8FD1", rough=0.6), bevel=0.02)
    dot = cyl((-0.18, -0.315, 0.2), 0.1, 0.02, M("#F7D34A"), rot=(math.pi / 2, 0, 0))
    return [e, sleeve, dot]


def ruler():
    r = box((0, 0, 0.03), (2.4, 0.5, 0.06), M("#F7D34A", rough=0.3), bevel=0.01)
    marks = [box((-1.1 + i * 0.1, 0.17 - (0.06 if i % 5 else 0), 0.065), (0.015, 0.16 if i % 5 == 0 else 0.08, 0.01), M("#3A3A3A")) for i in range(23)]
    return [r, join(marks)]


def book(hx="#3D8FD1"):
    pages = box((0.02, 0, 0.12), (1.1, 1.45, 0.2), M("#FFFDF2", rough=0.8))
    front = box((0, 0, 0.235), (1.16, 1.5, 0.03), M(hx, rough=0.5), bevel=0.01)
    backc = box((0, 0, 0.005), (1.16, 1.5, 0.03), M(hx, rough=0.5), bevel=0.01)
    spine = box((-0.58, 0, 0.12), (0.04, 1.5, 0.26), M(hx, rough=0.5), bevel=0.01)
    title = box((0.05, 0.25, 0.255), (0.6, 0.3, 0.01), M("#FFFFFF", rough=0.6))
    return [pages, front, backc, spine, title]


def schoolbag():
    bag = box((0, 0, 0.75), (1.2, 0.55, 1.4), M("#E2574C", rough=0.55), bevel=0.18)
    pocket = box((0, -0.32, 0.45), (0.9, 0.18, 0.6), M("#C9443A", rough=0.55), bevel=0.1)
    flap = box((0, -0.18, 1.3), (1.15, 0.3, 0.32), M("#F7D34A", rough=0.5), bevel=0.1)
    buckle = box((0, -0.42, 0.6), (0.2, 0.04, 0.12), M("#F7D34A", rough=0.4))
    handle = torus((0, 0, 1.5), 0.22, 0.05, M("#8B5A2B"), rot=(math.pi / 2, 0, 0))
    return [bag, pocket, flap, buckle, handle]


def pencil_case():
    c = box((0, 0, 0.25), (1.6, 0.55, 0.5), M("#3FAE49", rough=0.5), bevel=0.2)
    zip_ = box((0, 0, 0.5), (1.5, 0.06, 0.03), M("#2B6E33"))
    pull = box((0.62, -0.05, 0.47), (0.05, 0.05, 0.22), M("#D9DDE3", metal=0.8, rough=0.3))
    dot = ball((-0.4, -0.29, 0.28), 0.1, M("#F7D34A"), s=(1, 0.3, 1))
    return [c, zip_, pull, dot]


# ---------------- 家人（木偶小人：圆脑袋、圆身子，靠发型、颜色、高矮区分） ----------------
def face(z, r, front=-1.0):
    eyes = [ball((dx * r * 0.36, front * r * 0.88, z + r * 0.1), r * 0.1, M("#2B2233", rough=0.3)) for dx in (-1, 1)]
    blush = [ball((dx * r * 0.58, front * r * 0.78, z - r * 0.15), r * 0.13, M("#F59A9A", rough=0.8), s=(1, 0.4, 0.7)) for dx in (-1, 1)]
    smile = torus((0, front * r * 0.9, z - r * 0.22), r * 0.2, r * 0.04, M("#B5485A"), rot=(math.pi / 2, 0, 0), s=(1, 1, 0.5))
    return eyes + blush + [smile]


def person(h, shirt, hair, style, extra=None):
    """h：身高（爸爸 1.0）。style：short / long / bun / pigtails / curly / cap / grey。"""
    s = h
    legs = [capsule((dx * 0.14 * s, 0, 0.12 * s), (dx * 0.14 * s, 0, 0.55 * s), 0.1 * s, M("#3E4A6B")) for dx in (-1, 1)]
    shoes = [ball((dx * 0.14 * s, -0.05 * s, 0.08 * s), 0.12 * s, M("#4A3426"), s=(1, 1.4, 0.6)) for dx in (-1, 1)]
    body = cyl((0, 0, 0.9 * s), 0.32 * s, 0.75 * s, M(shirt, rough=0.6), r2=0.24 * s, bevel=0.05)
    arms = [capsule((dx * 0.32 * s, 0, 1.15 * s), (dx * 0.42 * s, -0.05 * s, 0.72 * s), 0.08 * s, M(shirt, rough=0.6)) for dx in (-1, 1)]
    hands = [ball((dx * 0.43 * s, -0.06 * s, 0.66 * s), 0.09 * s, M(SKIN)) for dx in (-1, 1)]
    hr = 0.34 * s
    hz = 1.27 * s + hr
    head = ball((0, 0, hz), hr, M(SKIN, rough=0.6), seg=40, rings=24)
    hm = M(hair, rough=0.7)
    parts = legs + shoes + [body] + arms + hands + [head] + face(hz, hr)
    if style in ("short", "grey", "cap"):
        # 短发：比脑袋大一圈的球，挖掉脸那一块和下半截，剩下头顶和后脑勺
        cap = ball((0, 0.02 * s, hz + hr * 0.05), hr * 1.07, hm, seg=40, rings=24)
        bkit.cut(cap, box((0, -hr * 0.9, hz - hr * 0.45), (hr * 3, hr * 1.6, hr * 1.6), hm))
        bkit.cut(cap, box((0, 0, hz - hr * 1.2), (hr * 3, hr * 3, hr * 1.4), hm))
        parts.append(cap)
    if style == "cap":
        parts += [cyl((0, 0, hz + hr * 0.62), hr * 1.0, hr * 0.35, M("#3D8FD1"), r2=hr * 0.85),
                  box((0, -hr * 0.9, hz + hr * 0.5), (hr * 1.2, hr * 0.8, hr * 0.08), M("#3D8FD1"), bevel=0.02)]
    if style in ("long", "pigtails", "bun", "curly"):
        parts.append(ball((0, 0.05 * s, hz + hr * 0.2), hr * 1.06, hm, s=(1, 1, 0.8)))
    if style == "long":
        parts.append(box((0, hr * 0.45, hz - hr * 0.6), (hr * 1.9, hr * 0.8, hr * 1.4), hm, bevel=0.12))
    if style == "pigtails":
        parts += [ball((dx * hr * 1.05, 0.05, hz - hr * 0.1), hr * 0.32, hm) for dx in (-1, 1)]
        parts += [ball((dx * hr * 0.9, -0.02, hz + hr * 0.25), hr * 0.12, M("#E2574C")) for dx in (-1, 1)]
    if style == "bun":
        parts.append(ball((0, hr * 0.5, hz + hr * 0.95), hr * 0.38, hm))
    if style == "curly":
        parts += [ball((math.cos(a) * hr * 0.95, math.sin(a) * hr * 0.6 + 0.05, hz + hr * 0.15 - abs(math.sin(a)) * 0.0), hr * 0.32, hm)
                  for a in [i * math.pi / 6 for i in range(-1, 8)]]
    for e in (extra or []):
        if e == "glasses":
            parts += [torus((dx * hr * 0.36, -hr * 0.92, hz + hr * 0.1), hr * 0.17, hr * 0.03, M("#3A3A3A", metal=0.5), rot=(math.pi / 2, 0, 0)) for dx in (-1, 1)]
        if e == "beard":
            parts.append(ball((0, -hr * 0.55, hz - hr * 0.55), hr * 0.62, hm, s=(1, 0.7, 0.6)))
        if e == "tie":
            parts.append(box((0, -0.29 * s, 1.0 * s), (0.08 * s, 0.03, 0.3 * s), M("#E2574C")))
        if e == "cane":
            parts.append(cyl((0.55 * s, -0.1, 0.4 * s), 0.035, 0.8 * s, M("#8B5A2B")))
    return parts


FAMILY = {
    "dad": (1.0, "#3D8FD1", "#2B2B2B", "short", ["tie"]),
    "mum": (0.95, "#E86FB0", "#4A2E22", "long", []),
    "grandpa": (0.93, "#8B5A2B", "#D9D9D9", "grey", ["glasses", "cane"]),
    "grandma": (0.88, "#8E6BCF", "#E0E0E0", "bun", ["glasses"]),
    "brother": (0.72, "#3FAE49", "#2B2B2B", "cap", []),
    "sister": (0.68, "#F49AA8", "#4A2E22", "pigtails", []),
    "uncle": (0.98, "#F28C28", "#3A2A20", "short", ["beard"]),
    "aunt": (0.93, "#2FB8B0", "#6B3A1E", "curly", []),
}


# ---------------- 教室（Unit 5 In my classroom） ----------------
def toy_ball():
    b = ball((0, 0, 0.3), 0.3, M("#E2574C", rough=0.35), seg=32, rings=16)
    stripe = torus((0, 0, 0.3), 0.3, 0.035, M("#FFFFFF"), rot=(math.pi / 2, 0, 0.6))
    return [b, stripe]


def toy_car():
    body = box((0, 0, 0.32), (1.1, 0.55, 0.3), M("#3D8FD1", rough=0.35), bevel=0.08)
    top = box((-0.08, 0, 0.58), (0.6, 0.5, 0.26), M("#3D8FD1", rough=0.35), bevel=0.08)
    win = box((-0.08, -0.255, 0.58), (0.46, 0.02, 0.16), M("#BFE3F7", rough=0.1))
    wheels = [cyl((x, y, 0.16), 0.16, 0.12, M("#2B2B2B"), rot=(math.pi / 2, 0, 0)) for x in (-0.33, 0.33) for y in (-0.28, 0.28)]
    return [body, top, win] + wheels


def classroom():
    """背景：地板、后墙（黑板、窗户）、右边的门；中间一张书桌（带抽屉格）和一把椅子。返回 (物体, 位置)。"""
    objs = []
    objs.append(box((0, 1.5, -0.05), (9, 6, 0.1), M("#D8B88C", rough=0.7)))               # 地板
    objs.append(box((0, 4.0, 2.0), (9, 0.1, 4.2), M("#F4EBDD", rough=0.9)))                 # 后墙
    objs.append(box((1.2, 3.9, 2.3), (2.8, 0.06, 1.5), M("#2F5A45", rough=0.8)))           # 黑板（框在后面）
    objs.append(box((1.2, 3.94, 2.3), (3.0, 0.04, 1.7), M("#8B5A2B", rough=0.6)))          # 黑板框
    objs.append(text("ABC 123", (1.2, 3.86, 2.35), 0.32, M("#F4F4EE", rough=0.9), extrude=0.005, rot=(math.pi / 2, 0, 0)))
    objs.append(box((-2.9, 3.9, 2.3), (1.5, 0.06, 1.5), M("#9FD4F2", rough=0.1, emit=0.25)))  # 窗户（玻璃透着天光）
    objs.append(box((-2.9, 3.94, 2.3), (1.7, 0.04, 1.7), M("#FFFFFF", rough=0.5)))
    objs.append(box((-2.9, 3.86, 2.3), (0.06, 0.05, 1.5), M("#FFFFFF")))
    objs.append(box((-2.9, 3.86, 2.3), (1.5, 0.05, 0.06), M("#FFFFFF")))
    objs.append(box((4.45, 2.2, 1.3), (0.1, 1.2, 2.6), M("#C2563C", rough=0.6)))            # 门
    objs.append(ball((4.38, 1.8, 1.25), 0.06, M("#F7D34A", metal=0.6)))
    wood, leg = M("#E3A15B", rough=0.5), M("#9AA3AD", metal=0.6, rough=0.3)
    objs.append(box((-0.6, 1.0, 1.25), (1.8, 1.0, 0.08), wood, bevel=0.02))                # 桌面
    objs.append(box((-0.6, 1.1, 0.8), (1.66, 0.8, 0.04), wood))                             # 抽屉格的底（前面敞开）
    objs.append(box((-0.6, 1.48, 1.0), (1.66, 0.04, 0.42), wood))                           # 抽屉格的后板
    objs += [box((-0.6 + dx * 0.83, 1.1, 1.0), (0.04, 0.8, 0.42), wood) for dx in (-1, 1)]  # 两边
    objs += [box((-0.6 + dx * 0.82, 1.0 + dy * 0.42, 0.6), (0.06, 0.06, 1.2), leg) for dx in (-1, 1) for dy in (-1, 1)]
    objs.append(box((1.45, 0.9, 0.62), (0.8, 0.75, 0.06), wood, bevel=0.02))               # 椅面
    objs.append(box((1.45, 1.25, 1.05), (0.8, 0.06, 0.6), wood, bevel=0.02))               # 椅背
    objs += [box((1.45 + dx * 0.34, 0.9 + dy * 0.32, 0.3), (0.05, 0.05, 0.6), leg) for dx in (-1, 1) for dy in (-1, 1)]
    places = {   # 玩具放在哪儿（地面上的点）
        "on the desk": (-0.6, 0.85, 1.29), "in the desk": (-0.6, 1.05, 0.82), "under the desk": (-0.6, 1.0, 0.0),
        "on the chair": (1.45, 0.85, 0.65), "under the chair": (1.45, 0.85, 0.0), "beside the chair": (2.55, 0.8, 0.0),
        "in front of the window": (-2.9, 3.2, 0.0), "tray": (0.0, -0.9, 0.0),
    }
    zones = {   # 点哪里算放到那儿（三维的盒子，投到画面上取外框）
        "on the desk": ((-1.5, 0.5, 1.29), (0.3, 1.5, 1.8)), "in the desk": ((-1.4, 0.7, 0.82), (0.2, 1.48, 1.2)),
        "under the desk": ((-1.4, 0.6, 0.0), (0.2, 1.4, 0.76)), "on the chair": ((1.05, 0.55, 0.65), (1.85, 1.25, 1.1)),
        "under the chair": ((1.1, 0.6, 0.0), (1.8, 1.2, 0.58)), "beside the chair": ((2.15, 0.3, 0.0), (3.0, 1.2, 0.8)),
        "in front of the window": ((-3.6, 2.5, 0.0), (-2.2, 3.6, 0.9)),
    }
    return objs, places, zones


def render_room():
    """教室背景 960×600（不透明）+ 每个位置投到画面上的坐标（0～1）和那里的远近比例。"""
    if ONLY and "room" not in ONLY:
        return
    cam = fresh()
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = 960, 600
    sc.render.film_transparent = False
    objs, places, zones = classroom()
    cam.data.lens = 30
    cam.location = Vector((-0.2, -4.9, 2.8))
    cam.rotation_euler = (Vector((-0.2, 1.6, 0.85)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.view_layer.update()
    pos = {}
    for k, p in places.items():
        v = world_to_camera_view(sc, cam, Vector(p))
        up = world_to_camera_view(sc, cam, Vector((p[0], p[1], p[2] + 0.6)))   # 0.6 米高在画面上有多高：用来缩放玩具
        pos[k] = {"x": round(v.x, 4), "y": round(1 - v.y, 4), "h": round(up.y - v.y, 4)}
        if k in zones:
            (x0, y0, z0), (x1, y1, z1) = zones[k]
            pts = [world_to_camera_view(sc, cam, Vector((x, y, z))) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
            pos[k]["box"] = [round(min(p.x for p in pts), 4), round(1 - max(p.y for p in pts), 4), round(max(p.x for p in pts), 4), round(1 - min(p.y for p in pts), 4)]
    json.dump(pos, open(os.path.join(OUT, "room.json"), "w"), indent=1)
    render_to(os.path.join(OUT, "room.png"))
    print("rendered room", pos, flush=True)


def main():
    for name, hx in COLORS.items():
        if ONLY and f"paint_{name}" not in ONLY:
            continue
        fresh(); shot(f"paint_{name}", paint_pot(hx), elev=20, azim=-20)
    for i in range(10):
        if ONLY and f"balloon_{i + 1}" not in ONLY:
            continue
        fresh(); shot(f"balloon_{i + 1}", balloon(i + 1, BCOL[i]), elev=6, azim=-8, pad=1.05)
    for name, fn, el, az in (("pencil", pencil, 30, -20), ("pen", pen, 30, -20), ("eraser", eraser, 28, -25), ("ruler", ruler, 40, -15),
                             ("book", book, 40, -20), ("schoolbag", schoolbag, 12, -25), ("pencil_case", pencil_case, 25, -25),
                             ("ball", toy_ball, 15, -20), ("car", toy_car, 18, -30)):
        if ONLY and name not in ONLY:
            continue
        fresh(); shot(name, fn(), elev=el, azim=az)
    for name, (h, shirt, hair, style, extra) in FAMILY.items():
        if ONLY and name not in ONLY:
            continue
        fresh()
        # 一家人用同一个取景（按最高的爸爸框），高矮才看得出来
        ref = box((0, 0, 1.0), (1.3, 0.7, 2.02), M("#FFFFFF"))
        ref.hide_render = True
        shot(name, person(h, shirt, hair, style, extra) + [ref], elev=8, azim=-12, pad=1.04)
    render_room()


main()
