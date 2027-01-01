#!/usr/bin/env bash
# 在这台开发机上构建：把整个构建放进 3 GB 内存上限、不用交换区的进程组里，
# 内存超了只会杀掉这次构建，不会拖垮整台机器。构建完自动停掉 Gradle 守护进程。
# 用法：./build.sh assembleDebug
set -euo pipefail
cd "$(dirname "$0")"
export JAVA_HOME=/data/devtools/jdk17
export ANDROID_HOME=/data/devtools/android-sdk
export PATH="$JAVA_HOME/bin:$PATH"
PROXY=(-Dhttps.proxyHost=127.0.0.1 -Dhttps.proxyPort=7897 -Dhttp.proxyHost=127.0.0.1 -Dhttp.proxyPort=7897)
status=0
# 和 safe_build.sh 共用一把锁：同一时间只跑一个构建
exec 9>/data/devtools/xmtest/gradle.lock
flock -w 3000 9 || { echo "等另一个构建超时"; exit 75; }
systemd-run --user --scope --quiet -p MemoryMax=3G -p MemorySwapMax=0 -p CPUQuota=400% \
  nice -n 10 ./gradlew --no-daemon --console=plain "${PROXY[@]}" "$@" 9>&- || status=$?
./gradlew --stop >/dev/null 2>&1 9>&- || true
exit $status
