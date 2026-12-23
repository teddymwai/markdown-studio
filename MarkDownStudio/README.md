# MarkDownStudio

**Local-first Markdown workbench by Edulis Secure Systems Hub Limited.**  
Render local `.md`, `.markdown`, and `.txt` files in Chromium with KaTeX math, highlighted code, offline Mermaid diagrams, outline navigation, and split editing—without sending a single byte over the network.

---

## Install in Chromium

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Choose **Load unpacked** and select this `MarkDownStudio` folder.
4. Click the **MarkDownStudio** toolbar icon to open the workbench tab.
5. *(Optional for direct `file://` URLs)* On the extension's **Details** card in `chrome://extensions`, toggle **Allow access to file URLs** to render local `.md` and `.markdown` files directly when opened from the address bar or Finder (`.txt` files remain supported via drag-and-drop and the file picker).

---

## Privacy & Local-Only Guarantees (`0 KB Sent · Local-only`)

- **Zero network requests**: All scripts, stylesheets, icons, and KaTeX fonts are bundled locally. `manifest.json` enforces `connect-src 'none'`, `script-src 'self'`, and `object-src 'self'`.
- **Zero telemetry or uploads**: Files are read strictly via the browser `File` API or local `file://` content script (when explicitly enabled by you in Chrome).
- **On-device history**: Recent documents and UI preferences (`mode`, `scrollSync`, `tocOpen`, `splitRatio`) are persisted locally in your browser's `IndexedDB` (`MarkDownStudioDB`) and can be wiped anytime via **Recent → Clear history**.
- **Zero broad permissions**: Requests no `https://*` host permissions, no `tabs` permission, and no `storage` permission.
- **Sanitized output**: Raw HTML in Markdown and generated Mermaid SVGs pass through strict `DOMPurify` sanitization (`script`, `style`, `iframe`, `object`, `embed`, `form`, and inline `style`/`on*` handlers blocked); Mermaid runs with `securityLevel: 'strict'`.

---

## Modes & Capabilities

- **Preview & Split Modes**: Drag-and-drop single or multiple files (queued automatically), open via file picker, write/paste in Split view, or load the bundled `sample.md`.
- **Navigation (Contents Outline)**: Collapsible Table of Contents rail extracted from `h1–h4`, active section scroll spy, clickable heading anchors, and floating **Top** button.
- **Writing Workflow**: Live word/character/reading-time counters (`tabular-nums`), proportional Split scroll sync toggle, and draggable/keyboard-accessible split-pane divider (`25%–75%`).
- **Export & Sharing**: **Print / PDF** clean paper layout (`@media print`) and **Copy** rendered rich text (`text/html` + `text/plain`) or raw Markdown (`View source`).
- **Dual-Mode Edulis Palette**: Follows OS `prefers-color-scheme` automatically across Obsidian dark default (`#0c0c0e` / `#d4a853`) and Warm Ivory Parchment light mode (`#f8f6f1` / `#8c6218`).

---

## Standalone & Live Web App

Open the live hosted workbench at **[teddymwai.github.io/markdown-studio](https://teddymwai.github.io/markdown-studio/)**, download `viewer-standalone.html` from the GitHub Releases page, or build it locally from shared sources (`renderer.js`, `viewer.js`, `viewer.html`, `viewer.css`, `tokens.css`) via:

```bash
python3 build-standalone.py
```

---

## Edulis SSH & TedCraft Ecosystem

- [tedcraft.dev](https://tedcraft.dev) — Portfolio & Edulis Secure Systems Hub research dossier
- [blog.tedcraft.dev](https://blog.tedcraft.dev) — Engineering & security deep-dives
- [UnnestStudio](https://teddymwai.github.io/unnest-studio/) — Local-first JSON/NDJSON to CSV & XLSX workbench
- [NICE Competence Mapper](https://teddymwai.github.io/nice-framework-mapper/) — Client-side NIST SP 800-181 (v2.2.0) TKS mapper
- [TedCraft Works Catalogue](https://tedcraft.dev/works/) — SpeedMyNet, Resilient Orchestrator, RangeMaster & more

---

*Copyright © 2026 Ted Mwai · MarkDownStudio, a publication of Edulis Secure Systems Hub Limited*

---

## Bundled Libraries

| Package | Version | Local Path |
| --- | --- | --- |
| `markdown-it` | 15.0.3 | `vendor/markdown-it.min.js` |
| `markdown-it-task-lists` | 2.1.1 | `vendor/markdown-it-task-lists.min.js` |
| `markdown-it-footnote` | 4.0.0 | `vendor/markdown-it-footnote.min.js` |
| `DOMPurify` | 3.5.0 | `vendor/purify.min.js` |
| `highlight.js` | 11.11.1 | `vendor/highlightjs/highlight.min.js` |
| `KaTeX` | 0.19.1 | `vendor/katex/` (with local fonts) |
| `Mermaid` | 11.4.1 | `vendor/mermaid/mermaid.min.js` |

Third-party license notices are retained in `vendor/licenses/`.
