<!-- BEGIN:hero -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/cards/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/cards/hero-light.svg">
  <img alt="MarkDownStudio — Local-first Markdown workbench by Edulis Secure Systems Hub Limited" src="assets/cards/hero-dark.svg" width="100%">
</picture>
<!-- END:hero -->

<!-- BEGIN:summary -->
Local-first, zero-network Markdown workbench by **Edulis Secure Systems Hub Limited**. Render local `.md`, `.markdown`, and `.txt` files in Chromium or directly in the browser with KaTeX math, highlighted code, offline Mermaid diagrams, outline navigation, and split editing—without sending a single byte over the network.

[Live Web App](https://teddymwai.github.io/markdown-studio/) · [Extension Guide](MarkDownStudio/README.md) · [Showcase](MarkDownStudio/SHOWCASE.md) · [Changelog](CHANGELOG.md) · [Releases](https://github.com/teddymwai/markdown-studio/releases)
<!-- END:summary -->

---

### Privacy & Guarantees

<!-- BEGIN:security -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/cards/lane-security-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/cards/lane-security-light.svg">
  <img alt="01 Privacy & Guarantees — Strict zero-network runtime enforced by CSP and DOMPurify." src="assets/cards/lane-security-dark.svg" width="100%">
</picture>

| Guarantee | Enforcement | Scope |
| :--- | :--- | :--- |
| **Zero network requests** | `connect-src 'none'`, `script-src 'self'`, `object-src 'self'` in `manifest.json`; all scripts, stylesheets, icons, and KaTeX fonts bundled locally. | `0 KB SENT` |
| **Zero telemetry or uploads** | Documents are read strictly via the browser `File` API or opt-in local `file://` content script. | `LOCAL ONLY` |
| **On-device persistence** | Up to 15 recent files and UI preferences (`mode`, `scrollSync`, `tocOpen`, `splitRatio`) stored in browser `IndexedDB` (`MarkDownStudioDB`); wipeable anytime via **Recent -> Clear history**. | `INDEXEDDB` |
| **Minimal permissions** | Requests zero `https://*` host permissions, zero `tabs` permission, and zero `storage` permission. | `LEAST PRIV` |
| **Strict sanitization** | Rendered HTML and Mermaid SVGs pass through `DOMPurify` (`script`, `style`, `iframe`, `object`, `embed`, `form`, and inline `style`/`on*` attributes blocked); Mermaid runs with `securityLevel: 'strict'`. | `DOMPURIFY` |
<!-- END:security -->

---

### Capabilities

<!-- BEGIN:capabilities -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/cards/lane-capabilities-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/cards/lane-capabilities-light.svg">
  <img alt="02 Capabilities — Six integrated reading, editing, and export workflows." src="assets/cards/lane-capabilities-dark.svg" width="100%">
</picture>

| Module | What it does | Status | Entry |
| :--- | :--- | :--- | :--- |
| **Preview & Multi-File Queue** | Drag-and-drop single or multiple `.md` / `.markdown` / `.txt` files with automatic queuing, file picker, or bundled `sample.md`. *(Markdown · CommonMark)* | `READY` | [viewer.html](MarkDownStudio/viewer.html) |
| **Contents Outline & Scroll Spy** | Collapsible `h1`–`h4` Table of Contents rail with deterministic heading slugs, clickable anchors, `IntersectionObserver` scroll spy, and floating **Top** control. *(DOM · Observer)* | `READY` | [renderer.js](MarkDownStudio/renderer.js) |
| **Split Writing Ergonomics** | Live editor and preview panes with a draggable and keyboard-accessible divider (`25%`–`75%`), proportional scroll sync, and `tabular-nums` word/character/reading-time counters. *(Split · Sync)* | `READY` | [viewer.js](MarkDownStudio/viewer.js) |
| **Export & Rich Clipboard** | Clean `@media print` paper stylesheet for Save-as-PDF, dual-format rich HTML + plain-text clipboard copy, and raw **View source** toggle. *(Print · Clipboard)* | `READY` | [viewer.css](MarkDownStudio/viewer.css) |
| **Offline Math, Code & Diagrams** | Local KaTeX math (`$...$` and `$$...$$`), Highlight.js syntax highlighting, task lists, footnotes, and sanitized offline Mermaid diagrams. *(KaTeX · Mermaid)* | `READY` | [renderer.js](MarkDownStudio/renderer.js) |
| **Direct `file://` URL Rendering** | Opt-in content script renders `file://*/*.md`, `.markdown`, and `.txt` directly in-tab when **Allow access to file URLs** is enabled in Chromium. *(Content Script)* | `OPT-IN` | [file-viewer.js](MarkDownStudio/file-viewer.js) |
<!-- END:capabilities -->

---

### Install & Build

<!-- BEGIN:install -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/cards/lane-install-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/cards/lane-install-light.svg">
  <img alt="03 Install & Build — Load unpacked in Chromium, standalone HTML, or live web." src="assets/cards/lane-install-dark.svg" width="100%">
</picture>

| Mode | How to run | Network Policy | Target |
| :--- | :--- | :--- | :--- |
| **Chromium MV3 Extension** | Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select `MarkDownStudio/`. Toggle **Allow access to file URLs** on the extension Details card for direct `file://` rendering. | `connect-src 'none'` | [manifest.json](MarkDownStudio/manifest.json) |
| **Live Hosted Web App** | Launch immediately in any modern browser; all parsing, rendering, and storage stay client-side. | `CLIENT-SIDE` | [teddymwai.github.io/markdown-studio](https://teddymwai.github.io/markdown-studio/) |
| **Standalone Single-File HTML** | Download `viewer-standalone.html` from [Releases](https://github.com/teddymwai/markdown-studio/releases) or build locally from shared sources. | `OFFLINE FILE` | [build-standalone.py](MarkDownStudio/build-standalone.py) |

```bash
# Build the self-contained single-file MarkDownStudio workbench (viewer-standalone.html)
python3 MarkDownStudio/build-standalone.py
```
<!-- END:install -->

---

### Vendored Stack & Layout

<!-- BEGIN:stack -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/cards/lane-stack-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/cards/lane-stack-light.svg">
  <img alt="04 Vendored Stack — Offline-bundled parser, math, diagram, and sanitizer stack." src="assets/cards/lane-stack-dark.svg" width="100%">
</picture>

| Package | Version | Role | Local Path |
| :--- | :--- | :--- | :--- |
| `markdown-it` | `15.0.3` | CommonMark parser and typographer | [markdown-it.min.js](MarkDownStudio/vendor/markdown-it.min.js) |
| `markdown-it-task-lists` | `2.1.1` | GitHub-style checkbox task lists | [markdown-it-task-lists.min.js](MarkDownStudio/vendor/markdown-it-task-lists.min.js) |
| `markdown-it-footnote` | `4.0.0` | Academic footnote definitions and backrefs | [markdown-it-footnote.min.js](MarkDownStudio/vendor/markdown-it-footnote.min.js) |
| `DOMPurify` | `3.5.0` | Strict HTML and SVG sanitization | [purify.min.js](MarkDownStudio/vendor/purify.min.js) |
| `highlight.js` | `11.11.1` | Offline syntax highlighting across code blocks | [highlight.min.js](MarkDownStudio/vendor/highlightjs/highlight.min.js) |
| `KaTeX` | `0.19.1` | Local math typesetting with bundled `.woff2` fonts | [katex.min.js](MarkDownStudio/vendor/katex/katex.min.js) |
| `Mermaid` | `11.4.1` | Offline diagram rendering (`securityLevel: 'strict'`) | [mermaid.min.js](MarkDownStudio/vendor/mermaid/mermaid.min.js) |

Third-party license notices are retained in [`MarkDownStudio/vendor/licenses/`](MarkDownStudio/vendor/licenses/).

```text
markdown-studio/
├── MarkDownStudio/             # Isolated MV3 extension folder (select for Load unpacked)
│   ├── manifest.json           # Strict zero-network CSP and file:// content_scripts
│   ├── viewer.html / .js / .css# Workbench UI, split editor, IndexedDB archive
│   ├── renderer.js             # Shared markdown-it + DOMPurify + KaTeX + Mermaid pipeline
│   ├── file-viewer.js          # Direct file:// URL in-tab Markdown renderer
│   ├── tokens.css              # Dark Obsidian (#0c0c0e / #d4a853) & Warm Ivory (#f8f6f1 / #8c6218)
│   ├── build-standalone.py     # Zero-dependency single-file HTML packager
│   ├── icons/                  # Edulis V3.2B-1 three-resolution SVG and PNG signets
│   └── vendor/                 # Locally bundled JS, CSS, fonts, and license notices
├── assets/cards/               # Dual-polarity (dark / light) SVG header cards
├── tools/readme_cards/         # Deterministic SVG card builder and verification script
├── docs/                       # Release register, Lagopus nomenclature, roadmap, promotion guide
├── .github/workflows/          # GitHub Pages standalone deployment workflow
├── CHANGELOG.md                # Lagopus taxonomic release lineage
└── README.md                   # Repository landing page
```
<!-- END:stack -->

---

### Edulis SSH & Ecosystem

<!-- BEGIN:ecosystem -->
Built with the **Edulis Unified Signet (`V3.2B-1`)**, Obsidian (`#0c0c0e` / `#d4a853`) and Warm Ivory Parchment (`#f8f6f1` / `#8c6218`) dual-mode tokens, Apple HIG capsule ergonomics, and zero-emoji discipline.

| Work | Focus | Links |
| :--- | :--- | :--- |
| **TedCraft** | Engineering ledger, works dossiers, and security research by Ted Mwai. | [tedcraft.dev](https://tedcraft.dev) · [blog.tedcraft.dev](https://blog.tedcraft.dev) |
| **Unnest Studio** | Privacy-first streaming JSON / NDJSON to CSV & XLSX workbench. | [Repo](https://github.com/teddymwai/unnest-studio) · [Live](https://teddymwai.github.io/unnest-studio/) |
| **NICE Competence Mapper** | Client-side NIST SP 800-181 (v2.2.0) TKS mapper. | [Repo](https://github.com/teddymwai/nice-framework-mapper) · [Live](https://teddymwai.github.io/nice-framework-mapper/) |
| **Works Catalogue** | SpeedMyNet, Resilient Orchestrator, RangeMaster Cockpit, and curriculum. | [tedcraft.dev/works](https://tedcraft.dev/works/) |
<!-- END:ecosystem -->

---

<!-- BEGIN:connect -->
[Live Web App](https://teddymwai.github.io/markdown-studio/) · [TedCraft](https://tedcraft.dev) · [LinkedIn](https://www.linkedin.com/in/teddymwai/) · [GitHub](https://github.com/teddymwai) · [GitLab](https://gitlab.com/teddymwai)

<sub>Copyright &copy; 2026 Ted Mwai &middot; MarkDownStudio, a publication of Edulis Secure Systems Hub Limited</sub>
<!-- END:connect -->
