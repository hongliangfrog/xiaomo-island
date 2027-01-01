# 进度：统编版语文五年级下册（5下 / 5x）
工作流 wf_314ce88d4cae9e9d（hi-yw-5x）。过程文件：`.agents/tasks/hi-yw-5x/`。页面 `web/chinese/五年级下册.html`，STORE_KEY=yw5x-v1。

## 计划（plan 步骤）
- 2026-11-05 规划开始：已读 BRIEF-高年级-语文、CONTRACT-高年级 v2、extract.py。READY-语文.flag 尚未出现。
- PDF 131 页，页宽 521.6；OFF=5 对（书页 1 = PDF 6 第一单元导语页）。目录页 PDF 4–5。
- books_hi.load('5下')：8 单元、23 课（略读 3/8/12/19/20/23；古诗 1、9；文言 15、21），起始页逐项在 PDF 里找到；L11 军神、L17 跳水 标题前 3 字没在文字层直接匹配（待抽取时确认，可能是标题字体/拆字）。书末 识字表 119–120、写字表 121–122、词语表 123–124，正文末页 118（语文园地八书写提示）。PDF 130–131 是版权/封底。
- 第三单元是综合性学习（无课文）：42 遨游汉字王国（导语/活动建议），43–46 汉字真有趣，47–52 我爱你，汉字。
- 字体（和三年级不同，extract.py 的 is_body_font/字号判断不能直接用）：现代文正文 FZSSK/FZSSJW 宋体 14 号（三年级 FZKT 16）；古诗诗句 FZKTJW 18；文言文正文 FZSSJW 14；课题 FZS3 21、诗题 FZS3JW 18、作者 FZFSJW 12；课后题 FZSS 12（三年级 14）；课后题里引用的句子 FZKT 12；阅读提示 FZFS 12；出处 FZFS 10.5；注释 FZFSJW 10.5（"注释"标题 FZSS 10.5，序号 FZSS 8）；识字条 FZKT 18；写字格 FZKT 24；"阅读链接"标题 FZLTHJW 12 + 正文 FZKT 12；拼音 HanyuXi-JZ 10（另有 8.9/9.7/12），PINYIN_MAP 适用；生僻字 FZKTRJK、FZXSSB 也要算正文。书末：识字表 FZKT 18 + 拼音 10.5，"蓝色的字是多音字，不计入生字总数"（要按颜色区分）；写字表/词语表 FZKT 16。综合性学习：FZSSJW 12/14 正文、FZKTJW 14 阅读材料、FZS3JW 16 小标题（"1 字谜七则"）、FZHTJW 16 "活动建议"。
- 17:34 续跑（工作流 wf_12c4d609e8738a3a）计划步重新开始：过程目录 .agents/tasks/hi-yw-5x/ 是空的（上一轮没写出 plan.md）。已读 CONTRACT v2、BRIEF-语文、总结报告 3–5。READY-语文.flag 还没有，CHANGES-共用/REQUESTS 都是空表。上面的字体/页码调查结论沿用，不重做。
