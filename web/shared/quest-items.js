'use strict';
/* ============ 闯关模式：装备目录 ============ */
const SLOTS = [['hat', '帽子'], ['outfit', '衣服'], ['cape', '披风'], ['hand', '手持'], ['back', '背饰'], ['shoes', '鞋子'], ['pet', '宠物'], ['base', '底座'], ['aura', '光环'], ['hair', '发型']];
const TIERS = [null, { n: '普通', c: '#9AA3AD', need: 0 }, { n: '精良', c: '#2FA58A', need: 4 }, { n: '稀有', c: '#3D8FD1', need: 12 }, { n: '史诗', c: '#8E6BCF', need: 25 }, { n: '传说', c: '#E5A21B', need: 45 }];
const ITEMS = [
  ['hair_short', '短发', 1, 0], ['hair_pony', '马尾辫', 1, 0], ['hair_bun', '丸子头', 1, 0],
  ['hat_cap', '红色鸭舌帽', 1, 80], ['hat_explorer', '探险家草帽', 2, 200], ['hat_grad', '学士帽', 3, 450], ['hat_helmet', '骑士头盔', 4, 900], ['hat_crown', '宝石王冠', 5, 1800], ['hat_star', '星辰王冠', 5, 2600],
  ['outfit_tee', '蓝色T恤', 1, 0], ['outfit_overall', '背带裤', 1, 120], ['outfit_explorer', '探险服', 2, 260], ['outfit_armor', '银色铠甲', 3, 600], ['outfit_robe', '星空魔法袍', 4, 1200], ['outfit_gold', '黄金战甲', 5, 2400],
  ['cape_red', '红披风', 2, 220], ['cape_silk', '蓝丝绸披风', 3, 520], ['cape_gold', '金色披风', 4, 1100], ['cape_star', '银河披风', 5, 2200],
  ['hand_pencil', '大铅笔', 1, 60], ['hand_brush', '神笔', 2, 180], ['hand_wand', '魔法棒', 3, 420], ['hand_sword', '勇者之剑', 4, 950], ['hand_staff', '星辰法杖', 5, 2000],
  ['back_bag', '小书包', 1, 100], ['back_rocket', '火箭背包', 3, 700], ['back_angel', '天使翅膀', 4, 1400], ['back_phoenix', '凤凰之翼', 5, 2800],
  ['shoes_sneaker', '小白鞋', 1, 0], ['shoes_boot', '探险靴', 2, 160], ['shoes_gold', '黄金靴', 4, 800], ['shoes_wing', '飞翼靴', 5, 1600],
  ['pet_ink', '小墨', 1, 150], ['pet_cat', '橘猫', 2, 300], ['pet_panda', '熊猫宝宝', 3, 650], ['pet_dragon', '小青龙', 4, 1300], ['pet_phoenix', '小凤凰', 5, 3000],
  ['base_grass', '草地', 1, 0], ['base_stone', '石台', 2, 140], ['base_cloud', '云朵', 3, 500], ['base_crystal', '水晶台', 4, 1000], ['base_gold', '黄金台座', 5, 2000],
  ['aura_spark', '星光', 3, 600], ['aura_rainbow', '彩虹光环', 4, 1500], ['aura_gold', '金色光柱', 5, 3200],
].map(([id, name, tier, price]) => ({ id, name, tier, price, slot: id.split('_')[0] }));
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
/* 每过一关打开一个宝箱：按这个顺序送装备（传说级只能用金币买） */
const GIFTS = ['hand_pencil', 'hat_cap', 'back_bag', 'pet_ink', 'base_stone', 'outfit_overall', 'shoes_boot', 'hand_brush', 'hat_explorer', 'cape_red',
  'outfit_explorer', 'pet_cat', 'hat_grad', 'hand_wand', 'base_cloud', 'cape_silk', 'aura_spark', 'outfit_armor', 'pet_panda', 'back_rocket',
  'hat_helmet', 'hand_sword', 'shoes_gold', 'base_crystal', 'cape_gold', 'outfit_robe', 'pet_dragon', 'back_angel', 'aura_rainbow'];
