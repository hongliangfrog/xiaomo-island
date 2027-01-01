"""下载语音识别模型（SenseVoice int8，中英日韩粤）到 tools/agent/models/。走代理，断了能续传。"""
import os
import tarfile
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
DIR = os.path.join(HERE, "models")
URL = "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2025-09-09.tar.bz2"
os.makedirs(DIR, exist_ok=True)
dst = os.path.join(DIR, os.path.basename(URL))
op = urllib.request.build_opener(urllib.request.ProxyHandler({"https": os.environ.get("HTTPS_PROXY", "http://127.0.0.1:7897")}))
for attempt in range(8):
    have = os.path.getsize(dst) if os.path.exists(dst) else 0
    req = urllib.request.Request(URL, headers={"Range": f"bytes={have}-"} if have else {})
    try:
        r = op.open(req, timeout=30)
        total = have + int(r.headers.get("Content-Length", 0))
        with open(dst, "ab" if have else "wb") as f:
            t0, n = time.time(), 0
            while True:
                b = r.read(1 << 20)
                if not b:
                    break
                f.write(b); n += len(b)
                if n % (20 << 20) < (1 << 20):
                    print(f"{(have + n) / 1e6:.0f}/{total / 1e6:.0f} MB  {n / 1e6 / (time.time() - t0 + 1e-6):.1f} MB/s", flush=True)
        if os.path.getsize(dst) >= total:
            break
    except Exception as e:  # noqa: BLE001
        print("重试", attempt, e, flush=True)
        time.sleep(3)
print("解压……", flush=True)
with tarfile.open(dst, "r:bz2") as t:
    t.extractall(DIR)
os.remove(dst)
print("完成", os.listdir(DIR), flush=True)
