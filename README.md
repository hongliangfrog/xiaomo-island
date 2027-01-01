<div align="center">

# 小墨学习岛（Xiaomo Island）

**离线优先的小学语数英互动学习平台**  
Web 网站 + 安卓 App · 教材抽取与生成工具链 · 可选本机 AI 老师服务 · 自备教材开箱即用

<p>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-10b981?style=flat-square" alt="License MIT" /></a>
  <img src="https://img.shields.io/badge/Android-Kotlin%20%2B%20Compose-7F52FF?style=flat-square&logo=kotlin&logoColor=white" alt="Kotlin Compose" />
  <img src="https://img.shields.io/badge/Web-HTML%20%2F%20CSS%20%2F%20JS-F59E0B?style=flat-square&logo=javascript&logoColor=white" alt="Web" />
  <img src="https://img.shields.io/badge/Tools-Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Mode-Offline--first-0f172a?style=flat-square" alt="Offline-first" />
</p>

<p>
  <a href="README.en.md">English</a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#目录结构">目录结构</a> ·
  <a href="LICENSE">MIT License</a>
</p>

<img src="docs/assets/overview.jpg" width="860" alt="小墨学习岛 12 宫格界面总览" />

</div>

---

离线运行的小学（含三年级）语数英互动学习平台，包含 **Web 互动网站**、**Kotlin + Jetpack Compose 安卓 App**、**教材抽取与内容生成工具链**以及可选的本机 AI 老师服务。

> ⚠️ **版权声明**：本开源仓库**不包含**任何受版权保护的教材 PDF、扫描页图片、音频或大体积模型文件。请从合法渠道自行准备教材放入 `textbooks/` 目录，再使用 `tools/` 下的脚本生成本地学习内容与离线包。

## 目录结构

```text
web/          网页端源码：chinese、math、english、shared
android/      Kotlin + Jetpack Compose 安卓工程
tools/        内容抽取、网页生成、安卓资源构建、测试与本机 AI 老师服务
docs/         方案、设计与说明文档
index.html    网页端总入口
学习报告.html  学习进度与报告视图
start_xiaomo.sh  启动本机 AI 老师服务（可选）
```

## 快速开始

### 1. 准备教材（自带）
将你的教材 PDF 按如下目录结构放入 `textbooks/`：
```text
textbooks/
├── people/   # 人教版等
├── primary/  # 小学各年级
└── new/      # 新版教材
```

### 2. 网页端预览
直接用浏览器打开根目录 `index.html`，或启动本地静态服务器：
```bash
python3 -m http.server 8000
```

### 3. 本机 AI 老师服务（可选）
如需离线语音识别 / 语音合成与 AI 对话：
1. 创建虚拟环境 `tools/.venv/` 并安装依赖；
2. 自行下载 `sherpa-onnx` 模型放到 `tools/agent/models/`；
3. 运行 `./start_xiaomo.sh`。

### 4. 安卓端构建
```bash
cd android
./gradlew assembleDebug
```
> 提示：如需打包离线教材资源，先运行 `tools/` 下对应的 `android_*.py` 脚本生成 `android/app/src/main/assets/` 内容。

## 常用检查

```bash
python3 -m compileall -q tools
python3 tools/t_names.py
```

## 开源协议

[MIT License](LICENSE)
