#!/usr/bin/env python3
"""英语岛 v2 数据：课本逐栏目场景 + 对话角色 + 中文 + 语音任务
输入: en_scenes-{上,下}.json（en_scenes.py）、en_cast.json（人工核对的说话人和顺序）、en_fix.json（校对）、
      en_zh*.json（中文）、web/english/data/units-*.js（单词释义）
输出: web/english/data/scenes-{上,下}.js、tools/en_tts_jobs.json
"""
import glob
import hashlib
import json
import os
import re

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
APP = os.path.join(ROOT, "web/english")
OFF = 5

# 角色：显示名、颜色、头像、(声音, 音高, 语速)。孩子的声音用童声；男孩把童声音高降一点
KID_G1, KID_G2 = "en-US-AnaNeural", "en-GB-MaisieNeural"
CAST = {
    "sarah": ("Sarah", "#F2A93B", "👧🏼", (KID_G1, "+0Hz", "-8%")),
    "amy": ("Amy", "#E2574C", "👧", (KID_G2, "+0Hz", "-8%")),
    "chenjie": ("Chen Jie", "#D45D8C", "👧🏻", (KID_G2, "+12Hz", "-8%")),
    "wangtong": ("Wang Tong", "#C05BB0", "👧🏻", (KID_G1, "+14Hz", "-8%")),
    "mike": ("Mike", "#7B5CC9", "👦🏼", (KID_G1, "-28Hz", "-8%")),
    "john": ("John", "#E0A100", "👦🏾", (KID_G2, "-28Hz", "-8%")),
    "binbin": ("Wu Binbin", "#3D8FD1", "👦🏻", (KID_G1, "-20Hz", "-10%")),
    "zhangpeng": ("Zhang Peng", "#2FA58A", "👦🏻", (KID_G2, "-20Hz", "-10%")),
    "sam": ("Sam", "#5DB0E8", "🧒🏼", (KID_G1, "+10Hz", "-6%")),
    "white": ("Miss White", "#2E8B57", "👩🏼‍🏫", ("en-GB-SoniaNeural", "+0Hz", "-10%")),
    "green": ("Miss Green", "#4C9A6A", "👩🏻‍💼", ("en-US-JennyNeural", "+0Hz", "-10%")),
    "jones": ("Mr Jones", "#6B7A8F", "👨🏻‍🏫", ("en-GB-RyanNeural", "+0Hz", "-10%")),
    "mum": ("Mum", "#C46A4E", "👩🏼", ("en-US-AriaNeural", "+0Hz", "-10%")),
    "dad": ("Dad", "#4F6D9A", "👨🏻", ("en-US-GuyNeural", "+0Hz", "-10%")),
    "clerk": ("Shop assistant", "#B5654A", "👩🏻‍🍳", ("en-US-EmmaNeural", "+0Hz", "-8%")),
    "waitress": ("Waitress", "#3F7F5F", "🙋🏻‍♀️", ("en-US-MichelleNeural", "+0Hz", "-8%")),
    "zoom": ("Zoom", "#9A6B43", "🐻", ("en-US-GuyNeural", "-10Hz", "-6%")),
    "zip": ("Zip", "#E8742E", "🐿️", (KID_G2, "+24Hz", "+0%")),
    "zoommum": ("Zoom's mum", "#B07A52", "🐻", ("en-US-AriaNeural", "-10Hz", "-8%")),
    "fakezoom": ("\"Zoom\"", "#8C7B6B", "🐻", (KID_G1, "-28Hz", "-4%")),
    "fakezip": ("\"Zip\"", "#C78B5A", "🐿️", (KID_G2, "-22Hz", "-4%")),
    "rabbit": ("Rabbit", "#9AA3AD", "🐰", (KID_G1, "+34Hz", "+0%")),
    "dog": ("Dog", "#C58F4E", "🐶", ("en-US-RogerNeural", "+8Hz", "-4%")),
    "duck": ("Duck", "#E6B800", "🦆", (KID_G2, "+40Hz", "+4%")),
    "pig": ("Pig", "#E88AA0", "🐷", ("en-US-ChristopherNeural", "+6Hz", "-6%")),
    "horse": ("Horse", "#B5523B", "🐴", ("en-US-BrianNeural", "+0Hz", "-6%")),
    "elephant": ("Elephant", "#7D8B99", "🐘", ("en-US-SteffanNeural", "-14Hz", "-10%")),
    "monkey": ("Monkey", "#9C6B3C", "🐵", ("en-US-AndrewNeural", "+22Hz", "+6%")),
    "bird": ("Bird", "#3DA0D8", "🐦", (KID_G1, "+48Hz", "+4%")),
    "mamabird": ("Mother bird", "#4A90B8", "🐦", ("en-US-EmmaNeural", "+12Hz", "-4%")),
    "bobby": ("Bobby", "#F0B429", "🐣", (KID_G1, "+44Hz", "+0%")),
    "tom": ("Tom the cat", "#333333", "🐱", ("en-US-ChristopherNeural", "-8Hz", "-12%")),
    "all": ("Everyone", "#E5A21B", "🎉", "chorus"),
}
KID = (KID_G1, "+0Hz", "-10%")
WORD = (KID_G1, "+0Hz", "-15%")
TEACHER = ("en-US-JennyNeural", "+0Hz", "-10%")
CHORUS = [(KID_G1, "+0Hz", "-8%"), (KID_G2, "+0Hz", "-8%"), (KID_G1, "-26Hz", "-8%")]


def key(v, text):
    return hashlib.md5(f"{v}|{text}".encode()).hexdigest()[:12]


def say_text(t, SAY):
    """给 TTS 读的文字：去掉 √×、空括号、编号；单个字母读字母名"""
    if t in SAY:
        return SAY[t]
    if re.fullmatch(r"[A-Za-z]", t):
        return t.upper() + "."
    m = re.fullmatch(r"([A-Z])([a-z])", t)
    if m and m.group(1).lower() == m.group(2):
        return f"{m.group(1)}, {m.group(1).lower()}."
    s = re.sub(r"\((√|×|√\)|\s*)\)|[√×]", "", t)
    s = re.sub(r"^\d+\.\s*", "", s)
    s = re.sub(r"\(([^)]*)\)", r"\1", s)
    s = s.replace("_", "")
    s = re.sub(r"\s+", " ", s).strip()
    return s if re.search(r"[A-Za-z0-9]", s) and not re.fullmatch(r"[A-D]\.", t) else ""


def cover_color(img, bb):
    """气泡底色：文字框外面一圈像素的中位数"""
    W, H = img.size
    x0, y0, x1, y1 = int(bb[0] * W) - 5, int(bb[1] * H) - 5, int(bb[2] * W) + 5, int(bb[3] * H) + 5
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W - 1, x1), min(H - 1, y1)
    px = []
    for x in range(x0, x1, 2):
        px += [img.getpixel((x, y0)), img.getpixel((x, y1))]
    for y in range(y0, y1, 2):
        px += [img.getpixel((x0, y)), img.getpixel((x1, y))]
    c = [sorted(p[i] for p in px)[len(px) // 2] for i in range(3)]
    return "#%02x%02x%02x" % tuple(c)


def main():
    cast = json.load(open(os.path.join(HERE, "en_cast.json"), encoding="utf-8"))
    fix = json.load(open(os.path.join(HERE, "en_fix.json"), encoding="utf-8"))
    SAY = json.load(open(os.path.join(HERE, "en_say.json"), encoding="utf-8"))
    ZH = {}
    for f in sorted(glob.glob(os.path.join(HERE, "en_zh*.json"))):
        ZH.update(json.load(open(f, encoding="utf-8")))
    WZ = {}
    for vol in ("上", "下"):
        s = open(os.path.join(APP, "data", f"units-{vol}.js"), encoding="utf-8").read()
        for u in json.loads(s[s.index("=") + 1:].rstrip().rstrip(";"))["units"]:
            for w in u["words"]:
                WZ[w["w"].lower()] = w["zh"]
    jobs, miss_zh = {}, set()

    def job(text, v):
        if v == "chorus":
            k = key("chorus", text)
            jobs[k] = dict(text=text, chorus=[list(x) for x in CHORUS])
        else:
            k = key("|".join(v), text)
            jobs[k] = dict(text=text, voice=v[0], pitch=v[1], rate=v[2])
        return k

    for vol in ("上", "下"):
        units = json.load(open(os.path.join(HERE, f"en_scenes-{vol}.json"), encoding="utf-8"))
        imgdir = os.path.join(ROOT, f"web/books/三年级{vol}册/英语-PEP/img")
        out_units, n_items, n_dlg = [], 0, 0
        for U in units:
            secs = []
            for s in U["secs"]:
                sid = f"{vol}{s['id']}"
                order = {i: (k, w) for k, (i, w) in enumerate(cast.get(sid, []))}
                shots = []
                for j, sh in enumerate(s["shots"]):
                    img = Image.open(os.path.join(imgdir, f"p{sh['p'] + OFF:03d}.webp")).convert("RGB")
                    items = []
                    for i, it in enumerate(sh["items"]):
                        fk = sid + (f".{j}" if j else "") + f"#{i}"
                        t = fix.get(fk, it["t"]).replace("Ok !", "OK!")
                        o = order.get(i) if j == 0 else None
                        x = dict(t=t, bb=it["bb"])
                        if it["k"] == "h2":
                            x["k"] = "i"
                        elif it["k"] == "word":
                            x["k"] = "w"
                        zh = ZH.get(t) or WZ.get(t.lower().strip(".!?")) or ""
                        if not zh and not re.fullmatch(r"[A-Za-z]{1,2}( [A-Za-z]{1,2})*|[A-D]\.", t):
                            miss_zh.add(t)
                        if zh:
                            x["zh"] = zh
                        st = say_text(t, SAY)
                        if st:
                            v = CAST[o[1]][3] if o else TEACHER if it["k"] == "h2" else WORD if len(st.split()) <= 2 else KID
                            x["a"] = job(st, v)
                            if st != t:
                                x["s"] = 1  # 读的和显示的不一样：字幕不做逐词高亮
                        if o:
                            x["o"], x["w"] = o
                            n_dlg += 1
                        x["c"] = cover_color(img, it["bb"])
                        items.append(x)
                        n_items += 1
                    shots.append(dict(p=sh["p"], top=sh["top"], bottom=sh["bottom"], items=items))
                part = s["part"] or ("A" if s["kind"] != "opener" and isinstance(U["u"], int) else "")
                secs.append(dict(id=s["id"], name=s["name"], kind=s["kind"], part=part, shots=shots, dlg=bool(order)))
            out_units.append(dict(u=U["u"], secs=secs))
        data = dict(vol=vol, img=f"../books/三年级{vol}册/英语-PEP/img/", off=OFF,
                    cast={k: dict(n=v[0], c=v[1], e=v[2]) for k, v in CAST.items()}, units=out_units)
        with open(os.path.join(APP, "data", f"scenes-{vol}.js"), "w", encoding="utf-8") as f:
            f.write("window.ES=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
        print(vol, "栏目", sum(len(u["secs"]) for u in out_units), "文字块", n_items, "对话句", n_dlg)
    # 3D 小屋补录的句子（口令、回答）
    extra = []
    extra += [f"Show me your {w}." for w in ("ruler", "pencil", "eraser", "crayon", "bag", "pen", "pencil box", "book")]
    extra += [f"Show me {w}." for w in ("red", "green", "yellow", "blue", "black", "brown", "white", "orange")]
    extra += [f"Show me {w}." for w in ("one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")]
    extra += [f"Touch your {w}." for w in ("head", "face", "ear", "eye", "nose", "mouth", "arm", "hand", "body", "leg", "foot")]
    extra += ["I'm from the UK.", "I'm from Canada.", "I'm from the USA.", "I'm from China."]
    extra += [f"This is my {w}." for w in ("father", "mother", "brother", "sister", "grandmother", "grandfather")] + ["This is a man.", "This is a woman."]
    extra += [f"It's {w}." for w in ("tall", "short", "fat", "thin", "big", "small", "long")]
    places = ("on the desk", "in the desk", "under the desk", "on the chair", "under the chair", "in the toy box")
    extra += [f"Put the {w} {p}." for w in ("car", "ball", "cap", "boat") for p in places] + [f"It's {p}." for p in places]
    extra += ["How many balloons do you see?"]
    esay = {t: job(t, KID) for t in extra}
    with open(os.path.join(APP, "data", "extra-say.js"), "w", encoding="utf-8") as f:
        f.write("window.ESAY=" + json.dumps(esay, ensure_ascii=False, separators=(",", ":")) + ";\n")
    json.dump(jobs, open(os.path.join(HERE, "en_tts_jobs.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print("语音任务", len(jobs), "缺中文", len(miss_zh), sorted(miss_zh)[:40])


if __name__ == "__main__":
    main()
