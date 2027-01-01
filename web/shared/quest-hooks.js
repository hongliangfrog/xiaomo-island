'use strict';
/* 各科共用：复习答对"到期"的内容给金币；路由表 */
(function () {
  const g = SRS.grade.bind(SRS);
  SRS.grade = function (id, ok, n) {
    const it = this.get(id), wasDue = it && it.due <= Date.now() && (it.ok + it.bad) > 0;
    g(id, ok, n);
    if (wasDue) Quest.review(ok);
  };
})();
window.ROUTES = window.ROUTES || {};
/** 某个科目注册闯关路由：levels() 返回关卡数组 */
function questRoutes(levels, mapOpts) {
  ROUTES.quest = (main, p) => {
    const ls = levels();
    if (p[1]) { runLevel(main, ls, decodeURIComponent(p[1])); const L = ls.find(l => l.id === decodeURIComponent(p[1])); return [['闯关', '#/quest'], [L ? L.title : '']]; }
    viewQuestMap(main, ls, mapOpts); return [['闯关模式']];
  };
  ROUTES.hero = main => { viewHero(main); return [['我的人物']]; };
}
