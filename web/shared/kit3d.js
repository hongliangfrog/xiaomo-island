'use strict';
/* ============ 3D 小舞台（three.js r147，支持 file:// 直接打开） ============ */
const K3 = {
  glb: {}, _cache: {},
  reg(name, b64) { this.glb[name] = b64; },
  /** 读取内嵌的 GLB（base64），返回 gltf；同名只解析一次 */
  load(name) {
    return this._cache[name] ??= new Promise((res, rej) => {
      const b64 = this.glb[name];
      if (!b64) { rej(new Error('缺少模型 ' + name)); return; }
      const raw = atob(b64), buf = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) buf[i] = raw.charCodeAt(i);
      new THREE.GLTFLoader().parse(buf.buffer, '', res, rej);
    });
  },
  /** 取模型里某个物体的副本（几何体、材质共用） */
  async obj(file, name) {
    const g = await this.load(file), o = g.scene.getObjectByName(name);
    if (!o) throw new Error(`模型 ${file} 里没有 ${name}`);
    const c = o.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1);
    c.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    return c;
  },
  names(file) { return this.load(file).then(g => g.scene.children.map(c => c.name)); },
  ease: {
    linear: t => t, inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    out: t => 1 - Math.pow(1 - t, 3), back: t => { const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; }
  },
  /** 文字标签（Sprite），用文楷字体画在画布上 */
  label(text, { size = 0.5, color = '#2F2A33', bg = 'rgba(255,255,255,.92)', font = 'WenKaiM', pad = 18, bold = false } = {}) {
    const cv = document.createElement('canvas'), ctx = cv.getContext('2d'), fs = 64;
    ctx.font = `${bold ? 'bold ' : ''}${fs}px ${font},sans-serif`;
    const w = Math.ceil(ctx.measureText(text).width) + pad * 2, hh = fs + pad * 1.4;
    cv.width = w; cv.height = hh;
    ctx.font = `${bold ? 'bold ' : ''}${fs}px ${font},sans-serif`;
    if (bg) { ctx.fillStyle = bg; const r = hh / 2; ctx.beginPath(); ctx.moveTo(r, 0); ctx.arcTo(w, 0, w, hh, r); ctx.arcTo(w, hh, 0, hh, r); ctx.arcTo(0, hh, 0, 0, r); ctx.arcTo(0, 0, w, 0, r); ctx.fill(); }
    ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillText(text, w / 2, hh / 2 + 4);
    const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
    sp.scale.set(size * w / hh, size, 1); sp.renderOrder = 10; sp.userData.text = text;
    return sp;
  },
  /** 颜色按 sRGB 写（和设计稿一致），这里换成线性空间，渲染出来才不会发白 */
  mat(color, o = {}) { const m = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .55, metalness: 0 }, o)); m.color.convertSRGBToLinear(); if (o.emissive) m.emissive.convertSRGBToLinear(); return m; },
  box(w, h, d, color, o) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'object' ? color : this.mat(color, o)); m.castShadow = m.receiveShadow = true; return m; },
  cyl(rt, rb, h, color, seg = 32, o) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof color === 'object' ? color : this.mat(color, o)); m.castShadow = m.receiveShadow = true; return m; },
  ball(r, color, o) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 18), typeof color === 'object' ? color : this.mat(color, o)); m.castShadow = m.receiveShadow = true; return m; },
  /** 圆角方块（计数块、地砖用） */
  rbox(w, h, d, r, color, o) {
    const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: h - r * 0.6, bevelEnabled: true, bevelThickness: r * 0.3, bevelSize: r * 0.3, bevelSegments: 2, curveSegments: 4 });
    g.rotateX(-Math.PI / 2); g.translate(0, r * 0.3, 0);
    const m = new THREE.Mesh(g, typeof color === 'object' ? color : this.mat(color, o)); m.castShadow = m.receiveShadow = true; return m;
  }
};

class Stage {
  constructor(el, o = {}) {
    this.el = el; this.o = o; this.tw = []; this.fr = []; this.picks = []; this.alive = true;
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!o.snapshot });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); r.outputEncoding = THREE.sRGBEncoding;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = o.exposure || 1.05;
    r.shadowMap.enabled = o.shadows !== false; r.shadowMap.type = THREE.PCFSoftShadowMap;
    el.classList.add('stage3d'); el.append(r.domElement);
    const sc = this.scene = new THREE.Scene();
    if (o.bg) sc.background = new THREE.Color(o.bg);
    if (o.fog) sc.fog = new THREE.Fog(o.fog[0], o.fog[1], o.fog[2]);
    if (o.env !== false) { const pm = new THREE.PMREMGenerator(r); sc.environment = pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture; pm.dispose(); }
    const cam = this.camera = new THREE.PerspectiveCamera(o.fov || 40, 1, 0.05, 500);
    cam.position.set(...(o.cam || [0, 3, 8]));
    sc.add(new THREE.HemisphereLight(0xffffff, 0xd8c8b0, o.hemi ?? 0.55));
    const sun = this.sun = new THREE.DirectionalLight(0xfff4e0, o.sunI ?? 1.6);
    sun.position.set(...(o.sunPos || [4, 9, 6])); sun.castShadow = o.shadows !== false;
    const S = o.shadowSize || 8; Object.assign(sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 0.5, far: 40 });
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0005; sun.shadow.radius = 4; sc.add(sun);
    if (o.controls !== false) {
      const c = this.controls = new THREE.OrbitControls(cam, r.domElement);
      c.target.set(...(o.target || [0, 0.8, 0])); c.enableDamping = true; c.dampingFactor = .08; c.enablePan = !!o.pan;
      c.minDistance = o.minD || 2; c.maxDistance = o.maxD || 30; c.maxPolarAngle = o.maxPolar ?? Math.PI * 0.48;
      c.autoRotate = !!o.autoRotate; c.autoRotateSpeed = o.autoRotateSpeed || 1.2;
    } else cam.lookAt(...(o.target || [0, 0.8, 0]));
    this.ray = new THREE.Raycaster(); this.ptr = new THREE.Vector2();
    let down = null;
    r.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; });
    r.domElement.addEventListener('pointerup', e => {
      if (!down) return; const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]); down = null;
      if (moved > 8) return; const hit = this.hit(e); if (hit && hit.cb) hit.cb(hit.obj, hit.point, e);
    });
    r.domElement.addEventListener('pointermove', e => { if (!this.picks.length) return; const h = this.hit(e); r.domElement.style.cursor = h ? 'pointer' : 'grab'; });
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(el); this.resize();
    this.clock = new THREE.Clock(); this.vis = true; this.act = performance.now(); this.lastR = 0;
    /* 省电：画面不在屏幕上就不画；没人操作、没有动画时降到每秒 30 帧或 5 帧 */
    if ('IntersectionObserver' in window) { this.io = new IntersectionObserver(es => { this.vis = es[es.length - 1].isIntersecting; }); this.io.observe(el); }
    ['pointerdown', 'pointermove', 'wheel', 'touchmove'].forEach(n => r.domElement.addEventListener(n, ev => { if (n !== 'pointermove' || ev.buttons) this.act = performance.now(); }, { passive: true }));
    const loop = () => {
      if (!this.alive) return; this.raf = requestAnimationFrame(loop);
      if (document.hidden || !this.vis) { this.clock.getDelta(); return; }
      const now = performance.now(), hot = this.tw.length || now - this.act < 1500;
      const gap = hot ? 0 : (this.fr.length || (this.controls && this.controls.autoRotate)) ? 33 : 200;
      if (now - this.lastR < gap) return;
      this.lastR = now;
      const dt = Math.min(0.05, this.clock.getDelta());
      this.tw = this.tw.filter(t => t(now)); for (const f of this.fr) f(dt, now);
      if (this.controls) this.controls.update(); r.render(sc, cam);
    };
    loop();
    if (typeof onLeave === 'function') onLeave(() => this.dispose());
  }
  resize() { const w = this.el.clientWidth || 600, h = this.el.clientHeight || Math.round(w * (this.o.aspect || 0.56)); this.renderer.setSize(w, h); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
  add(...a) { this.scene.add(...a); return a[0]; }
  onFrame(f) { this.fr.push(f); return f; }
  /** 可点击：obj 被点到时调用 cb(obj, point) */
  pick(obj, cb) { obj.userData.pickCb = cb; this.picks.push(obj); return obj; }
  unpick(obj) { this.picks = this.picks.filter(o => o !== obj); }
  hit(e) {
    const rc = this.renderer.domElement.getBoundingClientRect();
    this.ptr.set((e.clientX - rc.left) / rc.width * 2 - 1, -(e.clientY - rc.top) / rc.height * 2 + 1);
    this.ray.setFromCamera(this.ptr, this.camera);
    const hs = this.ray.intersectObjects(this.picks.filter(o => o.visible), true);
    for (const h of hs) { let o = h.object; while (o && !o.userData.pickCb) o = o.parent; if (o) return { obj: o, cb: o.userData.pickCb, point: h.point }; }
    return null;
  }
  /** 补间动画：tween(物体.position, {x:1}, 600) */
  tween(target, to, ms = 600, ease = 'inOut') {
    const from = {}, t0 = performance.now(), f = K3.ease[ease] || K3.ease.inOut;
    for (const k in to) from[k] = target[k];
    return new Promise(res => this.tw.push(now => {
      const p = Math.min(1, (now - t0) / ms), e = f(p);
      for (const k in to) target[k] = from[k] + (to[k] - from[k]) * e;
      if (p >= 1) { res(); return false; } return true;
    }));
  }
  wait(ms) { return new Promise(r => setTimeout(r, ms)); }
  /** 把镜头平滑移到新位置 */
  fly(pos, target, ms = 900) {
    const c = this.camera, ct = this.controls ? this.controls.target : new THREE.Vector3();
    return Promise.all([this.tween(c.position, { x: pos[0], y: pos[1], z: pos[2] }, ms), this.tween(ct, { x: target[0], y: target[1], z: target[2] }, ms)]);
  }
  ground(size = 30, color = '#EADFC8', y = 0) {
    const g = new THREE.Mesh(new THREE.CircleGeometry(size, 64), new THREE.MeshStandardMaterial({ color, roughness: .95 }));
    g.rotation.x = -Math.PI / 2; g.position.y = y; g.receiveShadow = true; return this.add(g);
  }
  /** 彩色纸屑 */
  burst(pos, n = 40) {
    const cols = [0xE05A47, 0xF2B135, 0x2FA58A, 0x3D8FD1, 0x8E6BCF, 0xFF8FB1], g = new THREE.Group();
    const ps = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.08, .05), new THREE.MeshBasicMaterial({ color: cols[Math.random() * 6 | 0], side: THREE.DoubleSide })); m.position.copy(pos); m.userData.v = new THREE.Vector3((Math.random() - .5) * 4, Math.random() * 4 + 2, (Math.random() - .5) * 4); g.add(m); return m; });
    this.add(g); let life = 0;
    const f = this.onFrame(dt => { life += dt; for (const m of ps) { m.userData.v.y -= 9 * dt; m.position.addScaledVector(m.userData.v, dt); m.rotation.x += dt * 8; m.rotation.y += dt * 6; } if (life > 1.6) { this.scene.remove(g); this.fr = this.fr.filter(x => x !== f); } });
  }
  snapshot(w = 360) { this.renderer.render(this.scene, this.camera); const c = document.createElement('canvas'), src = this.renderer.domElement; c.width = w; c.height = Math.round(w * src.height / src.width); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c.toDataURL('image/webp', 0.85); }
  dispose() {
    if (!this.alive) return; this.alive = false; cancelAnimationFrame(this.raf); this.ro.disconnect(); if (this.io) this.io.disconnect();
    if (this.controls) this.controls.dispose();
    this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map && m.map.isCanvasTexture) m.map.dispose(); m.dispose(); }); });
    this.renderer.dispose(); this.renderer.forceContextLoss(); this.renderer.domElement.remove();
  }
}
