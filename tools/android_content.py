#!/usr/bin/env python3
"""生成安卓 App 的内容资源（三年级上册，2024 新版课本）-> android/app/src/main/assets/
来源：网页版整理好的新版课本数据（web/chinese/data/content-新上.js、extras-新上.js；web/english/data/units-外研上.js、scenes-外研上.js）
     和课本页图（web/books/三年级上册新版/*/img）。课本内容只供自家孩子学习使用，安装包不要外传。
本文件里写的是小墨自己的东西：理解题、古诗白话、口语习作的步骤、每课的“精髓”和讨论题、边读边猜的停顿点。
用法：tools/.venv/bin/python tools/android_content.py
"""
import glob
import json
import os
import re
import shutil

from pypinyin import Style, pinyin

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "android/app/src/main/assets")
HZ_NPM = "/data/devtools/hzdata/package"
WM = "仅供个人学习使用，未经授权不得另做他用"
TONES = "āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ"


def load_js(p):
    s = open(os.path.join(ROOT, p), encoding="utf-8").read()
    return json.loads(s[s.index("{"):s.rindex("}") + 1])


YW = load_js("web/chinese/data/content-新上.js")
YX = json.loads(open(os.path.join(ROOT, "web/chinese/data/extras-新上.js"), encoding="utf-8").read().split("=", 1)[1].strip().rstrip(";"))
AUD = load_js("web/chinese/data/audio.js")
EU = load_js("web/english/data/units-外研上.js")
ES = load_js("web/english/data/scenes-外研上.js")
HZ = {}
for f in glob.glob(os.path.join(ROOT, "web/chinese/data/hz/b*.js")):
    HZ.update(load_js(os.path.relpath(f, ROOT)))
YW_AUD, EN_AUD, YW_PAGES, EN_PAGES, EN_ORIG = set(), set(), set(), set(), set()


def clean(s):
    return (s or "").replace(WM, "").strip()


def ya(a):
    """语文音频：文件存在才用。"""
    if a and os.path.exists(os.path.join(ROOT, "web/chinese/media/audio", a + ".mp3")):
        YW_AUD.add(a)
        return a
    return None


def ea(a):
    if a and os.path.exists(os.path.join(ROOT, "web/english/media/audio", a + ".mp3")):
        EN_AUD.add(a)
        return a
    return None


def wy(o):
    """外研社官方录音（web/english/media/wy）：文件存在才用。"""
    if o and os.path.exists(os.path.join(ROOT, "web/english/media/wy", o + ".mp3")):
        EN_ORIG.add(o)
        return o
    return None


def opt(**kw):
    """去掉空值（None、False、空字符串、空列表）。注意 0 要保留（0 == False）。"""
    return {k: v for k, v in kw.items() if not (v is None or v is False or (isinstance(v, (str, list, dict)) and len(v) == 0))}


def fix_py(t, py):
    """网页数据里有少数几个字的拼音把两个音节粘在一起（如 典=qìngdiǎn），按上下文重算。"""
    out = list(py)
    ctx = None
    for i, (ch, p) in enumerate(zip(t, py)):
        if "\u4e00" <= ch <= "\u9fff" and (sum(c in TONES for c in p) > 1 or len(p) > 7 or not p):
            ctx = ctx or pinyin(t, style=Style.TONE, errors=lambda s: [""] * len(s))
            out[i] = ctx[i][0] if i < len(ctx) else p
    return out


# ---------------- 小墨写的内容 ----------------
MEANING = {  # 古诗白话（小墨的讲法）
    "望洞庭": ["湖水和秋月的光交融在一起，十分和谐；", "湖面没有风，平静得像一面没磨过的铜镜。", "远远望去，洞庭湖的山水一片翠绿，", "君山就像白银盘里放着的一颗青螺。"],
    "山行": ["沿着弯弯曲曲的石头小路，往深秋的山上走，", "白云生出的地方，有几户人家。", "停下车来，是因为喜爱这傍晚的枫树林，", "被霜打过的枫叶，比二月的春花还要红。"],
    "夜书所见": ["秋风吹着梧桐叶，萧萧作响，送来阵阵寒意；", "江上的秋风，让出门在外的人想念家乡。", "料想是有孩子在拨着灯火捉蟋蟀，", "夜深了，篱笆边还亮着一点灯光。"],
    "鹿柴": ["空荡荡的山里看不见一个人，", "只听见有人说话的声音。", "傍晚的阳光照进幽深的树林，", "又照在树下的青苔上。"],
    "望天门山": ["长江像把天门山从中间劈开，", "碧绿的江水向东流到这里，又回旋着流过。", "两岸的青山相对着，一齐出现在眼前，", "一只小船从太阳升起的地方驶来。"],
    "饮湖上初晴后雨": ["晴天，西湖水波荡漾，闪着光，真好看；", "下雨时，远山朦朦胧胧，也很奇妙。", "要是把西湖比作美女西施，", "不管淡妆还是浓妆，都一样美。"],
}

# 理解题：第一个选项是正确答案（App 里打乱）。都按新版课文核对过。
Q = {
    1: [("大青树下的小学里，有哪些民族的同学？", "汉族、傣族、景颇族、阿昌族、德昂族|只有汉族|只有傣族"),
        ("下课了，大家在大青树下做什么？", "跳孔雀舞、摔跤、做游戏|写作业|睡午觉")],
    2: [("诗里的花孩子们在哪里上学？", "地下的学校|河边的学校|树上的学校"), ("什么时候花孩子们“放学”，冲出来跳舞？", "六月的阵雨落下的时候|下雪的时候|月亮出来的时候")],
    3: [("孙中山为什么要问先生？", "书背得出，却不懂书里的意思|想偷懒不背书|忘了书在哪儿"), ("“学问学问，”后面一句是？", "不懂就要问|边学边问|学了要问")],
    4: [("“停车坐爱枫林晚”的“坐”是什么意思？", "因为|坐下|座位"), ("《望洞庭》把君山比作什么？", "白银盘里一青螺|一面镜子|一座高楼")],
    5: [("课文里的“金色巴掌”是什么？", "法国梧桐的落叶|小朋友的手|金色的地砖"), ("这天上学前，夜里发生了什么？", "一夜秋风，一夜秋雨|下了一场大雪|刮了沙尘暴")],
    6: [("秋天的雨把黄色给了谁？", "银杏树|枫树|菊花"), ("课文说秋天的雨是一把什么？", "钥匙|雨伞|扇子")],
    7: [("“刷刷”是谁的声音？", "黄叶道别的话音|蟋蟀的歌声|大雁的叮咛"), ("这首诗邀请我们做什么？", "走进秋天，去听秋的声音|待在家里|去游泳")],
    8: [("第一个请老屋别倒下的是谁？", "小猫|老母鸡|小蜘蛛"), ("老屋为什么到现在还站着？", "小蜘蛛的故事一直没讲完|有人把它修好了|它不想倒了")],
    9: [("陶陶想去参加谁的婚礼？", "狮王二十八世|大象国王|兔子姐姐"), ("大家都劝陶陶别去，陶陶怎么做？", "坚持一步一步往前走|马上回家|请乌鸦背她")],
    10: [("小狗先后跟谁学过叫？", "小公鸡、杜鹃、小母牛|小猫、小鸭、小羊|狐狸、猎人、农夫"), ("故事最后，小狗听见了什么叫声？", "汪汪|喔喔喔|咕咕")],
    11: [("宝葫芦的故事是谁讲给王葆听的？", "奶奶|爸爸|老师"), ("王葆遇到难事时，常常怎么想？", "要是我有一个宝葫芦就好了|我不做了|我去问同学")],
    12: [("红头是怎么进到牛肚子里的？", "和草一起被大黄牛卷到嘴里|自己钻进去的|被风吹进去的"), ("青头说牛有几个胃室？", "四个|一个|两个")],
    13: [("蚂蚁队长宣布了什么？", "只许出力，不许偷嘴|大家快吃奶酪|今天休息"), ("那点儿奶酪渣，蚂蚁队长让谁吃了？", "年龄最小的蚂蚁|它自己|谁都没吃")],
    14: [("“我”在船上看到的鸟是什么鸟？", "翠鸟|麻雀|燕子"), ("翠鸟是怎样捉鱼的？", "冲进水里，用长嘴衔起小鱼|用脚踩住鱼|等鱼跳上船")],
    15: [("草地为什么一会儿绿、一会儿金黄？", "蒲公英的花早晚合拢、中午张开|有人给草地涂了颜色|太阳把草晒黄了"), ("兄弟俩常玩什么游戏？", "把蒲公英的茸毛吹到对方脸上|踢足球|捉迷藏")],
    16: [("西沙群岛是个怎样的地方？", "风景优美、物产丰富|寒冷少雨|人很多的城市"), ("西沙群岛的海水是什么样的？", "五光十色，瑰丽无比|又黑又浑|总是白色的")],
    17: [("小城的庭院里栽了哪些树？", "桉树、椰子树、橄榄树、凤凰树|松树、柏树、杨树|苹果树、梨树"), ("课文最后说这座小城怎么样？", "又美丽又整洁|又热闹又拥挤|又冷又干")],
    18: [("课文是按什么顺序写小兴安岭的？", "春、夏、秋、冬|早、中、晚|东、南、西、北"), ("课文说小兴安岭是什么？", "美丽的大花园，也是巨大的宝库|一片沙漠|一条大河")],
    19: [("人们爱把香港称作什么？", "美食天堂|冰雪世界|沙漠绿洲"), ("每当夜幕降临，香港成了什么？", "灯的海洋|一片漆黑|雪的世界")],
    20: [("“但闻人语响”的“但”是什么意思？", "只|但是|可是"), ("《饮湖上初晴后雨》把西湖比作谁？", "西子（西施）|嫦娥|织女")],
    21: [("课文里，谁被称为大自然的“歌手”？", "动物|风|水"), ("风和水在课文里被比作什么？", "大自然的音乐家|大自然的画家|大自然的厨师")],
    22: [("课文里“读不完的大书”指什么？", "大自然|图书馆|一本字典"), ("作者觉得大自然这本书怎么样？", "有无穷的奥秘、无尽的乐趣|很快就读完了|很无聊")],
    23: [("“众皆弃去”是什么意思？", "大家都丢下他离开了|大家都哭了|大家都去救他"), ("司马光是怎样救小伙伴的？", "拿石头砸破水缸|跳进水缸里|去喊大人")],
    24: [("童第周刚进中学，第一学期平均成绩是多少？", "45 分|100 分|80 分"), ("童第周心里一直记着哪句话？", "一定要争气|差不多就行|别人笑我也没关系")],
    25: [("白求恩大夫在手术台旁连续工作了多久？", "六十九个小时|一个小时|一整年"), ("白求恩为什么不肯离开手术台？", "手术台是医生的阵地，像战士不离开阵地一样|手术台很舒服|他不知道有危险")],
    26: [("这个粗瓷大碗，赵一曼用过几次？", "只用过一次|天天用|从来没用过"), ("后来这个大碗变成了什么？", "七班的菜盆|赵一曼的饭碗|一个花盆")],
}

# 每课的精髓（一两句话，讨论时给小墨看）和讨论题（问小墨的快捷提问）
ESS = {
    1: ("不同民族的孩子在同一所学校里上学、做游戏，像一家人。作者用“早晨上学、课上、下课”的顺序，写出了校园的美和孩子们的团结友爱。",
        ["为什么说这是一所“边疆的小学”？", "课文里哪个句子让你觉得很新鲜？", "你们学校有什么特别的地方？"]),
    2: ("诗人泰戈尔把花朵想象成在地下上学的孩子，雨一来就“放学”冲出来跳舞。用孩子的眼睛看世界，平常的东西也会变得神奇。",
        ["花为什么像孩子一样？", "“放学”的花孩子在做什么？", "你还能把什么想象成小朋友？"]),
    3: ("孙中山小时候宁可挨打也要弄懂书里的意思。学习不只是背下来，更要弄懂；不懂就问，是勇敢，也是好方法。",
        ["孙中山为什么不怕挨打也要问？", "你有过不懂又不敢问的时候吗？", "怎样提问别人更愿意回答？"]),
    4: ("三首诗写了秋天三种不同的美：洞庭湖的秋月、山中的红叶、秋夜的思乡。诗人把看到的画面和心里的感受写在一起。",
        ["三首诗里，你最想去哪个地方？", "“霜叶红于二月花”美在哪里？", "《夜书所见》的诗人为什么想家？"]),
    5: ("一片片落叶被作者写成“金色的小巴掌”，平常的水泥道一下子变美了。留心观察、用新鲜的比喻，生活处处都有美。",
        ["为什么说落叶像“小巴掌”？", "作者上学路上的心情怎么样？", "你上学的路上见过什么美景？"]),
    6: ("秋雨像一把钥匙，打开了秋天的大门；它带来了五彩的颜色、香甜的气味，也带来了冬天的消息。作者用想象把看不见的“秋天”写活了。",
        ["秋天的雨把哪些颜色送给了谁？", "为什么说秋雨是“钥匙”？", "你闻到过秋天的什么气味？"]),
    7: ("这首诗请我们用耳朵去发现秋天：黄叶道别、蟋蟀振翅、大雁叮咛……秋的声音在每个角落，只要用心听。",
        ["你最喜欢哪一种秋的声音？", "你能仿写一节“听听，秋的声音”吗？", "为什么说秋的声音在“每一片叶子里”？"]),
    8: ("老屋一次次想倒下，又一次次为别人留下来。它很老了，却总在帮助弱小。读的时候可以根据题目、插图和前面的情节，去猜后面会发生什么。",
        ["你是根据什么猜到老屋会答应的？", "老屋是一个怎样的“人”？", "小蜘蛛的故事为什么一直讲不完？"]),
    9: ("小乌龟陶陶爬得很慢，大家都劝她别去，她却说“我的决定是不可改变的”。只要认定了目标，一步一步坚持，就有希望。",
        ["陶陶为什么叫“犟”龟？", "你猜陶陶最后能赶上婚礼吗？为什么？", "犟是好事还是坏事？"]),
    10: ("不会叫的小狗跟小公鸡、杜鹃、小母牛学叫，都学得不对头。学别人之前，要先想想自己是谁、适合什么。故事没写完，结局留给我们去猜。",
         ["小狗为什么总也学不会？", "你猜故事最后的结局是什么？", "你觉得小狗应该怎么学？"]),
    11: ("王葆是个普通的孩子，他常想“要是有个宝葫芦就好了”。这是一篇童话的开头：想象很奇妙，可真正的本领要靠自己。",
         ["如果你有宝葫芦，你想要什么？", "王葆为什么想要宝葫芦？", "你猜有了宝葫芦，王葆会遇到什么事？"]),
    12: ("小蟋蟀红头被牛吞进肚子，青头一路鼓励它、给它出主意，帮它逃了出来。真正的朋友危急时不离不弃，而且知识能救命。",
         ["红头在牛肚子里走了一条什么路线？", "青头是一个怎样的朋友？", "这个故事里有哪些科学知识？"]),
    13: ("蚂蚁队长规定“不许偷嘴”，自己面对香喷喷的奶酪也忍住了，最后把奶酪渣给了最小的蚂蚁。当队长要以身作则。",
         ["蚂蚁队长心里经历了什么斗争？", "你喜欢蚂蚁队长吗？为什么？", "说到做到为什么重要？"]),
    14: ("作者坐船时留心观察，把翠鸟的颜色、样子、捕鱼动作写得清清楚楚。观察要仔细，还可以一边看一边想。",
         ["翠鸟捉鱼用了哪些动作？", "作者看到翠鸟时心里在想什么？", "你仔细观察过什么小动物？"]),
    15: ("草地一会儿绿一会儿金黄，作者仔细观察，发现是蒲公英的花早晚合拢、中午张开。好奇心和观察，能让人发现大自然的秘密。",
         ["作者是怎样发现草地的秘密的？", "蒲公英的花像什么？", "你发现过身边的什么“秘密”？"]),
    16: ("西沙群岛风景优美、物产丰富。课文先总后分，每一段都围绕一个意思来写，最后表达对祖国海岛的热爱。",
         ["每一段的关键句是哪一句？", "西沙群岛的海里有哪些宝贝？", "为什么说西沙群岛是“可爱的地方”？"]),
    17: ("作者从海边写到小城，从庭院写到公园和街道，写出了海滨小城的美丽和整洁，字里行间都是对家乡的喜爱。",
         ["海滨小城有哪些美的地方？", "哪句话写出了小城的整洁？", "你的家乡哪里最美？"]),
    18: ("课文按春夏秋冬的顺序，写出小兴安岭一年四季的美景和物产。它是一座美丽的大花园，也是一座巨大的宝库。",
         ["小兴安岭四个季节各有什么不同？", "为什么说它是“巨大的宝库”？", "你最想在哪个季节去小兴安岭？"]),
    19: ("香港是贸易中心、美食天堂、旅游胜地，夜晚是灯的海洋。它是祖国南海之滨的一颗明珠，1997 年回到了祖国怀抱。",
         ["课文从哪几个方面介绍香港？", "为什么说香港是“璀璨的明珠”？", "金紫荆雕塑有什么来历？"]),
    20: ("三首诗写大自然：幽静的空山、雄伟的天门山、晴雨都美的西湖。诗人用很少的字，画出了一幅幅画。",
         ["《鹿柴》为什么只写听到的声音？", "“两岸青山相对出”，山会动吗？", "西湖晴天和雨天各美在哪里？"]),
    21: ("风是音乐家，水是音乐家，动物是歌手。作者把大自然的声音写成了一场音乐会，每段第一句就说清了这一段的意思。",
         ["每一段的第一句有什么作用？", "你听过大自然的什么声音？", "你能用“……是大自然的……”说一句话吗？"]),
    22: ("大自然是一本读不完的大书：天上的云、地上的花草、身边的小动物都藏着秘密。多观察、多发现，就是在读这本书。",
         ["作者从大自然里“读”到了什么？", "为什么说这本书“读不完”？", "你在大自然里发现过什么有趣的事？"]),
    23: ("小伙伴掉进大水缸，别人吓跑了，司马光沉着冷静，用石头砸破水缸救了人。遇到危险不慌张，想出好办法。",
         ["司马光为什么不去拉，而是砸缸？", "“众皆弃去”说明了什么？", "遇到危险，我们应该怎么办？"]),
    24: ("童第周刚上中学时成绩很差，他发奋学习赶了上来；到国外留学，又做成了别人没做成的实验，为中国人争了气。",
         ["童第周两次“争气”分别是为了什么？", "他是怎样一点点赶上来的？", "你有过下决心要做好一件事的时候吗？"]),
    25: ("战斗打响，炮弹落在小庙前，白求恩大夫仍然在手术台旁连续工作了六十九个小时。他说手术台就是医生的阵地。",
         ["为什么说“手术台就是阵地”？", "哪些地方能看出战斗很危险？", "白求恩是一个怎样的人？"]),
    26: ("一个粗瓷大碗，赵一曼只用过一次：她把碗里的米饭倒回锅里，自己喝野菜粥，后来碗也成了七班的菜盆。她处处想着战士们。",
         ["赵一曼为什么把米饭倒回锅里？", "“丢”碗为什么要加引号？", "这个碗为什么被放进博物馆？"]),
}

# 边读边猜：读完第几段停下来猜（段号从 0 开始）和对应的问题
GUESS = {
    8: ([2, 5, 9, 14], ["老屋会答应小猫吗？你是根据什么猜的？", "老屋又要倒了，你猜这次会发生什么？", "又有声音在叫“等等”，你猜这次是谁？它想做什么？", "小蜘蛛要讲故事，你猜老屋会怎么样？"]),
    9: ([2, 6, 11, 14], ["陶陶爬得那么慢，你猜一路上会遇到什么？", "大家都劝她回去，你猜陶陶会怎么做？", "方向走反了，婚礼后天就要举行，你猜她还去吗？", "婚礼取消了，你猜陶陶会怎么做？结局会是什么？"]),
    10: ([8, 14, 18, 30, 42], ["小狗不会叫，你猜它会怎么办？", "小狗跟小公鸡学，你猜结果会怎样？", "狐狸要来了，你猜会发生什么？", "猎人来了，小狗学杜鹃叫，你猜会怎样？", "小狗又碰上了农夫，你猜会发生什么？故事的结局可能是什么？"]),
}

# 口语交际、习作、读书吧：小墨陪练的要点
EXTRA = {
    "我的暑假生活": ("说说暑假里最有意思的一件事", ["先想好：在哪儿？和谁？做了什么？", "挑最有意思的一个画面，说得具体一点", "说完问问听的人：你想知道什么？"]),
    "猜猜他是谁": ("写一个同学，让大家猜猜他是谁", ["先选一个人，不要写出名字", "写他的样子：最特别的地方是什么？", "写他的性格或爱好，用一件小事来说明", "读给家人听，看他们能不能猜出来"]),
    "写日记": ("学写日记，记下一天里印象深的事", ["第一行写日期、星期和天气", "写今天让你印象最深的一件事", "把你的心情也写进去"]),
    "名字里的故事": ("说说自己名字的来历或里面的故事", ["先问问爸爸妈妈：我的名字是谁取的？有什么意思？", "说的时候把名字的意思讲清楚", "听别人说时，可以问一个问题"]),
    "续写故事": ("接着课本上的故事往下写", ["先看清楚故事里有谁，发生了什么", "想一想：接下来可能会发生什么？", "结尾可以出人意料，但要合情合理"]),
    "我来编童话": ("用几个词语编一个童话", ["选好角色、时间和地点", "让角色遇到一个问题", "写他们怎样想办法解决", "童话里的动物、植物都可以说话"]),
    "在那奇妙的王国里": ("读童话书：《安徒生童话》《格林童话》《稻草人》", ["每天读一点，读完一个故事就在下面记一笔", "说说你最喜欢的角色", "猜一猜：故事接下来会怎样？"]),
    "我们眼中的缤纷世界": ("写一写你留心观察的一种事物", ["先选一样：一种动物、植物或一个地方", "用眼睛看、耳朵听、鼻子闻、手摸一摸", "把看到的变化写下来，比如早上和傍晚不一样"]),
    "这儿真美": ("写一个美丽的地方", ["先写一句话说出这个地方哪里美", "再从几个方面把美写出来", "每一段都围绕一个意思写"]),
    "身边的“小事”": ("说说身边让你注意到的小事", ["说一件好的小事或不好的小事", "说清楚你的看法和理由", "听别人说完再发表意见"]),
    "我有一个想法": ("把一个想法写清楚", ["先写你注意到了什么现象", "再写你的想法：可以怎么改进？", "说出你的理由"]),
    "请教": ("学会有礼貌地向别人请教问题", ["先想好要问什么，问题要清楚", "用上礼貌用语：请问、谢谢", "没听明白可以再问一遍"]),
    "那次经历真难忘": ("写一次让你难忘的经历", ["先想清楚：时间、地点、人物、事情", "把最难忘的部分写详细", "写出你当时的心情"]),
}

CLASSIC = {23: [["群儿戏于庭", "一群孩子在庭院里玩耍"], ["一儿登瓮", "一个孩子爬到大水缸上"], ["足跌没水中", "失足掉进水缸，被水淹没了"],
                ["众皆弃去", "大家都丢下他离开了"], ["光持石击瓮破之", "司马光拿起石头砸破了水缸"], ["水迸，儿得活", "水涌了出来，那个孩子得救了"]]}


# ---------------- 语文 ----------------
def hz_list(lst):
    return [opt(c=x["c"], py=x["py"], w=x.get("w", ""), a=ya(x.get("a"))) for x in lst or []]


def build_lesson(l):
    n = l["n"]
    kind = "poem" if l.get("poems") else "classic" if n in CLASSIC else "skim" if l.get("skim") else "read"
    paras = [opt(t=p["t"], py=fix_py(p["t"], p["py"]), a=ya(p.get("a")), r=p.get("r")) for p in l.get("paras", [])]
    poems = [opt(title=p["title"], author=p.get("author", ""), lines=[{"t": x["t"], "py": fix_py(x["t"], x["py"])} for x in p["lines"]],
                 notes=p.get("notes", []), meaning=MEANING.get(p["title"], []), a=ya(p.get("a"))) for p in l.get("poems", [])]
    tip = l.get("tip") or {}
    ess, deep = ESS.get(n, ("", []))
    g = GUESS.get(n)
    pr = l.get("pages") or []
    pages = list(range(pr[0], pr[-1] + 1)) if pr else []   # 这一课在课本上的页（"看原书"）
    YW_PAGES.update(pages)
    return opt(
        n=n, title=l["title"], page=(l.get("pages") or [0])[0], pages=pages, kind=kind, tpy=l.get("tpy"), titleAudio=ya(l.get("titleAudio")),
        verse=bool(l.get("verse")), paras=paras, poems=poems,
        shizi=hz_list(l.get("shizi")), xiezi=hz_list(l.get("xiezi")),
        ciyu=[opt(w=c["w"], py=c["py"], a=ya(c.get("a"))) for c in l.get("ciyu", [])],
        cloze=[{"s": c["s"], "w": c["w"]} for c in l.get("cloze", []) if c.get("w") and c["w"] in c.get("s", "")],
        order=[{"items": x["items"]} for x in l.get("order", []) if len(x.get("items", [])) >= 3],
        talk=[clean(q["q"]) for q in l.get("questions", []) if clean(q.get("q"))],
        quiz=[{"q": q, "opts": o.split("|")} for q, o in Q.get(n, [])],
        imgs=[i["f"] for i in l.get("imgs", [])],
        tip=clean(tip.get("t")), tipA=ya(tip.get("a")), notes=[clean(x) for x in l.get("notes", [])] if kind == "classic" or n == 26 else [],
        classic=CLASSIC.get(n), guess=g[1] if g else [], guessAt=g[0] if g else [], essence=ess, deep=deep,
    )


def page_items(items):
    out = []
    for it in items:
        t = clean(it.get("t"))
        if not t:
            continue
        out.append(opt(t=t, bb=[round(v, 4) for v in it["bb"]], h=bool(it.get("h")), a=ya(it.get("a"))))
    return out


def build_yuwen():
    lessons = {l["n"]: build_lesson(l) for l in YW["lessons"]}
    units = []
    for u in YW["units"]:
        exs = []
        for x in [e for e in YX if e["unit"] == u["n"]]:
            pages = []
            for p in x["pages"]:
                YW_PAGES.add(p["p"])
                pages.append({"p": p["p"], "items": page_items(p["items"])})
            goal, steps = EXTRA.get(x["title"], ("", []))
            exs.append(opt(kind=x["kind"], title=x["title"], page=x["page"], goal=goal, steps=steps, pages=pages))
        units.append(opt(n=u["n"], theme=THEMES[u["n"]], page=u["page"], goals=[clean(g) for g in u["goals"] if clean(g)],
                         poem=[clean(p) for p in u.get("poem", []) if clean(p)], img=u.get("img"), a=ya(u.get("a")),
                         lessons=[lessons[l["n"]] for l in YW["lessons"] if l["unit"] == u["n"]], extras=exs,
                         garden=hz_list((u.get("garden") or {}).get("shizi"))))   # 语文园地"识字加油站"的生字
    return {"vol": "三年级上册", "edition": "统编版（2024）", "units": units}


THEMES = {1: "学校生活", 2: "金秋时节", 3: "预测（阅读策略单元）", 4: "童话世界", 5: "留心观察（习作单元）", 6: "祖国河山", 7: "我与自然", 8: "美好品质"}


# ---------------- 英语（外研社 刘兆义 三年级起点） ----------------
EN_NUM = {"W": 0, "P": 7}
EN_LABEL = {0: "Welcome unit", 7: "Plays"}
# 网页版 Plays 单元的标题也是 "Plays"，卡片上会显示成 "Plays  Plays"，换成中文名（两出戏：神笔马良、孔融让梨）
EN_TITLE = {7: "英语小剧场"}


def spell_of(sp):
    """拼读：字母在一组词里读字母本身的音（长音），在另一组词里读短音。从说明里拆出两组。"""
    m = re.match(r"字母 (\w) 在 (.+?) 里读它自己的名字 (/[^/]+/)，在 (.+?) 里读短音 (/[^/]+/)", sp["note"])
    aud = {w["w"]: ea(w.get("a")) for w in sp["words"]}
    split = lambda t: [x.strip() for x in t.split("、") if x.strip()]
    if not m:
        return opt(v=sp["v"], note=sp["note"], words=[opt(w=w, a=a) for w, a in aud.items()])
    lw, sw = split(m.group(2)), split(m.group(4))
    return opt(v=sp["v"], note=sp["note"], words=[opt(w=w, a=a) for w, a in aud.items()],
               long=opt(ipa=m.group(3), words=lw), short=opt(ipa=m.group(5), words=sw))


def build_english():
    secs_by_u = {str(u["u"]): u["secs"] for u in ES["units"]}
    units = []
    for u in EU["units"]:
        n = EN_NUM.get(u["n"], u["n"]) if isinstance(u["n"], str) else u["n"]
        secs, dialogs, songs = [], [], []
        for s in secs_by_u.get(str(u["n"]), []):
            shots = []
            for sh in s["shots"]:
                EN_PAGES.add(sh["p"])
                items = [opt(t=i["t"], bb=[round(v, 4) for v in i["bb"]], zh=i.get("zh"), a=ea(i.get("a")), who=i.get("w"), o=i.get("o"), head=i.get("k") == "i")
                         for i in sh["items"] if i.get("t")]
                shots.append({"p": sh["p"], "top": sh["top"], "bottom": sh["bottom"], "items": items})
            # 课本配套的官方录音：网页上 61 个板块有（听一听、歌、故事、字母、对话），全部带上
            orig = wy(s.get("orig"))
            secs.append(opt(id=s["id"], kind=s["kind"], name=s.get("name", ""), zh=s.get("zh", ""), orig=orig, shots=shots))
            if s.get("dlg"):
                lines = sorted([i for sh in shots for i in sh["items"] if "o" in i and i.get("who")], key=lambda i: i["o"])
                if len(lines) >= 2:
                    dialogs.append({"id": s["id"], "name": s.get("name", ""), "zh": s.get("zh", ""),
                                    "lines": [opt(who=i["who"], en=i["t"], zh=i.get("zh", ""), a=i.get("a")) for i in lines]})
            if orig and s["kind"] == "sing":
                songs.append(s["id"])
        spell = u.get("spell")
        units.append(opt(
            n=n, label=EN_LABEL.get(n, f"Unit {n}"), title=EN_TITLE.get(n, u["title"]), page=u.get("page", 0), ico=u.get("ico", ""),
            wordsOrig=wy(u.get("ow")),   # 单词表的官方录音
            words=[opt(w=w["w"], zh=w["zh"], e=w.get("e", ""), a=ea(w.get("a"))) for w in u.get("words", [])],
            sents=[opt(who="", en=x["en"], zh=x["zh"], a=ea(x.get("a"))) for x in u.get("exprs", [])],
            dialogs=dialogs,
            letters=[opt(l=x["L"], a=ea(x.get("a")), ex=[opt(w=e["w"], a=ea(e.get("a"))) for e in x.get("ex", [])]) for x in u.get("letters", [])],
            spell=spell_of(spell) if spell else None,
            secs=secs, songs=songs,
        ))
    cast = {k: {"n": v["n"], "e": v.get("e", ""), "c": v.get("c", "#888888")} for k, v in ES["cast"].items()}
    return {"vol": "三年级上册", "edition": "外研社（三年级起点，刘兆义主编）", "cast": cast, "units": units}


# ---------------- 数学（人教版 2024）：知识点卡片 ----------------
# 网页版 7 个单元；App 把两个"综合与实践"单列，是 9 个单元。按课本页码对过去：起始页 ≤ p 的最后一个单元。
SX_UNITS = [(1, 1), (2, 6), (3, 20), (4, 31), (5, 39), (6, 57), (7, 61), (8, 73), (9, 92)]
SX_LAST_PAGE = 104
# 知识点 → App 里对应的练习（learn/MathCurriculum.kt 的本领编号）
KP_SK = {
    "从不同方向观察物体": ["v_dir"], "根据看到的形状想立体图形": ["v_solid"], "长方体纸盒的展开": ["v_net"],
    "同级运算：从左往右算": ["e_same"], "先乘除，后加减": ["e_two"], "有括号，先算括号里面的": ["e_par"], "用两步计算解决问题": ["e_word"],
    "认识毫米、分米": ["l_mm", "l_conv"], "认识千米": ["l_km", "l_conv"], "估计路程": ["l_unit"],
    "综合与实践：曹冲称象的故事": ["w_swap"], "认识克、千克和吨": ["w_unit", "w_conv"],
    "口算乘法": ["x_oral"], "笔算乘法（不进位、进位）": ["x_col"], "因数中间或末尾有 0 的乘法": ["x_zero"],
    "用估算解决问题": ["x_est", "x_word"], "综合与实践：数字编码": ["c_code"],
    "线段、射线、直线": ["g_line"], "两点间的距离": ["g_line", "g_count"], "角的认识": ["g_size"], "锐角、直角、钝角": ["g_kind"],
    "认识几分之一": ["f_unit"], "认识几分之几": ["f_part"], "分数的大小比较": ["f_cmp"], "分数的简单计算": ["f_add"],
    "一些物体的几分之几": ["f_set"], "求一个数的几分之几是多少": ["f_set"],
    "数与运算": ["e_two", "x_col", "f_add"], "图形的认识与测量": ["g_kind", "l_conv", "w_unit"], "应用提升": ["e_word", "x_est", "v_dir"],
    "数学广角：搭配问题": ["m_combo"],
}
SX_PAGES = set()


def sx_unit(p):
    return max(n for n, start in SX_UNITS if start <= p)


def node_json(files, expr):
    """网页数据里有的是 JS 对象（键没加引号），交给 node 读出来再转成 JSON。"""
    import subprocess
    req = "".join(f"require({json.dumps(os.path.join(ROOT, f))});" for f in files)
    out = subprocess.run(["node", "-e", f"global.window=global;{req}process.stdout.write(JSON.stringify({expr}))"],
                         capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def build_math():
    kp = node_json(["web/math/data/kp-上新.js"], "window.KP")
    units = {n: {"kps": [], "pages": []} for n, _ in SX_UNITS}
    for i, (n, start) in enumerate(SX_UNITS):
        end = SX_UNITS[i + 1][1] - 1 if i + 1 < len(SX_UNITS) else SX_LAST_PAGE
        units[n]["pages"] = list(range(start, end + 1))
        SX_PAGES.update(units[n]["pages"])
    miss = []
    for _, arr in kp["units"].items():
        for k in arr:
            sk = KP_SK.get(k["t"])
            if sk is None:
                miss.append(k["t"])
                continue
            units[sx_unit(k["p"])]["kps"].append(opt(t=k["t"], d=k["d"], p=k["p"], sk=sk, lab=k.get("lab", [])))
    if miss:
        raise SystemExit("知识点没有对应的 App 练习：" + "、".join(miss))
    return {"vol": "三年级上册", "edition": "人教版（2024）", "units": [dict(n=n, **v) for n, v in units.items()]}


# ---------------- 写出资源 ----------------
def hz_entry(c):
    if c in HZ:
        d = HZ[c]
    else:
        p = os.path.join(HZ_NPM, c + ".json")
        if not os.path.exists(p):
            return None
        d = json.load(open(p, encoding="utf-8"))
    return {"s": d["strokes"], "m": d["medians"]}


def fresh(d):
    shutil.rmtree(d, ignore_errors=True)
    os.makedirs(d)
    return d


def main():
    yw, en, sx = build_yuwen(), build_english(), build_math()
    allc = sorted({x["c"] for u in yw["units"] for l in u["lessons"] for k in ("shizi", "xiezi") for x in l.get(k, [])} |
                  {x["c"] for u in yw["units"] for x in u.get("garden", [])})
    hz, miss = {}, []
    for c in allc:
        e = hz_entry(c)
        (hz.__setitem__(c, e) if e else miss.append(c))
    os.makedirs(os.path.join(OUT, "content"), exist_ok=True)
    for name, obj in (("yuwen", yw), ("english", en), ("math", sx), ("hz", hz), ("marks", {k: AUD[k] for k in YW_AUD if k in AUD})):
        with open(os.path.join(OUT, "content", name + ".json"), "w", encoding="utf-8") as fp:
            json.dump(obj, fp, ensure_ascii=False, separators=(",", ":"))
    d = fresh(os.path.join(OUT, "audio", "yw"))
    for k in YW_AUD:
        shutil.copy(os.path.join(ROOT, "web/chinese/media/audio", k + ".mp3"), d)
    d = fresh(os.path.join(OUT, "audio", "en"))
    for k in EN_AUD:
        shutil.copy(os.path.join(ROOT, "web/english/media/audio", k + ".mp3"), d)
    d = fresh(os.path.join(OUT, "audio", "wy"))
    for k in EN_ORIG:
        shutil.copy(os.path.join(ROOT, "web/english/media/wy", k + ".mp3"), d)
    d = fresh(os.path.join(OUT, "img", "yw"))
    for u in yw["units"]:
        for f in [u.get("img")] + [f for l in u["lessons"] for f in l.get("imgs", [])]:
            if f:
                shutil.copy(os.path.join(ROOT, "web/chinese/media/img", f), d)
    for sub, pages, src in (("yw", YW_PAGES, "语文"), ("en", EN_PAGES, "英语-外研")):
        d = fresh(os.path.join(OUT, "pages", sub))
        for p in pages:
            shutil.copy(os.path.join(ROOT, f"web/books/三年级上册新版/{src}/img/p{p + 5:03d}.webp"), os.path.join(d, f"p{p}.webp"))
    hub = os.path.join(OUT, "img", "hub")
    os.makedirs(hub, exist_ok=True)
    shutil.copy(os.path.join(ROOT, "web/shared/img/hub.webp"), hub)
    # 数学：整本课本（每个单元从第一页到下一单元前一页）+ 单元小图
    d = fresh(os.path.join(OUT, "pages", "sx"))
    for p in sorted(SX_PAGES):
        shutil.copy(os.path.join(ROOT, f"web/books/三年级上册新版/数学/img/p{p + 5:03d}.webp"), os.path.join(d, f"p{p}.webp"))
    d = fresh(os.path.join(OUT, "img", "sx"))
    # 新版 7 个单元的小图对应 App 的单元 1、2、3、5、7、8、9（综合与实践 4、6 没有）
    for k, n in zip(range(1, 8), (1, 2, 3, 5, 7, 8, 9)):
        shutil.copy(os.path.join(ROOT, f"web/math/media/img/上新U{k}.webp"), os.path.join(d, f"u{n}.webp"))
    nl = sum(len(u["lessons"]) for u in yw["units"])
    print(f"语文 {len(yw['units'])} 单元 {nl} 课，生字 {len(allc)}（园地 {sum(len(u.get('garden', [])) for u in yw['units'])}），"
          f"插图 {sum(len(l.get('imgs', [])) for u in yw['units'] for l in u['lessons'])}，缺笔顺 {''.join(miss) or '无'}；"
          f"语文音频 {len(YW_AUD)}，课本页 {len(YW_PAGES)}")
    print(f"英语 {len(en['units'])} 单元，单词 {sum(len(u['words']) for u in en['units'])}，对话 {sum(len(u.get('dialogs', [])) for u in en['units'])}，"
          f"点读段 {sum(len(u['secs']) for u in en['units'])}（有原声 {sum(1 for u in en['units'] for s in u['secs'] if s.get('orig'))}），"
          f"音频 {len(EN_AUD)}，原声文件 {len(EN_ORIG)}，课本页 {len(EN_PAGES)}")
    print(f"数学 {len(sx['units'])} 单元，知识点 {sum(len(u['kps']) for u in sx['units'])}，课本页 {len(SX_PAGES)}")


if __name__ == "__main__":
    main()
