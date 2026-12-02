# MarkDownStudio — Roadmap & Release Status

**MarkDownStudio** (`Lagopus_v1.0.0`, under **Edulis Chromium Studio**) is a strict zero-network, local-first Markdown workbench built for Chromium by **Edulis Secure Systems Hub Limited**.

## Implemented in v1.0.0 (`Lagopus`)

- Chromium Manifest V3 extension (`MarkDownStudio`) with strict `connect-src 'none'` CSP and zero network calls.
- Edulis `V3.2B-1` three-resolution SVG/PNG signet integration and Obsidian / Warm Ivory dual-mode tokens.
- Multi-file drag-and-drop queue, file picker, split live editor, bundled `sample.md`, and `viewer-standalone.html`.
- **Navigation:** Collapsible Contents outline (`h1–h4`), active heading scroll spy, anchor links, and Back-to-Top button.
- **Export & Sharing:** `@media print` Save-as-PDF layout and rich HTML + plain-text clipboard copy.
- **Writing Workflow:** Resizable split divider (`25%–75%`), proportional scroll sync, and live word/character/reading-time metrics.
- **Document Management:** Local `IndexedDB` archive (`MarkDownStudioDB`) for recent files and UI preferences.
- **Richer Markdown:** Locally vendored `mermaid.min.js` (`11.4.1`) with `securityLevel: 'strict'` and DOMPurify SVG sanitization.
- **Direct `file://` Navigation:** Opt-in `content_scripts` support for `file://*/*.md`, `.markdown`, and `.txt` when **Allow access to file URLs** is enabled in Chrome.

## Future Candidates (Post-v1.0.0)

1. **Optional GitHub Pages Static Mirror:** Static web deployment of `viewer-standalone.html` with explicit deployment review.
2. **Relative Local Image Resolution:** Safe relative asset handling within `FileSystemFileHandle` / directory picker workflows.
3. **Configurable Syntax Themes & Keyboard Palette:** Additional Obsidian/Emerald code palettes and keyboard shortcut modal.
4. **Expanded Accessibility & Localization:** Screen-reader live region refinements and localized UI strings.
