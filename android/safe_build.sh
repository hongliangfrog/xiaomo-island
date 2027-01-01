#!/usr/bin/env bash
# 更稳的构建（20261101 两次死机后加，规则和 ai_app 的 capped_gradle.sh 一样）：条件够了才开始，跑的时候一直看着内存和温度。
#   开跑前等（最多 25 分钟）：别的项目的 Gradle 构建停了；可用内存 ≥ 5G（Blender 在跑时 ≥ 5.6G）；CPU < 82℃。
#   跑的时候：内存上限 3G（不用交换区）、只用 0–3 号核、CPU 最多 300%、nice + 空闲 IO。
#   每 2 秒看一次：CPU ≥ 90℃ 先暂停，凉到 80℃ 再继续；可用内存连续 3 次低于 2G（Blender 在跑时 2.5G）
#   或者内存压力 PSI full avg10 > 20 连续 2 次，就停掉这次构建，等条件好了再来（最多 3 次）。宁可构建慢，不能把机器拖死。
#   先用本机缓存离线构建；缓存里缺东西才联网（走代理）。
# 用法：./safe_build.sh assembleDebug        日志：../scratch/logs/android-build.log，最后一行是 EXIT <退出码>（75 = 条件一直不够，没跑）
set -u
cd "$(dirname "$0")"
export JAVA_HOME=/data/devtools/jdk17 ANDROID_HOME=/data/devtools/android-sdk
export PATH="$JAVA_HOME/bin:$PATH"
mkdir -p ../scratch/logs; LOG=${SAFE_LOG:-../scratch/logs/android-build.log}; mkdir -p "$(dirname "$LOG")"
# 两个会话同时在改这份代码（11-05）：同一时间只跑一个构建，拿不到锁就等（最多 50 分钟）。SAFE_LOG 可以换日志文件，免得互相覆盖。
exec 9>/data/devtools/xmtest/gradle.lock
if ! flock -w 3000 9; then echo "$(date +%T) 等另一个构建等了 50 分钟，这次不跑" >> "$LOG"; echo "EXIT 75" >> "$LOG"; exit 75; fi
: > "$LOG"
UNIT=xiaomo-build-$$
avail_mb() { awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
full10() { awk '/^full/{split($2,a,"=");print a[2]}' /proc/pressure/memory; }
blender() { pgrep -f "/blender " >/dev/null && echo 1; }
other_gradle() { pgrep -af "GradleWrapperMain|GradleDaemon" | grep -v "/data/devtools/jdk17/" | cut -c1-100; }
cpu_temp() { for z in /sys/class/thermal/thermal_zone*; do [ "$(cat "$z/type" 2>/dev/null)" = x86_pkg_temp ] && { echo $(( $(cat "$z/temp") / 1000 )); return; }; done; echo 0; }
say() { echo "$(date +%T) $*" >> "$LOG"; }
PROXY=(-Dhttps.proxyHost=127.0.0.1 -Dhttps.proxyPort=7897 -Dhttp.proxyHost=127.0.0.1 -Dhttp.proxyPort=7897)
NET=(--offline)
code=75
for attempt in 1 2 3; do
  ok=0
  for i in $(seq 1 750); do
    a=$(avail_mb); t=$(cpu_temp); g=$(other_gradle); b=$(blender)
    need=5000; [ -n "$b" ] && need=5600
    if [ -z "$g" ] && [ "$a" -ge "$need" ] && [ "$t" -lt 82 ]; then ok=1; break; fi
    # SAFE_OTHER_OK=1：别的项目的 Gradle 一直接连不断地在跑时（11-06 凌晨 ai_lm/ai_app 连着跑了几个小时），只要可用内存 ≥ 4200M 也可以开始；
    # 跑的时候照样盯着内存，可用内存低于 2G 就停掉自己这次构建
    if [ -n "$g" ] && [ "${SAFE_OTHER_OK:-0}" = 1 ] && [ "$a" -ge 4200 ] && [ "$t" -lt 82 ]; then ok=1; break; fi
    [ $((i % 30)) -eq 1 ] && say "等：可用 ${a}M（要 ${need}M），CPU ${t}℃${g:+；别的构建在跑：$g}"
    sleep 2
  done
  if [ "$ok" -ne 1 ]; then say "等了 25 分钟条件还不够，这次不跑"; code=75; break; fi
  say "开始第 $attempt 次：$*（可用 $(avail_mb)M，CPU $(cpu_temp)℃${NET[*]:+，离线}）"
  systemd-run --user --scope --quiet --collect --unit="$UNIT" -p MemoryHigh=2700M -p MemoryMax=3G -p MemorySwapMax=0 -p CPUQuota=300% \
    taskset -c 0-3 nice -n 10 ionice -c3 ./gradlew --no-daemon --console=plain "${NET[@]}" "${PROXY[@]}" "$@" >> "$LOG" 2>&1 9>&- &
  build=$!
  reason=""; low=0; hot=0; paused=0
  while kill -0 "$build" 2>/dev/null; do
    a=$(avail_mb); f=$(full10); t=$(cpu_temp); floor=2000; [ -n "$(blender)" ] && floor=2500
    if [ "$a" -lt "$floor" ]; then low=$((low + 1)); else low=0; fi
    if awk "BEGIN{exit !($f > 20)}"; then hot=$((hot + 1)); else hot=0; fi
    if [ "$low" -ge 3 ] || [ "$hot" -ge 2 ]; then
      reason="可用内存 ${a}M、PSI full ${f}、CPU ${t}℃"
      systemctl --user kill -s KILL "$UNIT.scope" >/dev/null 2>&1; break
    fi
    if [ "$paused" -eq 0 ] && [ "$t" -ge 90 ]; then
      systemctl --user kill -s STOP "$UNIT.scope" >/dev/null 2>&1; paused=1; say "CPU ${t}℃，先停一停"
    elif [ "$paused" -eq 1 ] && [ "$t" -le 80 ]; then
      systemctl --user kill -s CONT "$UNIT.scope" >/dev/null 2>&1; paused=0; say "CPU ${t}℃，继续"
    fi
    sleep 2
  done
  [ "$paused" -eq 1 ] && systemctl --user kill -s CONT "$UNIT.scope" >/dev/null 2>&1
  wait "$build"; code=$?
  if [ -n "$reason" ]; then code=137; say "守护停掉了这次构建：$reason；等一会儿再来"; sleep 20; continue; fi
  # 离线构建缺依赖：联网再来一次
  if [ "$code" -ne 0 ] && [ ${#NET[@]} -gt 0 ] && grep -qiE "offline mode|No cached version|Could not resolve" "$LOG"; then
    say "本机缓存里缺依赖，联网（走代理）再来一次"; NET=(); continue
  fi
  break
done
systemctl --user kill -s KILL "$UNIT.scope" >/dev/null 2>&1   # 万一还有留下的进程
say "EXIT $code"
echo "EXIT $code" >> "$LOG"
exit $code
