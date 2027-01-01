# 下册 8 座岛的地标（被 blender_map.py exec 进来，共享其中的辅助函数和变量）
def props_xia():
    # 1 春天：荷塘 + 燕子
    x, y, R = ISL[0][1:]
    z = tops[1]
    cyl(x - 0.1, y, z - 0.02, 0.95, 0.04, M("#6CC6D9", 0.15), verts=40, sx=1.1, sy=0.8)
    for (dx, dy) in ((-0.5, 0.1), (0.2, -0.25), (0.45, 0.3), (-0.15, 0.45), (0.6, -0.1)):
        cyl(x + dx, y + dy, z + 0.03, 0.2, 0.02, M("#4FA84E", 0.6), verts=16)
        ball(x + dx, y + dy, z + 0.16, 0.09, M("#F49AC1", 0.5), sub=2, sz=1.2)
    for (dx, dy, dz) in ((0.2, 0.2, 1.2), (-0.6, -0.3, 1.5), (0.8, 0.5, 1.6)):
        ball(x + dx, y + dy, z + dz, 0.08, M("#2B2F45", 0.4), sub=2, sx=2.6, sy=0.8, sz=0.6)
    tree_round(x + 1.0, y + 0.55, z, 0.8, leaf="#9FD86F")
    # 2 寓言：树桩 + 兔子 + 陶罐和铁罐
    x, y, R = ISL[1][1:]
    z = tops[2]
    cyl(x - 0.5, y + 0.2, z, 0.3, 0.32, M("#8A5A3B", 0.8), verts=14)
    cyl(x - 0.5, y + 0.2, z + 0.32, 0.27, 0.01, M("#E6C89A", 0.8), verts=14)
    ball(x - 0.05, y - 0.15, z + 0.18, 0.18, M("#FFFFFF", 0.6), sub=2, sx=1.3)
    ball(x + 0.15, y - 0.15, z + 0.33, 0.11, M("#FFFFFF", 0.6), sub=2)
    box(x + 0.17, y - 0.12, z + 0.43, 0.04, 0.03, 0.18, M("#FFFFFF", 0.6))
    ball(x + 0.65, y + 0.35, z + 0.3, 0.3, M("#C8774A", 0.55), sub=3, smooth=True)
    cyl(x + 1.15, y + 0.1, z, 0.22, 0.45, M("#6F7A86", 0.3, spec=0.8), verts=20)
    # 3 传统文化：石拱桥 + 红灯笼
    x, y, R = ISL[2][1:]
    z = tops[3]
    cyl(x, y - 0.05, z - 0.02, 0.25, 0.03, M("#5CC0D8", 0.2), verts=24, sx=6, sy=1.0)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.7, minor_radius=0.16, location=(x, y - 0.05, z))
    br = bpy.context.active_object
    br.rotation_euler[0] = math.pi / 2
    br.scale = (1, 1, 2.2)
    put(br, M("#D9D2C3", 0.9))
    box(x, y - 0.05, z + 0.78, 1.7, 0.42, 0.06, M("#CFC6B3", 0.9))
    for dx in (-0.7, 0.7):
        cyl(x + dx, y + 0.6, z, 0.02, 0.9, M("#7A4F33"), verts=6)
        ball(x + dx, y + 0.6, z + 0.95, 0.13, M("#E23B2E", 0.5, emit=0.4), sub=2, sz=1.2)
    # 4 观察：花钟 + 蜂箱
    x, y, R = ISL[3][1:]
    z = tops[4]
    cyl(x - 0.2, y, z, 0.75, 0.06, M("#FFF6E0", 0.7), verts=48)
    cols = ["#E2574C", "#F2B544", "#B07CD8", "#F49AC1", "#4F9BD8", "#FFFFFF"]
    for i in range(12):
        a = i / 12 * 2 * math.pi
        ball(x - 0.2 + 0.6 * math.cos(a), y + 0.6 * math.sin(a), z + 0.12, 0.09, M(cols[i % 6], 0.5), sub=2)
    box(x - 0.2, y + 0.15, z + 0.06, 0.04, 0.32, 0.03, M("#2B2B2B"), rot=0.4)
    box(x + 0.9, y + 0.3, z, 0.4, 0.35, 0.45, M("#F2B544", 0.6))
    box(x + 0.9, y + 0.3, z + 0.45, 0.48, 0.42, 0.06, M("#C98A2B", 0.6))
    for i in range(4):
        ball(x + 0.6 + i * 0.2, y - 0.2, z + 0.7 + (i % 2) * 0.15, 0.05, M("#2B2B2B", 0.4), sub=1, sx=1.4)
    # 5 想象：一棵大树 + 月亮和星星
    x, y, R = ISL[4][1:]
    z = tops[5]
    cyl(x, y, z, 0.12, 0.8, M("#7A4F33"), verts=10)
    ball(x, y, z + 1.15, 0.6, M("#58B26A", 0.8), sub=2)
    for (dx, dz, c) in ((0.35, 1.0, "#F49AC1"), (-0.35, 1.2, "#F2B544"), (0.0, 1.55, "#4F9BD8")):
        house(x + dx, y - 0.45, z + dz, w=0.22, d=0.18, h=0.16, wall="#FFF6E6", roof=c)
    ball(x + 1.0, y + 0.6, z + 1.8, 0.22, M("#FFE48A", 0.4, emit=0.8), sub=3, smooth=True)
    # 6 童年：肥皂泡
    x, y, R = ISL[5][1:]
    z = tops[6]
    for (dx, dy, dz, r) in ((-0.4, 0, 0.9, 0.35), (0.3, 0.3, 1.3, 0.25), (0.6, -0.3, 0.7, 0.2), (-0.1, 0.5, 1.6, 0.18)):
        b = ball(x + dx, y + dy, z + dz, r, M("#BFE8FF", 0.05, emit=0.15), sub=3, smooth=True)
    tree_cone(x - 1.0, y + 0.3, z, 0.8)
    cyl(x + 0.9, y + 0.4, z, 0.04, 0.35, M("#FFFFFF"), verts=6)
    cone(x + 0.9, y + 0.4, z + 0.3, 0.25, 0.18, M("#E2574C", 0.6), verts=12)
    # 7 奇妙世界：珊瑚、贝壳、海星 + 火烧云
    x, y, R = ISL[6][1:]
    z = tops[7]
    for (dx, dy, h, c) in ((-0.5, 0.2, 0.6, "#F27B6B"), (-0.2, 0.4, 0.45, "#F2B544"), (0.4, 0.2, 0.55, "#B07CD8")):
        cone(x + dx, y + dy, z, 0.18, h, M(c, 0.6), verts=6)
        ball(x + dx, y + dy, z + h, 0.1, M(c, 0.6), sub=1)
    ball(x + 0.7, y - 0.3, z + 0.1, 0.22, M("#FFE3D0", 0.5), sub=2, sz=0.5)
    for (dx, dz) in ((-0.3, 2.2), (0.4, 2.4), (0.0, 2.6)):
        cl = ball(x + dx, y + 0.8, z + dz, 0.38, M("#FF8A4C", 0.9, emit=0.9), sub=2, sx=1.6, sz=0.6, smooth=True)
        cl.visible_shadow = False
    # 8 故事：方帽子店（屋顶上一顶方帽子）+ 剪刀
    x, y, R = ISL[7][1:]
    z = tops[8]
    box(x - 0.1, y + 0.1, z, 0.95, 0.7, 0.65, M("#FFF0D9", 0.6))
    box(x - 0.1, y + 0.1, z + 0.65, 1.05, 0.8, 0.06, M("#8E6BCF", 0.5))
    box(x - 0.1, y + 0.1, z + 0.71, 0.55, 0.55, 0.45, M("#8E6BCF", 0.5))
    box(x - 0.1, y - 0.26, z, 0.22, 0.02, 0.36, M("#8A5A3B"))
    for i in range(3):
        box(x + 0.75, y - 0.3 + i * 0.25, z + 0.06 * i, 0.22, 0.22, 0.22, M(["#E2574C", "#F2B544", "#4F9BD8"][i], 0.5), rot=0.3 * i)
