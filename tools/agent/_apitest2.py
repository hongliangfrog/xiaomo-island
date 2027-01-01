"""比较几种关闭"思考"的写法：首字延迟、输出 token 数、事件类型。不打印密钥。"""
import json
import os
import time
import urllib.request
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, "secret.json"), encoding="utf-8"))
L = C["llm"]
op = urllib.request.build_opener(urllib.request.ProxyHandler({"https": C["proxy"], "http": C["proxy"]}))
SYS = "你是小墨老师，辅导 9 岁孩子。一次只说 2 句话，问一个问题，不直接给答案。不要用 markdown。"
Q = "我算 368+257，得了 515，对吗？"
VARIANTS = {
    "默认": {},
    "thinking=disabled": {"thinking": {"type": "disabled"}},
    "enable_thinking=false": {"enable_thinking": False},
    "both": {"thinking": {"type": "disabled"}, "enable_thinking": False},
}
for name, extra in VARIANTS.items():
    body = dict({"model": L["model"], "max_tokens": 300, "system": SYS, "stream": True, "messages": [{"role": "user", "content": Q}]}, **extra)
    h = {"Content-Type": "application/json", "anthropic-version": "2023-06-01", "Authorization": "Bearer " + L["token"]}
    req = urllib.request.Request(L["base_url"].rstrip("/") + "/v1/messages", data=json.dumps(body).encode(), headers=h)
    t0 = time.time(); first = None; out = []; kinds = Counter(); usage = None
    try:
        r = op.open(req, timeout=60)
        for raw in r:
            line = raw.decode("utf-8", "ignore").strip()
            if not line.startswith("data:"):
                continue
            ev = json.loads(line[5:].strip() or "{}")
            t = ev.get("type")
            if t == "content_block_delta":
                kinds[ev["delta"].get("type")] += 1
                if ev["delta"].get("type") == "text_delta":
                    first = first or time.time() - t0
                    out.append(ev["delta"]["text"])
            elif t == "message_delta":
                usage = ev.get("usage")
            elif t == "content_block_start":
                kinds["start:" + ev["content_block"].get("type", "")] += 1
        print(f"{name}: 首字 {first and round(first, 2)}s 总 {time.time() - t0:.1f}s usage={usage} 事件={dict(kinds)}\n   {''.join(out)[:160]}")
    except Exception as e:  # noqa: BLE001
        print(f"{name}: 失败 {e} {getattr(e, 'read', lambda: b'')()[:200]}")
