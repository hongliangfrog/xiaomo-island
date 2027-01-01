# Xiaomo Island (小墨学习岛)

> [中文说明](README.md) · **License**: [MIT](LICENSE)

![Xiaomo Island Screenshots](docs/assets/overview.jpg)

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
