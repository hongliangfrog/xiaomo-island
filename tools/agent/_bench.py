"""试一试本地模型做小学辅导：速度、中文质量、会不会只给答案"""
import json
import sys
import time
import urllib.request

SYS = ("你是小墨老师，一位耐心的小学名师，正在辅导一个 9 岁的三年级孩子。"
       "用孩子听得懂的口语，一次只说 2～3 句话，每次只问一个问题，引导孩子自己想出答案，不要直接说出答案。")
Q = [
    "我算 368+257，得了 515，对吗？",
    "为什么 1 分等于 60 秒，不是 100 秒？",
    "What's your name?（请你用英语和我对话，你是小熊 Zoom）",
]
for model in sys.argv[1:]:
    for q in Q:
        body = {"model": model, "stream": False, "think": False, "options": {"temperature": 0.6, "num_ctx": 4096},
                "messages": [{"role": "system", "content": SYS}, {"role": "user", "content": q}]}
        req = urllib.request.Request("http://127.0.0.1:11434/api/chat", data=json.dumps(body).encode(), headers={"Content-Type": "application/json"})
        t0 = time.time()
        r = json.loads(urllib.request.urlopen(req, timeout=180).read())
        dt = time.time() - t0
        n = r.get("eval_count", 0)
        print(f"== {model} | {dt:.1f}s | {n} tok | {n / max(0.01, r.get('eval_duration', 1) / 1e9):.1f} tok/s | load {r.get('load_duration', 0) / 1e9:.1f}s")
        print("Q:", q)
        print("A:", r["message"]["content"].strip()[:400])
