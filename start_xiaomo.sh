#!/bin/bash
# 启动"小墨老师"本机服务（AI 对话、语音合成、语音识别）。开着这个窗口，网页里的小墨就能说话、听你说话。
# 关掉这个窗口或按 Ctrl+C 就停止；网页的离线功能照常能用。
cd "$(dirname "$0")" || exit 1
exec tools/.venv/bin/python tools/agent/server.py
