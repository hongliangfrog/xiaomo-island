<div align="center">

# Xiaomo Island (小墨学习岛)

**An offline-first primary-school Chinese / Math / English interactive learning platform**  
Web + Android App · Textbook extraction & generation tools · Optional local AI tutor server · Bring your own textbooks

<p>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-10b981?style=flat-square" alt="License MIT" /></a>
  <img src="https://img.shields.io/badge/Android-Kotlin%20%2B%20Compose-7F52FF?style=flat-square&logo=kotlin&logoColor=white" alt="Kotlin Compose" />
  <img src="https://img.shields.io/badge/Web-HTML%20%2F%20CSS%20%2F%20JS-F59E0B?style=flat-square&logo=javascript&logoColor=white" alt="Web" />
  <img src="https://img.shields.io/badge/Tools-Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Mode-Offline--first-0f172a?style=flat-square" alt="Offline-first" />
</p>

<p>
  <a href="README.zh-CN.md">中文说明</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#structure">Structure</a> ·
  <a href="LICENSE">MIT License</a>
</p>

<img src="docs/assets/overview.jpg" width="860" alt="Xiaomo Island 12-screen overview" />

</div>

---

An **offline-first primary-school (Grade 3+) Chinese / Math / English interactive learning platform**, featuring a **Web app**, **Kotlin + Jetpack Compose Android app**, content-extraction & generation tools, and an optional local AI tutor server.

> ⚠️ **Copyright Notice**: This repository contains **code and tools only** — no copyrighted textbook PDFs, scanned pages, audio, or large model weights are included. Please supply your own legally obtained textbooks in `textbooks/` and run the scripts under `tools/`.

## Structure

```text
web/             Web app source: chinese, math, english, shared
android/         Kotlin + Jetpack Compose Android project
tools/           Content extraction, page generators, Android asset builders, optional AI tutor server
docs/            Design & planning docs
index.html       Web entry point
start_xiaomo.sh  Optional local AI tutor server launcher
```

## Quick Start

1. **Web Preview**: open `index.html` in a browser, or run `python3 -m http.server 8000`.
2. **Android Build**:
   ```bash
   cd android && ./gradlew assembleDebug
   ```
3. **Optional AI Tutor Server**: create `tools/.venv/`, place a `sherpa-onnx` model under `tools/agent/models/`, and run `./start_xiaomo.sh`.

## License

[MIT](LICENSE)
