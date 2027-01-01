"""检查语文专题互动（App 的 ui/yuwen/YwData.kt）要读的句子，在新版课文里都找得到（找不到就只能用系统朗读，而且可能是课文改过了）。
用法：tools/.venv/bin/python tools/t_yw_special.py"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KT = open(os.path.join(ROOT, "android/app/src/main/java/com/ailearn/xiaomo/ui/yuwen/YwData.kt"), encoding="utf-8").read()
YW = json.load(open(os.path.join(ROOT, "android/app/src/main/assets/content/yuwen.json"), encoding="utf-8"))
LES = {l["n"]: l for u in YW["units"] for l in u["lessons"]}


def text(n):
    return [p["t"].replace("\n", "") for p in LES[n]["paras"]]


def block(name):
    """取出 `val NAME = ...` 到下一个顶层 val/const/data class 之间的代码。"""
    m = re.search(rf"^(val|const val) {name}\b.*?(?=^(?:val|const val|data class|private fun) |\Z)", KT, re.S | re.M)
    return m.group(0) if m else ""


bad = 0


def check(n, phrases, what):
    global bad
    ps = text(n)
    for ph in phrases:
        hit = next((i for i, t in enumerate(ps) if ph in t), None)
        if hit is None:
            bad += 1
            print(f"  ✗ 第{n}课《{LES[n]['title']}》{what}：找不到「{ph}」")
    print(f"第{n}课《{LES[n]['title']}》{what}：{len(phrases)} 句")


# 分类游戏里 say=true 的卡片
for name, n in (("SORT_CUINIAO", 14), ("SORT_SIJI", 18), ("SORT_HK", 19), ("SORT_ZHENGQI", 24)):
    b = block(name)
    assert "say = true" in b, name
    check(n, [x.split("|")[-1] for x in re.findall(r'"([^"]+)" to "', b)], name)
for name, n in (("SOUND_QIU", 7), ("SOUND_NATURE", 21)):
    check(n, [m[5] for m in re.findall(r'SoundItem\("([^"]*)", "([^"]*)", "([^"]*)", "([^"]*)", "([^"]*)", "([^"]*)"', block(name))], name)
check(6, re.findall(r'PaintTarget\("[^"]+", "[^"]+", listOf\([^)]*\), "([^"]+)"\)', block("PAINT")), "PAINT")
check(12, re.findall(r'CowStep\("[^"]+", "[^"]+", "([^"]+)"\)', block("COW_STEPS")), "COW_STEPS")
check(15, re.findall(r'"([^"]+)"', block("DL_SAY")) + re.findall(r'"([^"]+)"', block("DL_WIN")), "DL_SAY")
check(23, [a.split("，")[0] for a in re.findall(r'"([^"]+)" to "', block("SIMA"))], "SIMA")
# 找关键句：段号在范围内
for n, ks in ((16, [1, 3, 4]), (17, [3, 4, 5]), (19, [1, 2, 3])):
    if max(ks) >= len(text(n)):
        bad += 1
        print(f"  ✗ 第{n}课找关键句的段号超出范围")
print("全部找到 ✓" if not bad else f"有 {bad} 处找不到")
sys.exit(1 if bad else 0)
