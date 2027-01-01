'use strict';
/* ============ 闯关模式：地图、关卡、宝箱、人物和商店 ============ */
function questChip() {
  const bar = $('#topbar'); if (!bar || $('#coin-count')) return;
  const snap = localStorage.getItem('quest-snap');
  const chip = h('a', { class: 'tb-chip hero-chip', href: '#/hero', title: '我的人物和装备' }, snap ? h('img', { class: 'quest-face', src: snap }) : h('span', null, '🧒'), h('span', { class: 'lbl' }, '我的人物'));
  const coin = h('a', { class: 'tb-chip', id: 'coin-count', href: '#/hero', title: '金币' }, '🪙', h('span', { class: 'n' }, Quest.d.coins));
  const quest = h('a', { class: 'tb-chip quest-chip', href: '#/quest', title: '闯关模式' }, '🗺️', h('span', { class: 'lbl' }, '闯关'));
  const star = $('#star-count'); bar.insertBefore(quest, star); bar.insertBefore(coin, star); bar.insertBefore(chip, star);
  setTimeout(() => ensureSnap().then(() => { const s = localStorage.getItem('quest-snap'); if (s && !chip.querySelector('img')) chip.firstChild.replaceWith(h('img', { class: 'quest-face', src: s })); }), 600);
}
const FACE0 = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#FFE9C8"/><circle cx="36" cy="46" r="6" fill="#2B2233"/><circle cx="64" cy="46" r="6" fill="#2B2233"/><path d="M36 64 q14 12 28 0" stroke="#B8404F" stroke-width="5" fill="none" stroke-linecap="round"/></svg>');
const faceSrc = () => localStorage.getItem('quest-snap') || FACE0;
function levelOpen(levels, i) { if (i === 0) return true; const L = levels[i], P = levels[i - 1]; return P.unit !== L.unit || !!Quest.level(P.id) || !!Quest.level(L.id); }

function viewQuestMap(main, levels, { title, unitName = u => `第 ${u} 单元`, unitIco = () => '' }) {
  const done = levels.filter(l => Quest.level(l.id)).length;
  const nextI = levels.findIndex((l, i) => !Quest.level(l.id) && levelOpen(levels, i));
  main.append(h('section', { class: 'card qm-hero' },
    h('div', { class: 'qm-face' }, h('img', { class: 'quest-face', src: faceSrc(), alt: '' })),
    h('div', { class: 'grow' }, h('h1', null, '🗺️ ' + title), h('div', { class: 'muted' }, `已闯过 ${done} / ${levels.length} 关 · 每过一关开一个宝箱，装备越来越威风！`),
      h('div', { class: 'meter', style: { marginTop: '10px' } }, h('i', { style: { width: (done / Math.max(1, levels.length) * 100) + '%' } }))),
    h('div', { class: 'qm-stats' }, h('div', null, h('b', null, '🪙 ' + Quest.d.coins), '金币'), h('div', null, h('b', null, '🏅 ' + Quest.done()), '三科总关数')),
    nextI >= 0 ? h('button', { class: 'btn big', onclick: () => go('#/quest/' + levels[nextI].id) }, '▶ 继续闯关') : h('a', { class: 'btn big', href: '#/hero' }, '🎽 去换装备')));
  const units = uniq(levels.map(l => l.unit));
  for (const u of units) {
    const ls = levels.map((l, i) => [l, i]).filter(([l]) => l.unit === u);
    const sec = h('section', { class: 'qm-unit card' }, h('div', { class: 'qm-uhead' }, h('span', { class: 'qm-uico' }, unitIco(u)), h('h2', null, unitName(u)),
      h('span', { class: 'muted' }, `${ls.filter(([l]) => Quest.level(l.id)).length} / ${ls.length}`)));
    const path = h('div', { class: 'qm-path' });
    ls.forEach(([l, i], k) => {
      const st = Quest.level(l.id), open = levelOpen(levels, i), cur = i === nextI;
      const node = h('button', { class: 'qm-node' + (st ? ' done' : open ? ' open' : ' lock') + (cur ? ' cur' : ''), style: { '--x': [0, 1, 2, 1][k % 4] },
        onclick: () => open ? go('#/quest/' + l.id) : toast('先闯过前面一关') },
      cur ? h('img', { class: 'quest-face qm-me', src: faceSrc() }) : null,
      h('span', { class: 'qm-ball' }, st ? '★' : open ? l.ico || (k + 1) : '🔒'),
      h('span', { class: 'qm-name' }, l.title), st ? h('span', { class: 'qm-stars' }, '★'.repeat(st.stars) + '☆'.repeat(3 - st.stars)) : null);
      path.append(node);
    });
    sec.append(path); main.append(sec);
  }
}

async function runLevel(main, levels, id, { back = '#/quest' } = {}) {
  const i = levels.findIndex(l => l.id === id), L = levels[i];
  if (!L) { go(back); return; }
  const steps = L.steps.filter(Boolean), rates = [];
  const head = h('section', { class: 'card ql-head' }, h('a', { class: 'btn ghost sm', href: back }, '← 地图'),
    h('div', { class: 'grow' }, h('div', { class: 'muted' }, L.sub || ''), h('h2', null, (L.ico || '') + ' ' + L.title)),
    h('div', { class: 'ql-steps' }, ...steps.map((s, k) => h('span', { class: 'ql-step', 'data-k': k }, h('i', null, s.ico), s.name))));
  const bar = h('div', { class: 'ql-bar hide' });
  const panel = h('section', { class: 'card panel in-quest' });
  main.append(head, bar, panel);
  for (let k = 0; k < steps.length; k++) {
    $$('.ql-step', head).forEach((e, j) => { e.classList.toggle('on', j === k); e.classList.toggle('ok', j < k); });
    panel.innerHTML = ''; bar.classList.add('hide');
    const rate = await new Promise(res => {
      Quest.pending = res;
      try { steps[k].run(panel); } catch (e) { console.error(e); res(1); }
      onLeave(() => { if (Quest.pending === res) Quest.pending = null; });
    });
    if (!document.body.contains(panel)) return;
    rates.push(rate);
    if (k < steps.length - 1) {
      bar.innerHTML = ''; bar.classList.remove('hide');
      Sfx.ok();
      await new Promise(res => bar.append(h('span', null, `✅ 完成：${steps[k].name}`), h('span', { class: 'grow' }), h('button', { class: 'btn', onclick: res }, `下一步：${steps[k + 1].ico} ${steps[k + 1].name} →`)));
      scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
  const rate = rates.reduce((a, b) => a + b, 0) / Math.max(1, rates.length);
  const res = Quest.finishLevel(L.id, rate);
  $$('.ql-step', head).forEach(e => e.classList.add('ok'));
  panel.innerHTML = ''; bar.classList.add('hide');
  await chestShow(panel, res, L);
  const nx = levels[i + 1];
  panel.append(h('div', { class: 'row', style: { justifyContent: 'center', marginTop: '16px' } },
    nx ? h('a', { class: 'btn big', href: '#/quest/' + nx.id }, `下一关：${nx.title} →`) : null, h('a', { class: 'btn ghost', href: '#/hero' }, '🎽 看看我的装备'), h('a', { class: 'btn soft', href: back }, '回地图')));
}

async function chestShow(panel, res, L) {
  const box = h('div', { class: 'chest-wrap' }), txt = h('div', { class: 'chest-txt' }, h('div', { class: 'stars' }, ...[1, 2, 3].map(s => h('span', { class: s <= res.stars ? '' : 'off' }, '★'))),
    h('h2', null, res.first ? `闯关成功：${L.title}` : '再次挑战成功'));
  panel.append(txt, box);
  try {
    await needScript('models/avatar.js');
    const st = new Stage(box, { cam: [0, 2.4, 5.2], target: [0, 0.8, 0], controls: false, aspect: 0.5, shadowSize: 3 });
    st.ground(8, '#F6EBD5', -0.01);
    const base = await K3.obj('avatar', 'chest_base'), lid = await K3.obj('avatar', 'chest_lid');
    lid.position.set(0, 0.72, 0.4);
    const ch = new THREE.Group(); ch.add(base, lid); st.add(ch); ch.rotation.y = -0.35;
    const glow = new THREE.PointLight(0xffd36a, 0, 6); glow.position.set(0, 1.2, 0); st.add(glow);
    Sfx.whoosh(); await st.tween(ch.rotation, { y: 0.15 }, 700, 'back');
    for (let s = 0; s < 3; s++) { await st.tween(ch.rotation, { z: 0.06 }, 90); await st.tween(ch.rotation, { z: -0.06 }, 90); }
    ch.rotation.z = 0; Sfx.star(); st.tween(lid.rotation, { x: -1.9 }, 600, 'back'); st.tween(glow, { intensity: 3 }, 500);
    if (res.gift) {
      const g = await K3.obj('avatar', res.gift), bb = new THREE.Box3().setFromObject(g), sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
      const holder = new THREE.Group(), k = 1.1 / Math.max(sz.x, sz.y, sz.z); g.position.sub(c); holder.add(g); holder.scale.setScalar(0.01); holder.position.set(0, 0.6, 0); st.add(holder);
      st.onFrame(dt => { holder.rotation.y += dt * 1.6; });
      await Promise.all([st.tween(holder.position, { y: 1.75 }, 900, 'out'), st.tween(holder.scale, { x: k, y: k, z: k }, 900, 'back')]);
    }
    st.burst(new THREE.Vector3(0, 1.2, 0), 60);
  } catch (e) { console.error(e); }
  if (res.gift) txt.append(h('div', { class: 'chest-gift' }, h('img', { src: BASE + `img/items/${res.gift}.webp` }),
    h('div', null, h('b', { style: { color: TIERS[ITEM[res.gift].tier].c } }, `【${TIERS[ITEM[res.gift].tier].n}】${ITEM[res.gift].name}`), h('div', { class: 'muted' }, '已经自动穿上，去"我的人物"看看吧！'))));
  if (res.coins) { const c = h('div', { class: 'chest-coins' }, `🪙 +${res.coins} 金币`); txt.append(c); setTimeout(() => Quest.coin(res.coins, '闯关', c), 300); }
  else txt.append(h('div', { class: 'muted' }, '这一关已经拿过宝箱了，星星更多时还能再领金币。'));
  confetti(90);
  if (res.gift) setTimeout(() => ensureSnap(true), 2500);
}

/* ============ 我的人物：换装 + 商店 ============ */
async function viewHero(main) {
  let slot = 'hat';
  const stage = h('div', { class: 'hero-stage' }), info = h('div', { class: 'hero-info' }), grid = h('div', { class: 'shop-grid' }), tabs = h('div', { class: 'sp-tabs' });
  main.append(h('section', { class: 'card hero-wrap' }, h('div', { class: 'hero-left' }, stage, info), h('div', { class: 'hero-right' }, h('h2', null, '🎽 我的装备'), tabs, grid)));
  const view = await avatarView(stage, { spin: false });
  const drawInfo = () => {
    const n = Quest.done(), nt = TIERS.findIndex((t, i) => t && i > 0 && n < t.need);
    info.innerHTML = '';
    info.append(h('div', { class: 'row' }, h('span', { class: 'big-coin' }, '🪙 ', h('b', null, Quest.d.coins)), h('span', { class: 'muted' }, `三科一共闯过 ${n} 关`)),
      nt > 0 ? h('div', null, h('div', { class: 'muted', style: { fontSize: '15px' } }, `再闯 ${TIERS[nt].need - n} 关，解锁【${TIERS[nt].n}】装备`), h('div', { class: 'meter' }, h('i', { style: { width: (n / TIERS[nt].need * 100) + '%', background: TIERS[nt].c } }))) : h('div', { class: 'muted' }, '所有等级的装备都解锁啦！'),
      h('div', { class: 'muted', style: { fontSize: '14px' } }, '金币怎么来：每过一关开宝箱；"今日复习"里每答对一个 +3（每天最多 60）。'),
      h('a', { class: 'btn', href: '#/quest' }, '🗺️ 去闯关'));
  };
  const drawTabs = () => { tabs.innerHTML = ''; for (const [k, n] of SLOTS) tabs.append(h('button', { class: 'btn sm ' + (k === slot ? '' : 'ghost'), onclick: () => { slot = k; drawTabs(); drawGrid(); } }, n)); };
  const drawGrid = () => {
    grid.innerHTML = '';
    for (const it of ITEMS.filter(i => i.slot === slot)) {
      const own = Quest.d.owned.includes(it.id), on = Quest.d.eq[it.slot] === it.id, open = Quest.tierOpen(it.tier), T = TIERS[it.tier];
      const card = h('button', { class: 'shop-item' + (on ? ' on' : '') + (!own && !open ? ' locked' : ''), style: { '--tc': T.c } },
        h('span', { class: 'tier' }, T.n), it.slot === 'aura' ? h('div', { class: 'aura-ico', 'data-k': it.id }) : h('img', { src: BASE + `img/items/${it.id}.webp`, alt: it.name, loading: 'lazy' }),
        h('b', null, it.name), own ? h('span', { class: 'own' }, on ? '✓ 穿着' : '点击穿上') : open ? h('span', { class: 'price' }, '🪙 ' + it.price) : h('span', { class: 'price' }, `🔒 ${T.need} 关解锁`));
      card.onclick = async () => {
        if (own) { Quest.equip(it.id); Sfx.tap(); }
        else if (Quest.buy(it.id)) { Quest.equip(it.id); confetti(50); toast(`买到了：${it.name}！`); }
        else return;
        await view.set(Quest.d.eq); drawGrid(); drawInfo(); $('#coin-count .n') && ($('#coin-count .n').textContent = Quest.d.coins); refreshSnap(view);
      };
      grid.append(card);
    }
  };
  drawTabs(); drawGrid(); drawInfo(); refreshSnap(view);
}
