'use strict';
/* ============ 3D 积木工具：用 three.js 基本几何体现搭模型（英语 3D 小屋、数学 3D 实验室共用） ============ */
const TY = {
  mk(geo, c, o) { const m = new THREE.Mesh(geo, c && c.isMaterial ? c : K3.mat(c, o)); m.castShadow = m.receiveShadow = true; return m; },
  at(m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s) { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); if (s !== undefined) { if (Array.isArray(s)) m.scale.set(...s); else m.scale.setScalar(s); } return m; },
  G(...ch) { const g = new THREE.Group(); ch.flat().forEach(c => c && g.add(c)); return g; },
  sph(r, c, o) { return TY.mk(new THREE.SphereGeometry(r, 28, 18), c, o); },
  half(r, c, o) { return TY.mk(new THREE.SphereGeometry(r, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), c, Object.assign({ side: THREE.DoubleSide }, o)); },
  cyl(rt, rb, hh, c, seg = 28, o) { return TY.mk(new THREE.CylinderGeometry(rt, rb, hh, seg), c, o); },
  box(w, hh, d, c, o) { return TY.mk(new THREE.BoxGeometry(w, hh, d), c, o); },
  cone(r, hh, c, seg = 24, o) { return TY.mk(new THREE.ConeGeometry(r, hh, seg), c, o); },
  tor(R, r, c, arc = Math.PI * 2, o) { return TY.mk(new THREE.TorusGeometry(R, r, 12, 36, arc), c, o); },
  cap(r, len, c, o) { return TY.mk(new THREE.CapsuleGeometry(r, len, 6, 16), c, o); },
  rb(w, hh, d, r, c, o) { return K3.rbox(w, hh, d, r, c, o); },
  tube(pts, r, c, o) { return TY.mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 40, r, 10), c, o); },
  lathe(pts, c, o) { return TY.mk(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 32), c, o); },
  glass(c = '#cfe9ff', op = 0.35) { const m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.05, metalness: 0, transmission: 0, transparent: true, opacity: op, depthWrite: false }); m.color.convertSRGBToLinear(); return m; },
  metal(c = '#C9CED4') { return K3.mat(c, { metalness: 0.75, roughness: 0.3 }); },
  /** 画布贴图：draw(ctx, w, h) */
  tex(w, hh, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = hh; draw(cv.getContext('2d'), w, hh); const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; },
  texMat(t, o) { return new THREE.MeshStandardMaterial(Object.assign({ map: t, roughness: 0.55 }, o)); },
  /** 平面上的文字/图案（贴在物体正面） */
  decal(w, hh, draw, o) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshStandardMaterial(Object.assign({ map: TY.tex(256, Math.round(256 * hh / w), draw), transparent: true, roughness: 0.5 }, o))); return m; },
  eyes(x, y, z, r = 0.045, gap = 0.1, c = '#2B2233') {
    const g = new THREE.Group();
    for (const s of [-1, 1]) { g.add(TY.at(TY.sph(r, c, { roughness: 0.2 }), x + s * gap, y, z)); g.add(TY.at(TY.sph(r * 0.35, '#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.5 }), x + s * gap + r * 0.3, y + r * 0.35, z + r * 0.8)); }
    return g;
  },
  stripes(cols, n = 8, vertical = true) { return TY.tex(256, 256, (c, w, hh) => { for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; if (vertical) c.fillRect(i * w / n, 0, w / n + 1, hh); else c.fillRect(0, i * hh / n, w, hh / n + 1); } }); }
};
