#!/usr/bin/env python3
"""PEP 英语三上/三下 -> web/english/data/units-{上,下}.js + 语音任务（英文童声）"""
import hashlib
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(os.path.dirname(HERE), "web/english")
KID, MAN, WOMAN = "en-US-AnaNeural", "en-US-GuyNeural", "en-US-JennyNeural"

EMOJI = {
    "ruler": "📏", "pencil": "✏️", "eraser": "🧽", "crayon": "🖍️", "bag": "🎒", "pen": "🖊️", "pencil box": "🗃️", "book": "📕", "no": "🙅", "your": "👉",
    "red": "🟥", "green": "🟩", "yellow": "🟨", "blue": "🟦", "black": "⬛", "brown": "🟫", "white": "⬜", "orange": "🟧", "OK": "👌", "mum": "👩",
    "face": "😀", "ear": "👂", "eye": "👁️", "nose": "👃", "mouth": "👄", "arm": "💪", "hand": "✋", "head": "🙆", "body": "🧍", "leg": "🦵", "foot": "🦶", "school": "🏫",
    "duck": "🦆", "pig": "🐷", "cat": "🐱", "bear": "🐻", "dog": "🐶", "elephant": "🐘", "monkey": "🐵", "bird": "🐦", "tiger": "🐯", "panda": "🐼", "zoo": "🦓", "funny": "🤪",
    "bread": "🍞", "juice": "🧃", "egg": "🥚", "milk": "🥛", "water": "💧", "cake": "🍰", "fish": "🐟", "rice": "🍚",
    "brother": "👦", "plate": "🍽️", "UK": "🇬🇧", "Canada": "🇨🇦", "USA": "🇺🇸", "China": "🇨🇳", "she": "👩", "student": "🧑‍🎓", "pupil": "🧒", "he": "👨",
    "teacher": "👩‍🏫", "boy": "👦", "and": "➕", "girl": "👧", "new": "🆕", "friend": "🤝", "today": "📅", "father": "👨", "dad": "👨", "man": "👨", "woman": "👩",
    "mother": "👩", "sister": "👧", "grandmother": "👵", "grandma": "👵", "grandfather": "👴", "grandpa": "👴", "family": "👪", "thin": "🥢", "fat": "🐖", "tall": "🦒",
    "short": "🐁", "long": "🐍", "small": "🐭", "big": "🐘", "giraffe": "🦒", "so": "❗", "children": "🧒", "tail": "🐒", "on": "⬆️", "in": "📥", "under": "⬇️",
    "chair": "🪑", "desk": "🗄️", "cap": "🧢", "ball": "⚽", "car": "🚗", "boat": "⛵", "map": "🗺️", "toy": "🧸", "box": "📦", "pear": "🍐", "apple": "🍎",
    "banana": "🍌", "watermelon": "🍉", "strawberry": "🍓", "grape": "🍇", "buy": "🛒", "fruit": "🍓", "kite": "🪁", "beautiful": "🌸",
}
NUM = {"one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10, "eleven": 11, "twelve": 12,
       "thirteen": 13, "fourteen": 14, "fifteen": 15, "sixteen": 16, "seventeen": 17, "eighteen": 18, "nineteen": 19, "twenty": 20}
UNIT_TITLE = {"上": ["Hello!", "Colours", "Look at me!", "We love animals", "Let's eat!", "Happy birthday!"],
              "下": ["Welcome back to school!", "My family", "At the zoo", "Where is my car?", "Do you like pears?", "How many?"]}
UNIT_ICO = {"上": ["👋", "🎨", "🙆", "🐼", "🍞", "🎂"], "下": ["🏫", "👪", "🦒", "🚗", "🍐", "🔢"]}
UNIT_PAGE = [2, 12, 22, 36, 46, 56]
EXTRA_WORDS = {"下": {2: [("grandmother", "（外）祖母"), ("grandma", "（口语）（外）祖母"), ("grandfather", "（外）祖父"), ("grandpa", "（口语）（外）祖父")],
                      3: [("children", "儿童；孩子们")], 5: [("watermelon", "西瓜")]}}
EXTRA_EXPR = {
    "上": {5: [("I'd like some juice, please.", "请给我一些果汁。"), ("Here you are.", "给你。"), ("Have some bread.", "吃点面包吧。"), ("I'm hungry!", "我饿了！"),
               ("Can I have some water, please?", "请给我一些水好吗？"), ("You're welcome.", "不用谢。")],
           6: [("This one, please.", "请给我这个。"), ("Sure.", "当然可以。"), ("How many plates?", "多少个盘子？"), ("Happy birthday!", "生日快乐！"),
               ("How old are you?", "你几岁了？"), ("I'm six years old.", "我六岁了。")]},
    "下": {5: [("Honey, let's buy some fruit.", "亲爱的，我们买些水果吧。"), ("Do you like oranges?", "你喜欢橙子吗？"), ("Yes, I do. / No, I don't.", "是的，我喜欢。/ 不，我不喜欢。"),
               ("Sorry, I don't like grapes.", "抱歉，我不喜欢葡萄。"), ("Me, neither.", "我也不喜欢。")],
           6: [("How many kites do you see?", "你看见多少只风筝？"), ("The black one is a bird!", "那只黑色的是只鸟！"), ("How many crayons do you have?", "你有多少支蜡笔？"),
               ("Open it and see!", "打开看看吧！")]},
}
# 上册：字母（Letters and sounds，出现在第 2～6 单元）
LETTERS = {2: [("Aa", "ant", "apple"), ("Bb", "book", "bag"), ("Cc", "crayon", "cat"), ("Dd", "dog", "duck")],
           3: [("Ee", "egg", "elephant"), ("Ff", "face", "foot"), ("Gg", "green", "gift"), ("Hh", "hand", "hi"), ("Ii", "ice", "ice cream")],
           4: [("Jj", "jeep", "jump"), ("Kk", "kite", "Kate"), ("Ll", "leg", "long"), ("Mm", "milk", "mum"), ("Nn", "nose", "noodles")],
           5: [("Oo", "orange", "on"), ("Pp", "pig", "pen"), ("Qq", "quiet", "queen"), ("Rr", "red", "rice"), ("Ss", "Sarah", "six"), ("Tt", "ten", "tiger")],
           6: [("Uu", "under", "umbrella"), ("Vv", "vet", "vest"), ("Ww", "water", "wet"), ("Xx", "box", "fox"), ("Yy", "yellow", "yo-yo"), ("Zz", "zoo", "Zip")]}
# 下册：Let's spell（元音字母的短音）
SPELL = {1: ("a", ["cat", "bag", "dad", "hand", "Canada", "panda"]), 2: ("e", ["red", "leg", "ten", "pen", "seven", "pencil"]),
         3: ("i", ["six", "pig", "gift", "milk", "big", "it"]), 4: ("o", ["box", "dog", "doll", "mom", "on", "body", "orange"]),
         5: ("u", ["duck", "cut", "run", "fun", "under", "up"])}


def key(voice, rate, text):
    return hashlib.md5(f"{voice}|{rate}|{text}".encode()).hexdigest()[:12]


def main():
    os.makedirs(os.path.join(APP, "data"), exist_ok=True)
    jobs = {}

    def job(text, voice=KID, rate="-12%"):
        k = key(voice, rate, text)
        jobs[k] = dict(text=text, voice=voice, rate=rate, marks=False)
        return k

    for vol in ("上", "下"):
        src = json.load(open(os.path.join(HERE, f"english-{vol}.json"), encoding="utf-8"))
        units = []
        for n in range(1, 7):
            words = []
            for x in src["words"].get(str(n), []) + [dict(w=w, zh=z) for w, z in EXTRA_WORDS.get(vol, {}).get(n, [])]:
                w = x["w"].strip()
                zh = re.sub(r"\s*p\.\s*\d+.*$", "", x["zh"]).strip()
                if any(y["w"] == w for y in words):
                    continue
                words.append(dict(w=w, zh=zh, e=EMOJI.get(w, ""), num=NUM.get(w), a=job(w)))
            exprs = [dict(en=e["en"].replace("‛", "'"), zh=e["zh"]) for e in src["exprs"].get(str(n), [])]
            if n in EXTRA_EXPR.get(vol, {}) and len(exprs) < 3:
                exprs = [dict(en=e, zh=z) for e, z in EXTRA_EXPR[vol][n]]
            for e in exprs:
                e["a"] = job(e["en"].replace(" / ", ". "), rate="-15%")
            u = dict(n=n, title=UNIT_TITLE[vol][n - 1], ico=UNIT_ICO[vol][n - 1], page=UNIT_PAGE[n - 1], words=words, exprs=exprs,
                     a=job(f"Unit {n}. {UNIT_TITLE[vol][n - 1]}", rate="-15%"))
            if vol == "上" and n in LETTERS:
                u["letters"] = [dict(L=L, ex=[dict(w=w, a=job(w)) for w in ex], a=job(f"{L[0]}, {L[0].lower()}", rate="-20%")) for L, *ex in LETTERS[n]]
            if vol == "下" and n in SPELL:
                v, ws = SPELL[n]
                u["spell"] = dict(v=v, words=[dict(w=w, a=job(w, rate="-25%")) for w in ws])
            units.append(u)
        data = dict(vol=vol, offset=src["offset"], units=units)
        with open(os.path.join(APP, "data", f"units-{vol}.js"), "w", encoding="utf-8") as f:
            f.write("window.EU=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
        print(vol, [(u["n"], len(u["words"]), len(u["exprs"])) for u in units], "无图标:", [w["w"] for u in units for w in u["words"] if not w["e"] and not w["num"]])
    with open(os.path.join(HERE, "chinese", "tts_jobs-英语.json"), "w", encoding="utf-8") as f:
        json.dump(jobs, f, ensure_ascii=False)
    print("英语语音任务", len(jobs))


if __name__ == "__main__":
    main()
