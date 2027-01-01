#!/bin/bash
# 盯盘：每 60 秒记一行机器状态（空闲内存、交换区、负载、CPU 温度、重任务锁/语音锁有没有人拿着、无界面 Chrome 个数）
# 日志：scratch/logs/watch.log（超过 5 MB 自动截半）。只读，不杀任何进程。
LOG="$(dirname "$0")/_logs/watch.log"
mkdir -p "$(dirname "$LOG")"
holder() { local f=$1; [ -e "$f" ] || { echo "-"; return; }; local p; p=$(fuser "$f" 2>/dev/null | tr -s ' ' | sed 's/^ //'); [ -z "$p" ] && { echo "-"; return; }
  for x in $p; do ps -o etimes=,args= -p "$x" 2>/dev/null | awk '{t=$1; $1=""; printf "%ds:%s ", t, substr($0,2,70)}'; done; }
while true; do
  mem=$(awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo)
  swp=$(awk '/SwapTotal/ {t=$2} /SwapFree/ {f=$2} END {print int((t-f)/1024)}' /proc/meminfo)
  ld=$(cut -d' ' -f1-3 /proc/loadavg)
  tmp=$(for z in /sys/class/thermal/thermal_zone*; do [ "$(cat $z/type 2>/dev/null)" = x86_pkg_temp ] && echo $(( $(cat $z/temp) / 1000 )); done | head -1)
  chr=$(pgrep -fc 'chrom.*headless' 2>/dev/null)
  echo "$(date '+%m-%d %H:%M:%S') mem=${mem}MB swap=${swp}MB load=${ld} temp=${tmp:-?} chrome=${chr} heavy=[$(holder /tmp/ai_learn_heavy.lock)] tts=[$(holder /tmp/ai_learn_tts.lock)]" >> "$LOG"
  if [ "$(stat -c %s "$LOG")" -gt 5000000 ]; then tail -n 20000 "$LOG" > "$LOG.tmp" && mv "$LOG.tmp" "$LOG"; fi
  sleep 60
done
