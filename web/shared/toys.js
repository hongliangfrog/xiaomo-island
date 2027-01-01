'use strict';
/* ============ 3D 玩具模型库（文具、动物、食物、水果、房间、地球仪、家人）：英语 3D 小屋和数学 3D 实验室共用 ============ */
/* ---------- 文具（上册 Unit 1） ---------- */
const TOYS = {
  ruler() { const { G, at, box } = TY; const g = G(at(box(1.1, 0.24, 0.035, '#F7D35C', { roughness: 0.35 }), 0, 0.12, 0)); for (let i = 0; i <= 10; i++) g.add(at(box(0.012, i % 5 ? 0.06 : 0.1, 0.04, '#3a3a3a'), -0.5 + i * 0.1, 0.24 - (i % 5 ? 0.03 : 0.05), 0)); return g; },
  pencil() {
    const { G, at, cyl, cone } = TY;
    return at(G(at(cyl(0.07, 0.07, 0.1, '#F49AA8'), 0, 0.05, 0), at(cyl(0.073, 0.073, 0.07, TY.metal()), 0, 0.13, 0), at(cyl(0.07, 0.07, 0.9, '#F2B134', 6), 0, 0.61, 0),
      at(cone(0.07, 0.16, '#E8C39E', 6), 0, 1.14, 0), at(cone(0.026, 0.06, '#333'), 0, 1.24, 0)), 0, 0, 0, 0, 0, -0.55);
  },
  eraser() { const { G, at, rb, box } = TY; return at(G(rb(0.55, 0.2, 0.32, 0.05, '#F7F3EE'), at(box(0.3, 0.205, 0.325, '#3D8FD1'), 0.06, 0.1, 0)), 0, 0, 0, 0, 0.4, 0); },
  crayon() { const { G, at, cyl, cone } = TY; return at(G(at(cyl(0.09, 0.09, 0.75, '#E2574C'), 0, 0.375, 0), at(cyl(0.094, 0.094, 0.42, '#B93A31'), 0, 0.33, 0), at(cone(0.09, 0.2, '#E2574C'), 0, 0.85, 0)), 0, 0, 0, 0, 0, -0.45); },
  bag() {
    const { G, at, rb, tor, box } = TY;
    return G(rb(0.8, 0.85, 0.4, 0.12, '#E2574C'), at(rb(0.56, 0.36, 0.12, 0.06, '#C9483E'), 0, 0.1, 0.22), at(box(0.82, 0.3, 0.06, '#C9483E'), 0, 0.68, 0.19, -0.12),
      at(box(0.13, 0.08, 0.03, '#F2C14E'), 0, 0.55, 0.235), at(tor(0.16, 0.03, '#7a3b2e', Math.PI), 0, 0.85, 0));
  },
  pen() {
    const { G, at, cyl, cone, box } = TY;
    return at(G(at(cone(0.06, 0.12, TY.metal(), 16), 0, 0.06, 0, Math.PI), at(cyl(0.06, 0.06, 0.62, '#2F6FB8'), 0, 0.43, 0), at(cyl(0.066, 0.066, 0.32, '#1E4F8A'), 0, 0.88, 0),
      at(box(0.025, 0.24, 0.03, TY.metal()), 0, 0.9, 0.075), at(TY.sph(0.066, '#1E4F8A'), 0, 1.04, 0)), 0, 0, 0, 0, 0, 0.5);
  },
  'pencil box'() { const { G, at, rb, box } = TY; return G(rb(0.95, 0.22, 0.42, 0.06, '#3D8FD1'), at(rb(0.97, 0.07, 0.44, 0.03, '#5DB0E8'), 0, 0.22, 0), at(box(0.22, 0.01, 0.14, '#F2C14E'), -0.2, 0.3, 0.05), at(box(0.12, 0.01, 0.12, '#E2574C'), 0.18, 0.3, -0.04)); },
  book() {
    const { G, at, box } = TY;
    return at(G(at(box(0.64, 0.86, 0.14, '#E2574C'), 0, 0.43, 0), at(box(0.6, 0.82, 0.145, '#FFF8EA'), 0.03, 0.43, 0), at(box(0.34, 0.12, 0.01, '#F2C14E'), 0, 0.58, 0.075),
      at(box(0.24, 0.05, 0.01, '#ffffff'), 0, 0.42, 0.075)), 0, 0, 0, 0, -0.25, 0);
  },
  /** 颜料桶（颜色单词） */
  paint(col) {
    const { G, at, cyl, tor, cap } = TY;
    return G(at(cyl(0.32, 0.29, 0.5, TY.metal()), 0, 0.25, 0), at(cyl(0.305, 0.305, 0.03, col), 0, 0.49, 0), at(cap(0.045, 0.16, col), 0.3, 0.38, 0.05), at(cap(0.035, 0.1, col), -0.18, 0.42, 0.26),
      at(tor(0.33, 0.014, '#8a9096', Math.PI), 0, 0.5, 0, 0, Math.PI / 2), at(cyl(0.33, 0.33, 0.06, col), 0, 0.15, 0));
  },
  /** 写着数字的气球 */
  balloon(n, col = '#E2574C') {
    const { G, at, sph, cone, cyl } = TY;
    const num = TY.decal(0.42, 0.42, (c, w, hh) => { c.font = `bold ${String(n).length > 1 ? 150 : 200}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 14; c.strokeStyle = '#ffffffcc'; c.strokeText(n, w / 2, hh / 2 + 10); c.fillStyle = '#2b2233'; c.fillText(n, w / 2, hh / 2 + 10); });
    return G(at(sph(0.36, col, { roughness: 0.25 }), 0, 1.0, 0, 0, 0, 0, [1, 1.15, 1]), at(cone(0.05, 0.08, col), 0, 0.56, 0, Math.PI), at(cyl(0.006, 0.006, 0.56, '#999'), 0, 0.28, 0), at(num, 0, 1.02, 0.37));
  },
  kite(col = '#E2574C', col2 = '#F2C14E') {
    const { G, at } = TY; const s = new THREE.Shape(); s.moveTo(0, 0.55); s.lineTo(0.35, 0.05); s.lineTo(0, -0.5); s.lineTo(-0.35, 0.05); s.closePath();
    const k = TY.mk(new THREE.ShapeGeometry(s), col, { side: THREE.DoubleSide }), k2 = TY.mk(new THREE.ShapeGeometry(s), col2, { side: THREE.DoubleSide });
    k2.scale.set(0.5, 0.5, 1); k2.position.z = 0.005;
    const tail = TY.tube([[0, -0.5, 0], [0.12, -0.75, 0], [-0.08, -0.95, 0], [0.06, -1.15, 0]], 0.012, '#555');
    const bows = [-0.78, -0.98].map(y => at(TY.box(0.12, 0.06, 0.01, col2), 0.02, y, 0.01, 0, 0, 0.4));
    return at(G(k, k2, tail, bows), 0, 1.2, 0);
  }
};
/* ---------- 动物（上册 Unit 4、下册 Unit 3） ---------- */
/** 四条腿的小动物：身体、头、耳朵、口鼻、尾巴可以换 */
function quad({ c, bm, hm, bs = [0.42, 0.32, 0.5], hr = 0.3, legH = 0.2, legR = 0.08, legC, ear = 'round', earC, snoutC, nose = '#2B2233', tail = 'short', tailC, neck = 0 } = {}) {
  const { G, at, sph, cyl, cone, tube } = TY, g = G();
  const bodyM = bm || K3.mat(c), headM = hm || bodyM;
  const by = legH + bs[1] * 0.85;
  g.add(at(TY.mk(new THREE.SphereGeometry(1, 28, 18), bodyM), 0, by, 0, 0, 0, 0, bs));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(cyl(legR, legR * 0.9, legH + 0.12, legC || c), sx * bs[0] * 0.55, (legH + 0.12) / 2, sz * bs[2] * 0.55));
  let hy = by + bs[1] * 0.75 + hr * 0.25, hz = bs[2] * 0.78;
  if (neck) { g.add(at(cyl(hr * 0.42, hr * 0.55, neck, bodyM), 0, by + bs[1] * 0.6 + neck / 2, bs[2] * 0.62, 0.18)); hy = by + bs[1] * 0.6 + neck + hr * 0.3; hz = bs[2] * 0.62 + neck * 0.18; }
  g.add(at(TY.mk(new THREE.SphereGeometry(hr, 28, 18), headM), 0, hy, hz));
  g.add(TY.eyes(0, hy + hr * 0.15, hz + hr * 0.82, hr * 0.13, hr * 0.36));
  if (snoutC) { g.add(at(sph(hr * 0.42, snoutC), 0, hy - hr * 0.28, hz + hr * 0.72, 0, 0, 0, [1.1, 0.75, 0.7])); }
  if (nose) g.add(at(sph(hr * 0.11, nose, { roughness: 0.3 }), 0, hy - hr * 0.12, hz + hr * (snoutC ? 1.0 : 0.95)));
  const ec = earC || c;
  for (const s of [-1, 1]) {
    if (ear === 'round') g.add(at(sph(hr * 0.3, ec), s * hr * 0.66, hy + hr * 0.7, hz - hr * 0.1, 0, 0, 0, [1, 1, 0.55]));
    if (ear === 'pointy') g.add(at(cone(hr * 0.26, hr * 0.55, ec, 4), s * hr * 0.55, hy + hr * 0.88, hz - hr * 0.05, 0, Math.PI / 4, -s * 0.35));
    if (ear === 'flop') g.add(at(sph(hr * 0.3, ec), s * hr * 0.92, hy - hr * 0.05, hz - hr * 0.05, 0, 0, s * 0.35, [0.55, 1.35, 0.5]));
    if (ear === 'big') { const e = cyl(hr * 0.85, hr * 0.85, 0.05, ec); e.rotation.order = 'YXZ'; at(e, s * hr * 1.05, hy, hz - hr * 0.35, Math.PI / 2, s * 0.6, 0); g.add(e); }
  }
  const tc = tailC || c, tz = -bs[2] * 0.95;
  if (tail === 'short') g.add(at(sph(0.07, tc), 0, by + 0.06, tz));
  if (tail === 'long') g.add(tube([[0, by, tz], [0, by + 0.12, tz - 0.18], [0, by + 0.35, tz - 0.22], [0, by + 0.48, tz - 0.12]], 0.03, tc));
  if (tail === 'curly') g.add(at(TY.tor(0.06, 0.018, tc), 0, by + 0.08, tz - 0.02, 0, Math.PI / 2));
  if (tail === 'up') g.add(at(cone(0.05, 0.25, tc), 0, by + 0.18, tz - 0.05, -0.6));
  return g;
}
Object.assign(TOYS, {
  cat() { return quad({ c: '#F2A65A', ear: 'pointy', snoutC: '#FFE3C7', nose: '#E46A7A', tail: 'long', bs: [0.36, 0.28, 0.46], hr: 0.28 }); },
  dog() { return quad({ c: '#C58F4E', ear: 'flop', earC: '#8B5A2B', snoutC: '#F3D7B0', tail: 'up', bs: [0.38, 0.3, 0.5] }); },
  pig() {
    const g = quad({ c: '#F6A5B5', ear: 'pointy', earC: '#EE8DA1', nose: null, tail: 'curly', tailC: '#EE8DA1', bs: [0.46, 0.36, 0.55], hr: 0.3, legH: 0.14 });
    const { at, cyl, sph } = TY, hy = 0.14 + 0.36 * 0.85 + 0.36 * 0.75 + 0.075, hz = 0.55 * 0.78;
    g.add(at(cyl(0.12, 0.12, 0.1, '#EE8DA1'), 0, hy - 0.08, hz + 0.3, Math.PI / 2));
    for (const s of [-1, 1]) g.add(at(sph(0.022, '#B8586E'), s * 0.045, hy - 0.08, hz + 0.355));
    return g;
  },
  bear(s = 1) { const g = quad({ c: '#9A6B43', ear: 'round', snoutC: '#D9B38C', tail: 'short', bs: [0.45, 0.38, 0.5], hr: 0.32, legR: 0.11 }); g.scale.y = s; return g; },
  tiger() {
    const st = TY.stripes(['#F28C28', '#F28C28', '#222222'], 12), bm = TY.texMat(st);
    return quad({ c: '#F28C28', bm, hm: K3.mat('#F28C28'), ear: 'round', earC: '#F28C28', snoutC: '#FFF3E0', tail: 'long', tailC: '#2b2b2b', bs: [0.44, 0.32, 0.56] });
  },
  panda() {
    const g = quad({ c: '#FAFAF7', legC: '#2B2B2B', ear: 'round', earC: '#2B2B2B', snoutC: '#FFFFFF', bs: [0.46, 0.38, 0.5], hr: 0.34, legR: 0.11 });
    const hy = 0.2 + 0.38 * 0.85 + 0.38 * 0.75 + 0.085, hz = 0.5 * 0.78;
    for (const s of [-1, 1]) g.add(TY.at(TY.sph(0.085, '#2B2B2B'), s * 0.12, hy + 0.04, hz + 0.25, 0, 0, s * 0.5, [1, 1.3, 0.6]));
    g.add(TY.eyes(0, hy + 0.05, hz + 0.31, 0.035, 0.12, '#ffffff'));
    return g;
  },
  elephant() {
    const g = quad({ c: '#9AA6B2', ear: 'big', earC: '#AEB8C2', nose: null, tail: 'short', bs: [0.55, 0.42, 0.62], hr: 0.38, legR: 0.14, legH: 0.25 });
    const hy = 0.25 + 0.42 * 0.85 + 0.42 * 0.75 + 0.095, hz = 0.62 * 0.78;
    g.add(TY.tube([[0, hy - 0.05, hz + 0.3], [0, hy - 0.3, hz + 0.45], [0, hy - 0.55, hz + 0.48], [0, hy - 0.7, hz + 0.62]], 0.075, '#9AA6B2'));
    for (const s of [-1, 1]) g.add(TY.at(TY.cone(0.035, 0.22, '#FFFDF5'), s * 0.14, hy - 0.22, hz + 0.32, 1.9));
    return g;
  },
  giraffe() {
    const spots = TY.tex(256, 256, (c, w, hh) => { c.fillStyle = '#F2C14E'; c.fillRect(0, 0, w, hh); c.fillStyle = '#B5712F'; for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(Math.random() * w, Math.random() * hh, 14 + Math.random() * 10, 10 + Math.random() * 8, Math.random() * 3, 0, Math.PI * 2); c.fill(); } });
    const m = TY.texMat(spots);
    const g = quad({ c: '#F2C14E', bm: m, hm: K3.mat('#F2C14E'), ear: 'pointy', snoutC: '#E8B04A', tail: 'long', legH: 0.65, legR: 0.06, bs: [0.34, 0.27, 0.45], hr: 0.22, neck: 0.9 });
    const top = 0.65 + 0.27 * 0.6 + 0.9 + 0.22 * 0.3 + 0.22;
    for (const s of [-1, 1]) g.add(TY.at(TY.cyl(0.02, 0.02, 0.14, '#8B5A2B'), s * 0.07, top + 0.05, 0.45 * 0.62 + 0.9 * 0.18), TY.at(TY.sph(0.035, '#8B5A2B'), s * 0.07, top + 0.13, 0.45 * 0.62 + 0.9 * 0.18));
    return g;
  },
  monkey(thin = 1) {
    const { G, at, sph, cap, tube } = TY, c = '#9C6B3C', f = '#F1D2A8';
    const g = G(at(cap(0.26 * thin, 0.3, c), 0, 0.5, 0), at(sph(0.27, c), 0, 1.05, 0.02), at(sph(0.2, f), 0, 1.0, 0.13, 0, 0, 0, [1.1, 0.95, 0.7]),
      TY.eyes(0, 1.08, 0.28, 0.035, 0.08), at(sph(0.025, '#5a3a22'), 0, 0.98, 0.29));
    for (const s of [-1, 1]) {
      g.add(at(sph(0.1, c), s * 0.27, 1.08, 0, 0, 0, 0, [1, 1, 0.5]), at(sph(0.06, f), s * 0.28, 1.08, 0.03, 0, 0, 0, [1, 1, 0.4]));
      g.add(at(cap(0.06, 0.4, c), s * 0.3 * thin, 0.62, 0.05, 0.2, 0, s * 0.5), at(cap(0.07, 0.25, c), s * 0.14 * thin, 0.12, 0.08, 1.2));
    }
    g.add(tube([[0, 0.3, -0.2], [0, 0.25, -0.5], [0, 0.55, -0.65], [0, 0.8, -0.5], [0, 0.75, -0.38]], 0.03, c));
    return g;
  },
  duck() {
    const { G, at, sph, box } = TY, y = '#FFD23F', o = '#F28C28';
    const g = G(at(sph(0.36, y), 0, 0.38, 0, 0, 0, 0, [1, 0.8, 1.2]), at(sph(0.24, y), 0, 0.78, 0.25), TY.eyes(0, 0.84, 0.45, 0.035, 0.09),
      at(sph(0.1, o), 0, 0.73, 0.5, 0, 0, 0, [1.1, 0.35, 1]), at(TY.cone(0.08, 0.2, y), 0, 0.5, -0.42, -1.1));
    for (const s of [-1, 1]) g.add(at(sph(0.2, '#F7C02A'), s * 0.3, 0.42, -0.03, 0, 0, 0, [0.35, 0.7, 1]), at(box(0.12, 0.03, 0.16, o), s * 0.12, 0.015, 0.08));
    return g;
  },
  bird() {
    const { G, at, sph, cone, box, cyl } = TY, b = '#3DA0D8';
    const g = G(at(cyl(0.03, 0.03, 0.9, '#8B5A2B'), 0, 0.3, 0, 0, 0, Math.PI / 2), at(sph(0.2, b), 0, 0.52, 0, 0, 0, 0, [1, 0.9, 1.25]), at(sph(0.15, b), 0, 0.75, 0.13),
      at(sph(0.12, '#FFE7A8'), 0, 0.5, 0.12, 0, 0, 0, [0.9, 1, 0.6]), TY.eyes(0, 0.79, 0.25, 0.025, 0.065), at(cone(0.04, 0.12, '#F28C28'), 0, 0.74, 0.3, Math.PI / 2),
      at(box(0.16, 0.02, 0.28, '#2A7FB0'), 0, 0.58, -0.3, 0.5));
    for (const s of [-1, 1]) g.add(at(sph(0.13, '#2A7FB0'), s * 0.18, 0.55, -0.02, 0, 0, 0, [0.3, 0.7, 1.1]));
    return g;
  },
  snake() {
    const pts = []; for (let i = 0; i <= 16; i++) pts.push([-0.9 + i * 0.11, 0.08, Math.sin(i * 0.9) * 0.18]);
    const g = TY.G(TY.tube(pts, 0.07, '#3FAE49'), TY.at(TY.sph(0.11, '#3FAE49'), 0.92, 0.12, Math.sin(16 * 0.9) * 0.18 + 0.02, 0, 0, 0, [1.3, 0.8, 1]));
    g.add(TY.eyes(1.0, 0.18, Math.sin(16 * 0.9) * 0.18 + 0.1, 0.022, 0.05));
    return g;
  }
});
/* ---------- 食物（上册 Unit 5）和水果（下册 Unit 5） ---------- */
Object.assign(TOYS, {
  bread() { const { G, at, rb, sph, box } = TY; const g = G(rb(0.72, 0.32, 0.46, 0.12, '#D99A55'), at(sph(0.37, '#C9833F'), 0, 0.33, 0, 0, 0, 0, [1, 0.42, 0.62])); for (const x of [-0.18, 0, 0.18]) g.add(at(box(0.04, 0.02, 0.3, '#A8692E'), x, 0.48, 0, 0, 0, 0.4)); return g; },
  juice() { const { G, at, cyl } = TY; return G(at(cyl(0.2, 0.16, 0.6, TY.glass()), 0, 0.3, 0), at(cyl(0.185, 0.15, 0.46, '#F5A623', 28, { roughness: 0.2 }), 0, 0.24, 0), at(cyl(0.018, 0.018, 0.75, '#E2574C'), 0.06, 0.6, 0, 0, 0, -0.25), at(TY.tor(0.12, 0.03, '#F7C948', Math.PI), 0.16, 0.6, 0, 0, 0, Math.PI / 2)); },
  egg() { const { G, at, sph, cyl } = TY; return G(at(sph(0.22, '#FFF4E2', { roughness: 0.35 }), -0.22, 0.29, 0, 0, 0, 0, [1, 1.32, 1]), at(cyl(0.3, 0.32, 0.03, '#FFFFFF'), 0.25, 0.02, 0.1, 0, 0, 0, [1.2, 1, 1]), at(sph(0.11, '#F5B700', { roughness: 0.3 }), 0.27, 0.05, 0.1, 0, 0, 0, [1, 0.45, 1])); },
  milk() {
    const { G, at, box } = TY, lab = TY.decal(0.36, 0.2, (c, w, hh) => { c.fillStyle = '#3D8FD1'; c.fillRect(0, 0, w, hh); c.fillStyle = '#fff'; c.font = 'bold 84px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MILK', w / 2, hh / 2 + 6); });
    return G(at(box(0.42, 0.62, 0.42, '#FFFFFF'), 0, 0.31, 0), at(box(0.3, 0.3, 0.42, '#3D8FD1'), 0, 0.62, 0, 0, 0, Math.PI / 4), at(box(0.06, 0.12, 0.43, '#FFFFFF'), 0, 0.84, 0), at(lab, 0, 0.36, 0.212));
  },
  water() { const { G, at, cyl } = TY; return G(at(cyl(0.17, 0.17, 0.62, TY.glass('#9fd3ff', 0.45)), 0, 0.31, 0), at(cyl(0.172, 0.172, 0.2, '#5DB0E8'), 0, 0.3, 0), at(cyl(0.07, 0.17, 0.16, TY.glass('#9fd3ff', 0.45)), 0, 0.7, 0), at(cyl(0.075, 0.075, 0.09, '#2F6FB8'), 0, 0.82, 0)); },
  cake(n = 1) {
    const { G, at, cyl, tor, sph } = TY;
    const g = G(at(cyl(0.44, 0.44, 0.3, '#F7D6A8'), 0, 0.15, 0), at(tor(0.43, 0.04, '#FFFFFF'), 0, 0.3, 0, Math.PI / 2), at(cyl(0.33, 0.33, 0.24, '#F9B9C9'), 0, 0.42, 0), at(tor(0.32, 0.035, '#FFFFFF'), 0, 0.54, 0, Math.PI / 2));
    for (let i = 0; i < n; i++) { const a = n === 1 ? 0 : i / n * Math.PI * 2, r = n === 1 ? 0 : 0.2; g.add(at(cyl(0.022, 0.022, 0.2, ['#3D8FD1', '#2FA58A', '#E2574C', '#F2C14E'][i % 4]), Math.cos(a) * r, 0.64, Math.sin(a) * r), at(sph(0.03, '#FFB52E', { emissive: '#FF9A1F', emissiveIntensity: 1.6 }), Math.cos(a) * r, 0.77, Math.sin(a) * r, 0, 0, 0, [0.8, 1.4, 0.8])); }
    if (n === 1) g.add(at(sph(0.06, '#D7263D', { roughness: 0.2 }), 0.15, 0.58, 0.12));
    return g;
  },
  fish() { const { G, at, sph, cone } = TY; return G(at(sph(0.3, '#5DB0E8'), 0, 0.3, 0, 0, 0, 0, [1.45, 0.8, 0.55]), at(cone(0.2, 0.28, '#3D8FD1', 3), -0.5, 0.3, 0, 0, 0, Math.PI / 2), at(cone(0.1, 0.18, '#3D8FD1', 3), 0, 0.55, 0, 0, 0, 0.3), TY.eyes(0.3, 0.36, 0.12, 0.035, 0.0001)); },
  rice() {
    const { G, at, cyl, sph, tor } = TY, bowl = TY.mk(new THREE.SphereGeometry(0.34, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#FFFFFF', { side: THREE.DoubleSide });
    return G(at(bowl, 0, 0.36, 0), at(tor(0.335, 0.025, '#3D8FD1'), 0, 0.36, 0, Math.PI / 2), at(sph(0.31, '#FBFBF2', { roughness: 0.9 }), 0, 0.36, 0, 0, 0, 0, [1, 0.45, 1]), at(cyl(0.12, 0.14, 0.05, '#FFFFFF'), 0, 0.025, 0),
      at(cyl(0.012, 0.012, 0.8, '#8B5A2B'), 0.15, 0.5, 0.15, 0.6, 0, -0.9), at(cyl(0.012, 0.012, 0.8, '#8B5A2B'), 0.2, 0.5, 0.1, 0.6, 0, -0.95));
  },
  apple() { const { G, at, sph, cyl } = TY; return G(at(sph(0.3, '#D7263D', { roughness: 0.3 }), 0, 0.28, 0, 0, 0, 0, [1, 0.9, 1]), at(cyl(0.015, 0.02, 0.14, '#6B4226'), 0, 0.58, 0, 0, 0, 0.2), at(sph(0.08, '#3FAE49'), 0.08, 0.6, 0, 0, 0, 0.6, [1, 0.35, 0.6])); },
  pear() { const { G, at, cyl, sph, lathe } = TY; return G(lathe([[0, 0], [0.2, 0.03], [0.3, 0.18], [0.28, 0.32], [0.18, 0.46], [0.13, 0.58], [0.1, 0.68], [0, 0.72]], '#C8D44E', { roughness: 0.4 }), at(cyl(0.015, 0.02, 0.14, '#6B4226'), 0.02, 0.77, 0, 0, 0, -0.25), at(sph(0.07, '#3FAE49'), -0.08, 0.76, 0, 0, 0, -0.6, [1, 0.35, 0.6])); },
  orange() { const { G, at, sph } = TY; return G(at(sph(0.3, '#F28C28', { roughness: 0.6 }), 0, 0.29, 0), at(sph(0.03, '#6B8E23'), 0, 0.59, 0), at(sph(0.08, '#3FAE49'), 0.07, 0.6, 0, 0, 0, 0.5, [1, 0.3, 0.6])); },
  banana() {
    const g = TY.G();
    for (let i = 0; i < 3; i++) { const z = (i - 1) * 0.12, pts = [[-0.45, 0.45, z], [-0.25, 0.2, z], [0.05, 0.12, z], [0.3, 0.2, z], [0.45, 0.42, z]]; g.add(TY.tube(pts, 0.07, '#F7D34A', { roughness: 0.45 })); g.add(TY.at(TY.sph(0.04, '#5a4020'), 0.45, 0.43, z), TY.at(TY.sph(0.035, '#5a4020'), -0.45, 0.46, z)); }
    g.add(TY.at(TY.cyl(0.04, 0.05, 0.12, '#8B6B2E'), -0.5, 0.52, 0, 0, 0, 0.6));
    return g;
  },
  strawberry() {
    const { G, at, lathe, sph, cone } = TY, g = G(lathe([[0, 0], [0.1, 0.05], [0.2, 0.18], [0.25, 0.33], [0.22, 0.46], [0.1, 0.52], [0, 0.53]], '#E03A3E', { roughness: 0.35 }));
    for (let i = 0; i < 26; i++) { const t = 0.12 + Math.random() * 0.34, a = Math.random() * Math.PI * 2, r = [0, 0.1, 0.2, 0.25, 0.22, 0.1][Math.min(5, Math.round(t / 0.1))] + 0.005; g.add(at(sph(0.012, '#FFE07A'), Math.cos(a) * r, t, Math.sin(a) * r)); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.add(at(cone(0.05, 0.16, '#3FAE49', 4), Math.cos(a) * 0.1, 0.54, Math.sin(a) * 0.1, Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2)); }
    return g;
  },
  grape() {
    const { G, at, sph, cyl } = TY, g = G(at(cyl(0.015, 0.015, 0.2, '#6B4226'), 0, 0.98, 0));
    const rows = [[0.88, 3, 0.16], [0.72, 5, 0.2], [0.56, 4, 0.16], [0.4, 3, 0.12], [0.26, 2, 0.07], [0.13, 1, 0]];
    for (const [y, n, r] of rows) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + y * 3; g.add(at(sph(0.085, '#6A3FA0', { roughness: 0.25 }), Math.cos(a) * r, y, Math.sin(a) * r)); }
    return g;
  },
  watermelon() {
    const st = TY.stripes(['#2E7D32', '#5DAE4F'], 16), whole = TY.mk(new THREE.SphereGeometry(0.4, 32, 20), TY.texMat(st));
    const { G, at } = TY, slice = TY.mk(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 24, 1, false, 0, Math.PI), '#E8424A'), rind = TY.mk(new THREE.CylinderGeometry(0.36, 0.36, 0.075, 24, 1, false, 0, Math.PI), '#3E8E3A');
    const s = G(rind, at(slice, 0, 0.004, 0)); for (let i = 0; i < 6; i++) s.add(at(TY.sph(0.018, '#222'), Math.cos(i * 0.5 + 0.3) * 0.2, 0.045, Math.sin(i * 0.5 + 0.3) * 0.2));
    return G(at(whole, -0.2, 0.36, -0.05, 0, 0, Math.PI / 2, [1, 1.18, 1]), at(s, 0.38, 0.24, 0.25, Math.PI / 2 - 0.3, 0, 0));
  }
});
/* ---------- 房间里的东西（下册 Unit 4） ---------- */
Object.assign(TOYS, {
  desk() {
    const { G, at, box } = TY, w = '#C98B53', d = '#8B5A2B', g = G(at(box(1.3, 0.06, 0.72, w), 0, 0.78, 0), at(box(1.22, 0.04, 0.64, d), 0, 0.6, 0), at(box(1.22, 0.18, 0.03, d), 0, 0.68, -0.31));
    for (const sx of [-1, 1]) { g.add(at(box(0.04, 0.18, 0.64, d), sx * 0.61, 0.68, 0)); for (const sz of [-1, 1]) g.add(at(box(0.06, 0.78, 0.06, d), sx * 0.6, 0.39, sz * 0.32)); }
    return g;
  },
  chair() {
    const { G, at, box } = TY, c = '#3D8FD1', l = '#9AA3AD', g = G(at(box(0.56, 0.06, 0.52, c), 0, 0.46, 0), at(box(0.56, 0.42, 0.05, c), 0, 0.74, -0.24));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(box(0.045, 0.46, 0.045, l), sx * 0.24, 0.23, sz * 0.22));
    return g;
  },
  box() {
    const { G, at, box } = TY, c = '#F2B134', c2 = '#E2574C', g = G(at(box(0.9, 0.05, 0.6, c), 0, 0.025, 0));
    for (const s of [-1, 1]) g.add(at(box(0.9, 0.5, 0.05, s > 0 ? c2 : c), 0, 0.27, s * 0.3), at(box(0.05, 0.5, 0.6, c), s * 0.45, 0.27, 0));
    g.add(at(box(0.92, 0.05, 0.62, c2), 0, 0.72, -0.5, -1.15));
    g.add(at(TY.decal(0.4, 0.2, (x, w, hh) => { x.fillStyle = '#fff'; x.font = 'bold 90px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TOYS', w / 2, hh / 2 + 6); }), 0, 0.3, 0.33));
    return g;
  },
  cap() { const { G, at, half, cyl, sph } = TY; return G(at(half(0.32, '#2FA58A'), 0, 0.05, 0, 0, 0, 0, [1, 0.85, 1]), at(cyl(0.3, 0.3, 0.03, '#23876F'), 0, 0.05, 0.22, 0, 0, 0, [0.9, 1, 1]), at(cyl(0.33, 0.33, 0.1, '#23876F'), 0, 0.08, 0), at(sph(0.04, '#23876F'), 0, 0.33, 0)); },
  ball() { return TY.G(TY.at(TY.mk(new THREE.SphereGeometry(0.3, 32, 20), TY.texMat(TY.stripes(['#E2574C', '#FFFFFF', '#3D8FD1', '#F2C14E', '#FFFFFF', '#2FA58A'], 6), { roughness: 0.3 })), 0, 0.3, 0, 0.3, 0, 0.3)); },
  car() {
    const { G, at, rb, box, cyl } = TY, r = '#E2574C', g = G(at(rb(0.95, 0.24, 0.46, 0.08, r), 0, 0.1, 0), at(rb(0.52, 0.24, 0.42, 0.08, r), -0.06, 0.32, 0),
      at(box(0.36, 0.14, 0.43, '#BFE3FF', { roughness: 0.1 }), -0.06, 0.45, 0), at(box(0.5, 0.14, 0.38, '#BFE3FF', { roughness: 0.1 }), -0.06, 0.45, 0));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(cyl(0.12, 0.12, 0.08, '#2B2B2B'), sx * 0.3, 0.12, sz * 0.24, Math.PI / 2), at(cyl(0.05, 0.05, 0.085, TY.metal()), sx * 0.3, 0.12, sz * 0.245, Math.PI / 2));
    g.add(at(box(0.04, 0.06, 0.1, '#FFE07A', { emissive: '#FFE07A', emissiveIntensity: 0.6 }), 0.48, 0.24, 0.14), at(box(0.04, 0.06, 0.1, '#FFE07A', { emissive: '#FFE07A', emissiveIntensity: 0.6 }), 0.48, 0.24, -0.14));
    return g;
  },
  boat() {
    const { G, at, cyl, box } = TY, hull = new THREE.Shape(); hull.moveTo(-0.5, 0.25); hull.lineTo(0.62, 0.25); hull.lineTo(0.4, 0); hull.lineTo(-0.42, 0); hull.closePath();
    const hm = TY.mk(new THREE.ExtrudeGeometry(hull, { depth: 0.36, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }), '#E2574C');
    const sail = new THREE.Shape(); sail.moveTo(0, 0); sail.lineTo(0.42, 0); sail.lineTo(0, 0.62); sail.closePath();
    return G(at(hm, 0, 0, -0.18), at(box(0.9, 0.03, 0.34, '#F7E7C6'), 0.05, 0.25, 0), at(cyl(0.02, 0.02, 0.8, '#8B5A2B'), 0, 0.65, 0), at(TY.mk(new THREE.ShapeGeometry(sail), '#FFFFFF', { side: THREE.DoubleSide }), 0.03, 0.35, 0), at(box(0.12, 0.08, 0.01, '#3D8FD1'), 0.06, 1.0, 0));
  },
  map() {
    const t = TY.tex(512, 384, (c, w, hh) => { c.fillStyle = '#9fd3f5'; c.fillRect(0, 0, w, hh); c.fillStyle = '#8bc56b'; [[120, 120, 90, 70], [330, 230, 120, 80], [380, 90, 60, 40]].forEach(([x, y, a, b]) => { c.beginPath(); c.ellipse(x, y, a, b, 0.4, 0, 7); c.fill(); }); c.setLineDash([12, 10]); c.lineWidth = 6; c.strokeStyle = '#B5523B'; c.beginPath(); c.moveTo(80, 300); c.bezierCurveTo(200, 200, 260, 330, 340, 230); c.stroke(); c.setLineDash([]); c.strokeStyle = '#E2574C'; c.lineWidth = 10; c.beginPath(); c.moveTo(325, 215); c.lineTo(355, 245); c.moveTo(355, 215); c.lineTo(325, 245); c.stroke(); c.strokeStyle = '#d9c9a3'; c.lineWidth = 14; c.strokeRect(0, 0, w, hh); });
    const g = TY.G(); for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.76), TY.texMat(t, { side: THREE.DoubleSide })); const uv = p.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (uv.getX(k) + i) / 3); p.castShadow = true; TY.at(p, (i - 1) * 0.33, 0.4, i === 1 ? 0.04 : 0, 0, (i - 1) * -0.35, 0); g.add(p); }
    return g;
  }
});
/** 地球仪（下册 Unit 1）：国家上插小旗 */
function globeToy() {
  const img = new Image(); img.src = window.EARTH_TEX || '';
  const t = new THREE.Texture(img); t.encoding = THREE.sRGBEncoding; img.onload = () => { t.needsUpdate = true; };
  const g = TY.G(TY.at(TY.mk(new THREE.SphereGeometry(0.9, 48, 32), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })), 0, 1.25, 0), TY.at(TY.cyl(0.05, 0.05, 0.35, '#8B5A2B'), 0, 0.17, 0), TY.at(TY.cyl(0.4, 0.45, 0.06, '#8B5A2B'), 0, 0.03, 0),
    TY.at(TY.tor(0.98, 0.02, TY.metal('#D9B44A'), Math.PI), 0, 1.25, 0, 0, Math.PI / 2, 0));
  return g;
}
const COUNTRY = { UK: [54, -2, '🇬🇧'], Canada: [56, -100, '🇨🇦'], USA: [39, -98, '🇺🇸'], China: [35, 104, '🇨🇳'] };
function latLon(lat, lon, r) { const p = (90 - lat) * Math.PI / 180, t = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)); }
function flagPin(flag) { const sp = K3.label(flag, { size: 0.32, bg: null, font: 'sans-serif' }); const pin = TY.G(TY.at(TY.cyl(0.012, 0.012, 0.22, '#555'), 0, 0.11, 0), TY.at(TY.sph(0.04, '#E2574C'), 0, 0.22, 0)); sp.position.y = 0.38; pin.add(sp); return pin; }
/* ---------- 用闯关人物的零件拼家人和"我" ---------- */
async function avatarFig(eq, { scale = 1, hair = null, outfit = null, extra = [] } = {}) {
  await needScript('models/avatar.js');
  const g = new THREE.Group();
  for (const n of ['body', ...Object.values(eq).filter(id => id && !/^(aura|pet|base)_/.test(id))]) {
    const o = await K3.obj('avatar', n);
    if (n.startsWith('hair_') && hair) o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.set(hair); } });
    if (n.startsWith('outfit_') && outfit) o.traverse(m => { if (m.isMesh && m.material.color.getHSL({}).l > 0.25) { m.material = m.material.clone(); m.material.color.set(outfit); } });
    g.add(o);
  }
  extra.forEach(e => g.add(e));
  g.scale.setScalar(scale);
  return g;
}
const GLASSES = () => { const g = TY.G(); for (const s of [-1, 1]) g.add(TY.at(TY.tor(0.1, 0.012, '#333'), s * 0.21, 1.56, 0.6)); g.add(TY.at(TY.box(0.14, 0.015, 0.015, '#333'), 0, 1.58, 0.6)); return g; };
const CANE = () => TY.at(TY.cyl(0.025, 0.025, 1.0, '#6B4226'), 0.75, 0.5, 0.2, 0, 0, 0.06);
const FAMILY = {
  father: [{ hair: 'hair_short', outfit: 'outfit_explorer', shoes: 'shoes_boot' }, { scale: 1.22 }],
  mother: [{ hair: 'hair_bun', outfit: 'outfit_robe', shoes: 'shoes_sneaker' }, { scale: 1.12, outfit: '#D45D8C' }],
  grandfather: [{ hair: 'hair_short', outfit: 'outfit_tee', shoes: 'shoes_boot' }, { scale: 1.12, hair: '#E8E8E8', outfit: '#7D8B99', extra: [GLASSES(), CANE()] }],
  grandmother: [{ hair: 'hair_bun', outfit: 'outfit_robe', shoes: 'shoes_sneaker' }, { scale: 1.05, hair: '#EDEDED', outfit: '#B5523B', extra: [GLASSES()] }],
  brother: [{ hair: 'hair_short', outfit: 'outfit_overall', shoes: 'shoes_sneaker' }, { scale: 0.82 }],
  sister: [{ hair: 'hair_pony', outfit: 'outfit_tee', shoes: 'shoes_sneaker' }, { scale: 0.8, outfit: '#F49AA8' }],
  man: [{ hair: 'hair_short', outfit: 'outfit_tee', shoes: 'shoes_sneaker' }, { scale: 1.2, outfit: '#2FA58A' }],
  woman: [{ hair: 'hair_pony', outfit: 'outfit_overall', shoes: 'shoes_sneaker' }, { scale: 1.12, outfit: '#E2574C' }]
};
/** 点到人物身上哪个部位（人物本地坐标，单位和建模时一样） */
function bodyPart(p) {
  const dh = Math.hypot(p.x, p.y - 1.55, p.z);
  if (p.y > 1.0 && dh < 0.85) {
    if (Math.abs(p.x) > 0.5 && Math.abs(p.z) < 0.32 && p.y < 1.75) return 'ear';
    for (const sx of [-1, 1]) if (Math.hypot(p.x - sx * 0.21, p.y - 1.56, p.z - 0.575) < 0.14) return 'eye';
    if (Math.abs(p.x) < 0.1 && p.y > 1.415 && p.y < 1.53 && p.z > 0.45) return 'nose';
    if (Math.hypot(p.x, p.y - 1.36, p.z - 0.585) < 0.11) return 'mouth';
    if (p.z > 0.28 && p.y < 1.82) return 'face';
    return 'head';
  }
  if (Math.abs(p.x) > 0.4 && p.y > 0.5 && p.y < 1.1) return p.y < 0.78 ? 'hand' : 'arm';
  if (p.y >= 0.62) return 'body';
  if (p.y >= 0.17) return 'leg';
  return 'foot';
}
/** 把模型缩放到差不多大小、放到地面上 */
function fitToy(o, size = 1, fit = 'max') {
  const b = new THREE.Box3().setFromObject(o), s = new THREE.Vector3(); b.getSize(s);
  const k = fit === 'h' ? (1.08 * size) / Math.max(1e-3, s.y) : (0.95 * size) / Math.max(1e-3, Math.max(s.y, s.x, s.z));
  o.scale.multiplyScalar(k); const b2 = new THREE.Box3().setFromObject(o);
  const wrap = new THREE.Group(); o.position.y -= b2.min.y; o.position.x -= (b2.min.x + b2.max.x) / 2; o.position.z -= (b2.min.z + b2.max.z) / 2; wrap.add(o);
  wrap.userData.h = b2.max.y - b2.min.y; return wrap;
}
function hop(st, o, big = false) { const y0 = o.userData.y0 ?? (o.userData.y0 = o.position.y), r0 = o.rotation.y; st.tween(o.position, { y: y0 + (big ? 0.7 : 0.4) }, 260, 'out').then(() => st.tween(o.position, { y: y0 }, 420, 'bounce')); st.tween(o.rotation, { y: r0 + Math.PI * 2 }, 700, 'inOut').then(() => { o.rotation.y = r0; }); }
function shake3d(st, o) { const x0 = o.position.x; st.tween(o.position, { x: x0 + 0.08 }, 70).then(() => st.tween(o.position, { x: x0 - 0.08 }, 120)).then(() => st.tween(o.position, { x: x0 }, 70)); }
