"""测一测云端模型（Anthropic 兼容接口）：能不能连通、首字延迟、流式输出、中文辅导质量。不打印密钥。"""
import json
import os
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, "secret.json"), encoding="utf-8"))
L = C["llm"]
op = urllib.request.build_opener(urllib.request.ProxyHandler({"https": C["proxy"], "http": C["proxy"]}))
SYS = ("你是小墨老师，一位耐心的小学名师，正在辅导一个 9 岁的三年级孩子。"
       "用孩子听得懂的口语，一次只说 2～3 句话，每次只问一个问题，引导孩子自己想出答案，不要直接说出答案。不要用 markdown。")


def call(q, stream=False, auth="bearer"):
    body = {"model": L["model"], "max_tokens": 400, "system": SYS, "stream": stream, "messages": [{"role": "user", "content": q}]}
    h = {"Content-Type": "application/json", "anthropic-version": "2023-06-01"}
    if auth == "bearer":
        h["Authorization"] = "Bearer " + L["token"]
    else:
        h["x-api-key"] = L["token"]
    req = urllib.request.Request(L["base_url"].rstrip("/") + "/v1/messages", data=json.dumps(body).encode(), headers=h)
    t0 = time.time()
    r = op.open(req, timeout=60)
    if not stream:
        d = json.loads(r.read())
        txt = "".join(b.get("text", "") for b in d.get("content", []) if b.get("type") == "text")
        return time.time() - t0, None, txt, d.get("usage")
    first, out = None, []
    for raw in r:
        line = raw.decode("utf-8", "ignore").strip()
        if not line.startswith("data:"):
            continue
        ev = json.loads(line[5:].strip() or "{}")
        if ev.get("type") == "content_block_delta" and ev["delta"].get("type") == "text_delta":
            if first is None:
                first = time.time() - t0
            out.append(ev["delta"]["text"])
    return time.time() - t0, first, "".join(out), None


for auth in ("bearer", "x-api-key"):
    try:
        dt, _, txt, usage = call("我算 368+257，得了 515，对吗？", auth=auth)
        print(f"[{auth}] 非流式 {dt:.1f}s usage={usage}\n  {txt[:300]}")
        break
    except Exception as e:  # noqa: BLE001
        print(f"[{auth}] 失败: {type(e).__name__} {str(e)[:200]}")
        if hasattr(e, "read"):
            print("  ", e.read()[:300])
dt, first, txt, _ = call("为什么 1 分等于 60 秒，不是 100 秒？", stream=True, auth=auth)
print(f"[{auth}] 流式 总 {dt:.1f}s 首字 {first and round(first, 2)}s\n  {txt[:300]}")
