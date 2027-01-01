#!/bin/bash
# 跑重一点的任务（浏览器测试、图片转换、语音合成）时用：限制内存和 CPU，超了只杀这个任务，电脑不会被拖死。
# 用法：tools/safe.sh 命令 参数...      可调：MEM=内存上限MB（默认 1800）、CPU=CPU 上限百分比（默认 300，即 3 个核）
# 开始前先看看空闲内存，太少就等一会儿（最多等 2 分钟），还不够就不跑。
need=$(( ${MEM:-1800} + 1200 ))
for i in $(seq 1 24); do
  avail=$(awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo)
  [ "$avail" -ge "$need" ] && break
  [ "$i" -eq 1 ] && echo "[safe] 空闲内存 ${avail}MB，不够 ${need}MB，先等一等……" >&2
  sleep 5
done
avail=$(awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo)
if [ "$avail" -lt "$need" ]; then echo "[safe] 空闲内存只有 ${avail}MB，这次先不跑：$*" >&2; exit 75; fi
# CPU 太热先等一等（默认 85℃ 以下才开始，最多等 5 分钟；可调 TEMP_MAX）
cpu_temp() { for z in /sys/class/thermal/thermal_zone*; do [ "$(cat $z/type 2>/dev/null)" = x86_pkg_temp ] && echo $(( $(cat $z/temp) / 1000 )); done | head -1; }
for i in $(seq 1 30); do
  t=$(cpu_temp); [ -z "$t" ] || [ "$t" -lt "${TEMP_MAX:-85}" ] && break
  [ "$i" -eq 1 ] && echo "[safe] CPU ${t}℃，等降到 ${TEMP_MAX:-85}℃ 以下……" >&2
  sleep 10
done
exec systemd-run --user --scope -q -p MemoryMax=${MEM:-1800}M -p MemorySwapMax=0 -p CPUQuota=${CPU:-300}% nice -n 12 "$@"
