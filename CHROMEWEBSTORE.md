# Chrome Web Store Listing — MarkDownStudio

> Last Updated: 2026-12-23

## Store Listing

**Extension Name** [REQUIRED]
MarkDownStudio

**Short Description** [REQUIRED]
View and edit local Markdown files offline with math, syntax highlighting, diagrams, outlines, and clean PDF export. 100% private.

**Detailed Description** [REQUIRED]
Open, read, and edit local Markdown files completely offline with rich math equations, syntax-highlighted code blocks, flowcharts and diagrams, outline navigation, and clean PDF export.

FEATURES
• Preview & Split Editing — Drag and drop one or multiple .md, .markdown, or .txt files, pick files from your computer, or write side-by-side with live preview and resizable panes.
• Rich Formatting Offline — Renders tables, footnotes, task checklists, inline and display math equations, syntax-highlighted code blocks, and flowcharts/diagrams without any internet connection.
• Floating Navigation & Section Templates — Jump between headings with an interactive Table of Contents outline, or insert 43 ready-made README, documentation, and specification templates directly at your cursor.
• Flexible Export & Copy — Export standard paginated PDFs, single-sheet pageless PDFs for long technical documents, download edited .md files, or copy formatted rich text and raw Markdown.
• Recent Files Archive — Quickly switch between queued files or reopen recently viewed documents stored privately on your device, with one-click history clearing.
• Automatic Dark & Light Themes — Follows your system appearance across high-contrast Obsidian dark and Warm Ivory light reading palettes.

HOW TO USE
1. Click the MarkDownStudio icon in your Chrome toolbar to open the workspace.
2. Drop any local Markdown file onto the page, click "Choose file(s)", or click "Load sample" to preview capabilities.
3. Switch between Preview and Split mode to edit live, open the left tool bar for the Contents outline or Section Templates, and export to PDF or .md when finished.
4. Optional: To render local .md and .markdown files automatically when opening file:// paths in Chrome, enable "Allow access to file URLs" on MarkDownStudio's Details page in chrome://extensions.

PRIVACY
MarkDownStudio collects zero personal data, zero telemetry, and makes zero network requests. Every document you view, edit, or save stays strictly on your device. Recent files and layout preferences are stored locally in your browser and can be erased anytime via Recent -> Clear history.

PERMISSIONS
MarkDownStudio requests zero web site permissions and zero broad browser permissions. Direct local file rendering for .md and .markdown files stays inactive unless you explicitly opt in by enabling "Allow access to file URLs" in Chrome.

SUPPORT
Found a bug or have a feature request? Email ted@tedcraft.dev or open an issue at https://github.com/teddymwai/markdown-studio/issues.

Version 1.2.1 — Chrome Web Store release preparation: refined direct local file matching to .md and .markdown files, improved keyboard and screen-reader accessibility, live dark/light diagram theme updates, and streamlined store metadata.

**Category** [REQUIRED]
Developer Tools

**Single Purpose** [REQUIRED]
Renders and edits local Markdown documents offline in a browser workspace with outline navigation, diagrams, math equations, and PDF export.

**Primary Language** [REQUIRED]
English

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `MarkDownStudio/icons/icon-128.png` |
| Screenshot 1 [REQUIRED] | 1280×800 PNG | ✅ Ready | `assets/cws/screenshot-1-welcome.png` |
| Screenshot 2 [RECOMMENDED] | 1280×800 PNG | ✅ Ready | `assets/cws/screenshot-2-split-dark.png` |
| Screenshot 3 [RECOMMENDED] | 1280×800 PNG | ✅ Ready | `assets/cws/screenshot-3-sections-rail.png` |
| Screenshot 4 [RECOMMENDED] | 1280×800 PNG | ✅ Ready | `assets/cws/screenshot-4-light-mode.png` |
| Small Promo Tile [RECOMMENDED] | 440×280 PNG | ✅ Ready | `assets/cws/promo-small-440x280.png` |
| Marquee Promo Tile | 1400×560 | ⬜ Optional | — |

### Screenshot Notes
1. **Screenshot 1 (`screenshot-1-welcome.png`)**: Clean dark Obsidian welcome workspace showing drag-and-drop dropzone, `0 KB Sent · Local-only` trust indicator, file picker CTA, and direct `file://` opt-in guidance.
2. **Screenshot 2 (`screenshot-2-split-dark.png`)**: Split editor and live preview rendering `sample.md` with tables, task lists, Mermaid architecture diagram, highlighted JavaScript, and KaTeX equations side-by-side.
3. **Screenshot 3 (`screenshot-3-sections-rail.png`)**: Expanded floating left tool bar with the 43-template Section catalog open and hover guidance popover visible.
4. **Screenshot 4 (`screenshot-4-light-mode.png`)**: Warm Ivory Parchment light mode preview showing crisp editorial typography, rendered math, and code copy controls.
5. **Small Promo Tile (`promo-small-440x280.png`)**: Quiet Obsidian/Champagne Gold brand tile featuring the Edulis `V3.2B-1` signet, `MarkDownStudio` serif wordmark, and `Local-Only Markdown Workbench` subtitle.

## Permissions Justification

MarkDownStudio declares **zero** entries in `"permissions"` and **zero** entries in `"host_permissions"`.

| Declaration | Type | Justification |
|-------------|------|---------------|
| `file://*/*.md`, `file://*/*.markdown` | `content_scripts` | Enables users who voluntarily toggle Chrome's "Allow access to file URLs" setting to view local Markdown files opened directly via `file://` URLs with formatted prose, tables, math, and diagrams. Inactive by default until user opt-in; never accesses any `http://` or `https://` website. |
| `vendor/katex/fonts/*` (matched to `file://*/*`) | `web_accessible_resources` | Allows locally bundled math typography font files to render equations cleanly inside opt-in local `file://` Markdown documents without making any network requests. |

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

*(All document parsing, rendering, editing, PDF export, and optional recent-file history happen strictly locally on the user's device. Zero bytes are transmitted off-device; `content_security_policy` enforces `connect-src 'none'`.)*

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED]
https://teddymwai.github.io/markdown-studio/privacy.html

## Distribution

**Visibility**: Unlisted *(Pilot submission — direct link only; planned transition to Public after pilot verification)*
**Publish Mode**: Publish automatically upon review approval
**Regions**: All regions

## Developer Info

**Publisher Name** [REQUIRED]
Edulis Secure Systems Hub Limited

**Contact Email** [REQUIRED]
ted@tedcraft.dev

**Support URL / Email** [RECOMMENDED]
https://github.com/teddymwai/markdown-studio/issues

**Homepage URL** [RECOMMENDED]
https://teddymwai.github.io/markdown-studio/

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.2.1 | 2026-12-23 | Initial Chrome Web Store Unlisted pilot (`LagopusHyperborea_v1.2.1`): shortened manifest description to 130 chars, restricted `file://` content script to `.md`/`.markdown`, improved keyboard/ARIA accessibility and live dark/light diagram theme updates, added hosted Privacy Policy and deterministic CWS ZIP packager. | Draft |

## Review Notes

### Reviewer Testing Guide
1. Click the **MarkDownStudio** toolbar icon to open `viewer.html`.
2. Click **Load sample** to verify offline rendering of tables, task lists, syntax-highlighted code blocks, KaTeX math equations, and Mermaid diagrams.
3. Click **Split** to test live side-by-side editing, resizable panes, the floating left **Contents** / **Sections** tool bar, **Download .md**, **Print / PDF**, and **Pageless PDF**.
4. *(Optional)* Enable **Allow access to file URLs** in `chrome://extensions` and open any local `.md` file via `file://` to verify direct local file rendering.

### Known Architecture Notes for Reviewers
- **Strict Zero-Network Design**: All JavaScript libraries and fonts are locally bundled under `vendor/` (standard minified upstream releases, no obfuscation, no remotely hosted code). `manifest.json` enforces `connect-src 'none'`.
- **Outbound Reference Links**: Links inside the optional **Edulis Suite** drawer and footer point to documentation, GitHub source, and companion projects and open only on explicit user click; the extension never injects content or links into web pages.

### Rejection History
*(None — initial pilot submission)*
