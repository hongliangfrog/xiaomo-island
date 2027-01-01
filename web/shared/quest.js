'use strict';
/* ============ 闯关模式：金币、装备、关卡进度（三科共用一个人物） ============ */
const BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
function needScript(src) {
  needScript.p ??= {};
  return needScript.p[src] ??= new Promise((res, rej) => { const s = document.createElement('script'); s.src = BASE + src; s.onload = res; s.onerror = () => rej(new Error('加载失败 ' + src)); document.head.append(s); });
}
const Quest = {
  key: 'quest-v1', d: null, subject: '', vol: '', levels: [], pending: null,
  load() {
    try { this.d = JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { this.d = {}; }
    const d = this.d;
    d.coins ??= 0; d.earned ??= 0; d.giftIdx ??= 0; d.levels ??= {}; d.daily ??= {}; d.log ??= [];
    d.owned ??= ['hair_short', 'hair_pony', 'hair_bun', 'outfit_tee', 'shoes_sneaker', 'base_grass'];
    d.eq ??= { hair: 'hair_short', outfit: 'outfit_tee', shoes: 'shoes_sneaker', base: 'base_grass' };
    return d;
  },
  save() { localStorage.setItem(this.key, JSON.stringify(this.d)); },
  done() { return Object.keys(this.d.levels).length; },
  tierOpen(t) { return this.done() >= TIERS[t].need; },
  lid(id) { return `${this.subject}${this.vol}:${id}`; },
  level(id) { return this.d.levels[this.lid(id)]; },
  /** 加金币（带飞金币动画） */
  coin(n, why, el) {
    if (!n) return; this.d.coins += n; this.d.earned += n; this.d.log.unshift([Date.now(), n, why]); this.d.log.length = Math.min(this.d.log.length, 60); this.save();
    const c = $('#coin-count'); if (c) { c.querySelector('.n').textContent = this.d.coins; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
    if (el && c) { const r = el.getBoundingClientRect(), t = c.getBoundingClientRect(); for (let i = 0; i < Math.min(8, 2 + n / 15); i++) { const s = h('div', { class: 'fly-coin' }, '🪙'); s.style.left = r.left + r.width / 2 + 'px'; s.style.top = r.top + r.height / 2 + 'px'; document.body.append(s); setTimeout(() => { s.style.left = t.left + 10 + 'px'; s.style.top = t.top + 8 + 'px'; s.style.opacity = .3; }, 30 + i * 70); setTimeout(() => s.remove(), 900 + i * 70); } }
  },
  /** 复习里答对一个"到期"的字词：每个 +3，每天最多 60 */
  review(ok) {
    if (!ok) return; const t = today(), dd = this.d.daily; if (dd.date !== t) { dd.date = t; dd.rc = 0; }
    if (dd.rc >= 60) return; dd.rc += 3; this.coin(3, '复习答对');
  },
  buy(id) {
    const it = ITEM[id]; if (!it || this.d.owned.includes(id)) return false;
    if (!this.tierOpen(it.tier)) { toast(`再完成 ${TIERS[it.tier].need - this.done()} 关，就能解锁${TIERS[it.tier].n}装备`); return false; }
    if (this.d.coins < it.price) { toast(`金币还差 ${it.price - this.d.coins}，去闯关赚金币吧！`); return false; }
    this.d.coins -= it.price; this.d.owned.push(id); this.save(); Sfx.star(); return true;
  },
  equip(id) { const it = ITEM[id]; if (!this.d.owned.includes(id)) return; if (this.d.eq[it.slot] === id && it.slot !== 'hair') delete this.d.eq[it.slot]; else this.d.eq[it.slot] = id; this.save(); this.snapDirty = true; },
  /** 一关完成：记录星级，开宝箱（送装备 + 金币） */
  finishLevel(id, rate) {
    const k = this.lid(id), first = !this.d.levels[k], stars = rate >= .9 ? 3 : rate >= .7 ? 2 : 1;
    const old = this.d.levels[k] || { stars: 0 };
    this.d.levels[k] = { stars: Math.max(stars, old.stars), at: Date.now() };
    let gift = null, coins = 0;
    if (first) {
      coins = 40 + stars * 10;
      while (this.d.giftIdx < GIFTS.length && this.d.owned.includes(GIFTS[this.d.giftIdx])) this.d.giftIdx++;
      if (this.d.giftIdx < GIFTS.length) {
        gift = GIFTS[this.d.giftIdx++]; this.d.owned.push(gift);
        const cur = this.d.eq[ITEM[gift].slot];
        if (!cur || ITEM[cur].tier <= ITEM[gift].tier) this.d.eq[ITEM[gift].slot] = gift;
      } else coins += 60;
    } else if (stars > old.stars) coins = (stars - old.stars) * 10;
    this.d.snapStale = !!gift; this.save();
    return { first, stars, gift, coins };
  },
  /** 活动结束时由各科调用：把结果交给正在进行的闯关步骤 */
  signal(rate = 1) { const p = this.pending; if (p) { this.pending = null; p(rate); } }
};
Quest.load();

/* ============ 3D 人物 ============ */
const AURA = { aura_spark: [0xFFF2B0, 0xFFFFFF], aura_rainbow: [0xFF5A5A, 0xFFB53C, 0xFFE07A, 0x6FD08C, 0x4F9BD8, 0xB07CD8], aura_gold: [0xFFD24C, 0xFFB53C, 0xFFF1C2] };
async function avatarView(el, { eq = Quest.d.eq, spin = false, small = false } = {}) {
  await needScript('models/avatar.js');
  const st = new Stage(el, { cam: small ? [0, 1.5, 4.6] : [0.6, 1.6, 5.4], target: [0, 1.05, 0], autoRotate: spin, minD: 3, maxD: 9, aspect: small ? 1 : 0.9, shadowSize: 4, snapshot: true });
  const g = new THREE.Group(); st.add(g);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(1.6, 48), new THREE.ShadowMaterial({ opacity: .18 })); sh.rotation.x = -Math.PI / 2; sh.position.y = -0.42; sh.receiveShadow = true; st.add(sh);
  const cache = {}; let parts = [], pet = null, aura = null, glow = [];
  const part = async n => cache[n] ??= await K3.obj('avatar', n);
  async function set(e) {
    eq = e; for (const p of parts) g.remove(p); parts = []; pet = null; glow = [];
    if (aura) { st.scene.remove(aura); aura = null; }
    const names = ['body', ...Object.values(e).filter(id => id && !id.startsWith('aura_'))];
    for (const n of names) {
      const o = await part(n); g.add(o); parts.push(o);
      if (n.startsWith('pet_')) pet = o;
      o.traverse(m => { if (m.isMesh && m.material.emissiveIntensity > 0 && m.material.emissive && m.material.emissive.getHex()) glow.push(m.material); });
    }
    const a = e.aura && AURA[e.aura];
    if (a) {
      const N = e.aura === 'aura_gold' ? 260 : 160, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), c = new THREE.Color();
      for (let i = 0; i < N; i++) { const r = 0.8 + Math.random() * 0.7, t = Math.random() * Math.PI * 2; pos.set([Math.cos(t) * r, Math.random() * 2.8, Math.sin(t) * r], i * 3); c.setHex(a[i % a.length]); col.set([c.r, c.g, c.b], i * 3); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      aura = new THREE.Points(geo, new THREE.PointsMaterial({ size: e.aura === 'aura_gold' ? 0.09 : 0.07, vertexColors: true, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending }));
      st.add(aura);
    }
  }
  st.onFrame((dt, now) => {
    const t = now / 1000; g.position.y = Math.sin(t * 2) * 0.025;
    if (pet) { pet.position.y = 0.08 + Math.sin(t * 2.6) * 0.09; pet.rotation.y = Math.sin(t * 0.8) * 0.4; }
    if (aura) { aura.rotation.y += dt * 0.5; const p = aura.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) + dt * (0.25 + (i % 7) * 0.05); if (y > 2.9) y = 0; p.setY(i, y); } p.needsUpdate = true; }
    for (const m of glow) m.emissiveIntensity = 1.4 + Math.sin(t * 3) * 0.6;
  });
  await set(eq);
  return { st, set, snap: () => st.snapshot(240) };
}
/* 没有人像（或装备变了）时，在屏幕外渲染一次再拍照 */
async function ensureSnap(force) {
  if (!force && localStorage.getItem('quest-snap') && !Quest.snapDirty && !Quest.d.snapStale) return;
  const box = h('div', { style: { position: 'fixed', left: '-2000px', top: '0', width: '300px', height: '300px' } }); document.body.append(box);
  try { const v = await avatarView(box, { small: true }); await new Promise(r => setTimeout(r, 300)); await refreshSnap(v); v.st.dispose(); Quest.d.snapStale = false; Quest.save(); } catch (e) { console.warn(e); }
  box.remove();
}
/* 顶栏的小人像：装备变了就重新拍一张 */
async function refreshSnap(view) {
  if (!view) return; await new Promise(r => setTimeout(r, 120));
  try { localStorage.setItem('quest-snap', view.snap()); Quest.snapDirty = false; } catch (e) { /* 空间不够就算了 */ }
  $$('.quest-face').forEach(i => i.src = localStorage.getItem('quest-snap'));
}
