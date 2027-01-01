'use strict';
/* ============ 新版（2024）课本：旧版做好的本领、实验室挂到新单元；这本书里没有的先藏起来（unit = 0）
   新版单元：一 观察物体、二 混合运算、三 毫米分米和千米（含 曹冲称象的故事）、四 多位数乘一位数（含 数字编码）、
   五 线和角、六 分数的初步认识、七 复习与关联 ============ */
if (window.ED) {
  const U = { ruler: 3, unitpick: 3, lenconv: 3, mulOral: 4, colMul: 4, mulZero: 4, mulEst: 4, mulWord: 4, code: 4, fracRead: 6, fracCmp: 6, fracAdd: 6, fracOf: 6, fracOfN: 6 };
  const NEW = new Set(['viewWho', 'viewGuess', 'dice', 'cubeNet', 'mixOrder', 'mixCalc', 'mixParen', 'mixWord', 'massSwap', 'massUnit', 'lineKind', 'lineCount', 'angleKind', 'angleCount', 'combo']);
  for (const s of Object.values(SK)) if (!NEW.has(s.id)) s.unit = U[s.id] || 0;
  SK.lenconv && (SK.lenconv.name = '长度单位换算');
  const byName = {}; for (const arr of Object.values(LABS)) for (const L of arr) byName[L.name] = L;
  for (const k of Object.keys(LABS)) delete LABS[k];
  const put = (u, ...names) => names.forEach(n => byName[n] && (LABS[u] ??= []).push(byName[n]));
  put(3, '尺子放大镜', '3D 天平：克和千克');
  put(4, '面积图看乘法', '3D 方块阵：乘法拆开算');
  put(6, '切蛋糕', '3D 分数蛋糕', '3D 分数披萨店');
  put(7, '3D 数轴小青蛙');
  if (typeof outfitLab === 'function') lab(7, '🎩', '3D 搭配：帽子和衣服', '给闯关人物换装，有序地数一共几种', outfitLab);
}
