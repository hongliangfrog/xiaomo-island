# 平台集成（四到六年级）进度

工作流 wf_ea52dee650157bfd（14:16 后中断），续跑工作流 wf_7493ff3f2f63ab08。过程文件：`.agents/tasks/hi-platform/`。

## 第 1 步：调查和计划
- [x] 备份：`.agents/tasks/hi-platform/backup/`（index.html、学习报告.html、web/shared/ 不含 fonts/ 和 agent/audio/、tools/t_{all,links,report,blind,names,quest}.py），用 rsync --ignore-existing，不覆盖已有备份。
- [x] 读必读文件：BRIEF、CONTRACT、总结报告、PROGRESS、PROGRESS-新版、index.html、学习报告.html、hub_spots.js、core.js、quest.js、quest-ui.js、quest-hooks.js、brain.js、report.js、insight.js、xiaomo.js、think.js（SPOT 部分）、6 个测试脚本、safe.sh。grep 写死位置已列（见 plan.md 附录）。
- [x] 18 本书复刻 web/books/{四,五,六}年级{上,下}册/{语文,数学,英语-PEP}/index.html 和 img/p001.webp 全部存在。
- [x] 三年级基线测试 → `.agents/tasks/hi-platform/baseline-tests.md`，日志 `logs/base_t_*.log`。全部通过：t_all 162 页 errors 0（10 个 failed requests 都是小墨服务没开的 api/ping）；t_names 问题 0；t_links 9/9 ok、errors 0；t_blind errors 0（没学到 12 个）；t_report errors 0（9 个栏目、10 条发现）；t_quest 页面错误 0、控制台错误 1 条（同样是小墨 ping 连不上）。t_links/t_blind/t_report/t_quest 是上次会话跑完的，续跑核对过日志完整，且 index.html、学习报告.html、web/shared/、6 个测试脚本和备份一致，没重跑。
- [ ] 计划 → `.agents/tasks/hi-platform/plan.md`
