# Tlias FullStack Studio (`tlias-academy`)

Interactive learning platform for the 200-episode course **《AI+JavaWeb 开发入门：Tlias 教学管理系统项目实战》** (`BV1yGydYEE3H`) and its official 20-day Feishu companion wiki (`JavaWeb + AI (2024)`).

## Commands

- **Start local server** (default `http://127.0.0.1:4175`, auto-increments if busy):
  ```powershell
  node server.mjs
  ```
- **Syntax-check all scripts**:
  ```powershell
  Get-ChildItem -Recurse -Include *.js, *.mjs | ForEach-Object { node --check $_.FullName }
  ```
- **GitHub remote**: `https://github.com/aimiliya825/tlias-fullstack-studio.git` (`main` branch).

## Architecture & Script Load Order

All browser scripts share `window.TLIAS` (compatible with both `http://127.0.0.1:4175` and direct `file://` opening) and **must** load in `index.html` in this exact order:

1. `js/utils/storage.js` — `localStorage` persistence (`tlias_studio_v1_*` keys for theme, completed chapters, bookmarks, and 4-step pass checklist).
2. `js/utils/highlighter.js` — PUA-placeholder tokenizer (`TLIAS.highlight(code, lang)`) supporting `java`, `sql`, `xml`/`html`/`vue`, `js`, `yaml`/`nginx`/`dockerfile`/`bash`, and `json`.
3. `js/data/curriculum.js` — `courseMeta`, `engineeringLoops`, 8 `stages`, and `passChecklist`.
4. `js/data/chapters-part1.js` (`ch01`–`ch06`), `chapters-part2.js` (`ch07`–`ch11`), `chapters-part3.js` (`ch12`–`ch16`) — Core 16 chapters pushing into `window.TLIAS.chapters`.
5. `js/data/extras.js` — 7 Tlias `dbTables`, `aiScenarios`, `references` cheat sheet, `quizzes`, and `interviews`.
6. `js/data/plain-models.js` — Prepends section `0. 零基础白话秒懂` + `feishuDoc` badge onto each chapter in `window.TLIAS.chapters`, and defines `feishu20Days`, `bugFirstAid`, and `apiContracts`.
7. `js/components/labs.js` — `TLIAS.renderLabsView(container)` implementing the 4 interactive simulators (Tlias Full-Stack X-Ray Sandbox, MyBatis Dynamic SQL & Injection Lab, JWT/Interceptor/ThreadLocal/AOP Pipeline, 7-Table ER & DDL Explorer).
8. `js/app.js` — Hash router (`#/home`, `#/learn/<chId>`, `#/feishu-hub`, `#/labs`, `#/ai-studio`, `#/reference`, `#/quiz`), TOC scroll navigation, and `Ctrl+K` global search.

## Editing Guidelines

- **每次修改都提交一次 Git 仓库**：每次完成代码、配置或文档修改后，都必须立即将变更提交到本地 Git 仓库（`git add` + `git commit`），并撰写清晰的提交说明。除非用户明确要求，否则不要自动执行 `git push`。
- When adding new `.js` or `.css` files, register them in `index.html` in dependency order and **restart `node server.mjs`** so its startup in-memory asset cache (`assetCache`) reloads the new files.
- Keep explanations beginner-friendly: introduce new concepts with a concrete real-world analogy before presenting SpringBoot 3 (`jakarta.*`), MyBatis XML, or Vue 3 `<script setup>` code.
