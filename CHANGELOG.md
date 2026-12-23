# Changelog & Architectural Release Lineage (`CHANGELOG.md`)

All notable architectural enhancements, security invariants, interactive dashboard upgrades, and suite certifications for **Edulis Chromium Studio** are documented in this file.

- **Release Nomenclature**: Strictly governed by the Ptarmigan (*Lagopus*) taxonomic specification ([`docs/releases/LAGOPUS_NOMENCLATURE_SPEC.md`](docs/releases/LAGOPUS_NOMENCLATURE_SPEC.md)).
- **Release Index**: Canonical tags, branches, and commit SHAs are synchronized in [`docs/RELEASE_REGISTER.md`](docs/RELEASE_REGISTER.md).
- **Promotion Workflow**: Staging-to-production validation gates are governed by [`docs/push2git.md`](docs/push2git.md).
- **Pagination Convention**: The active/latest release and open engineering watchouts remain expanded at the top of this document; historical releases are paginated inside collapsible `<details>` blocks below.

---

## [v1.2.1 — 2026-12-23] Lagopus Hyperborea (Chrome Web Store Unlisted Pilot & Modern Web Guidance Hardening)

| Field | Value |
| :--- | :--- |
| **Taxonomic Identifier** | `LagopusHyperborea_v1.2.1` |
| **Stage / Branch** | `GA Patch` (`main`) |
| **Primary Subsystems** | `MarkDownStudio/manifest.json`, `background.js`, `tokens.css`, `viewer.html`, `viewer.js`, `file-viewer.js`, `viewer.css`, `docs/privacy.html`, `CHROMEWEBSTORE.md`, `tools/cws_package/package.py`, `assets/cws/` |
| **Validation Status** | `compileall -q`, `node --check`, `tools/cws_package/package.py --selftest`, `tools/readme_cards/build.py --check --selftest`, live Chrome DevTools zero-issue verification, and TedRedCraft Tier 1/2 SAST & Loopback DAST passed cleanly. |

### Architectural Updates
- **Chrome Web Store MV3 Compliance**: Shortened `manifest.json` `"description"` to 130 characters (within the 132-character CWS ceiling), restricted opt-in `file://` content script matching strictly to `.md` and `.markdown` (keeping `.txt` in the manual file picker), and hardened `background.js` with `async`/`await` error handling.
- **Modern Web Guidance Accessibility & Theme Parity**: Added `inert` synchronization on the closed floating flyout panel, `aria-pressed` state sync on the Preview/Split toggle, dynamic SPA `<title>` updates, live `prefers-color-scheme` Mermaid re-rendering without page reload, `accent-color: var(--accent)`, explicit `:focus-visible` rings, `prefers-reduced-motion` support, and `id`/`name` attributes on dynamically generated inputs.
- **Hosted Privacy Policy & Store Assets**: Added `docs/privacy.html` wired into `.github/workflows/deploy-pages.yml` (`https://teddymwai.github.io/markdown-studio/privacy.html`), authored `CHROMEWEBSTORE.md` as the single source of truth for store metadata and permissions review, and captured four `1280×800` screenshots plus a `440×280` Small Promo Tile under `assets/cws/`.
- **Deterministic CWS Packager (`tools/cws_package/`)**: Built an offline Manifest V3 preflight validator and clean ZIP packager emitting `verdict.json`, `run-report.md`, and stripped release archives under `output/<deployment>/cws_package/<timestamp>/`.

---

## Historical Releases (Paginated Archive)

<details>
<summary><strong>[v1.2.0 — 2026-12-15] Lagopus Hyperborea (Variant C Floating Hover Tool Bar & Offline Section Templates)</strong></summary>

| Field | Value |
| :--- | :--- |
| **Taxonomic Identifier** | `LagopusHyperborea_v1.2.0` |
| **Stage / Branch** | `GA Minor` (`main`) |
| **Primary Subsystems** | `MarkDownStudio/sections.js`, `viewer.html`, `viewer.css`, `viewer.js`, `build-standalone.py`, `manifest.json` |
| **Validation Status** | `compileall -q`, `node --check` (`sections.js`, `viewer.js`, `renderer.js`, `file-viewer.js`), `build-standalone.py`, `tools/readme_cards/build.py --check --selftest`, and TedRedCraft Tier 1/2 SAST & Loopback DAST passed cleanly. |

### Architectural Updates
- **Variant C Floating Hover Tool Bar**: Replaced the topbar `Contents` toggle and static left TOC drawer with a content-sized, vertically centred floating bar (`76px` resting, `212px` on hover/focus/open) containing Home (`V3.2B-1` signet) and `Contents` / `Sections` flyout triggers—zero pin/collapse gimmick buttons.
- **Offline Section Templates (`sections.js`)**: Bundled **43** zero-network Markdown templates across `README` (26), `Technical Docs` (10), and `AI / LLM Specs` (7) with live search, category filter pills, `+ Custom` quick insert, detected-in-doc heading dots, and a right-anchored hover/focus preview popover showing 1-line usage guidance and raw Markdown.
- **Cursor-Aware Insertion, `Download .md` & Inline Rename**: Clicking a template in Preview mode auto-switches to Split, inserts at the caret with clean spacing, and updates rendered preview and outline dots. Added `Download .md` to the editor toolbar and click-to-rename filename editing in `#docMetaBar`.
- **Inherited `v1.1.1-rc.1` Hardening**: Includes pageless PDF measurement and long-content print wrapping (`renderer.js`, `viewer.css`).

</details>

<details>
<summary><strong>[v1.1.1-rc.1 — 2026-12-03] Lagopus Helvetica (Pageless PDF Layout Hardening)</strong></summary>

| Field | Value |
| :--- | :--- |
| **Taxonomic Identifier** | `LagopusHelvetica_v1.1.1-rc.1` |
| **Stage / Branch** | `Release Candidate` (`staging`) |
| **Primary Subsystems** | `MarkDownStudio/renderer.js`, `MarkDownStudio/viewer.css` |
| **Validation Status** | Local syntax, standalone build, Python compilation, README-card checks, harness self-tests, and TedRedCraft Tier 1/2 audits passed with 0 findings. Repository unit-test discovery is unavailable because no `tests/` directory exists. |

### Architectural Updates
- **Pageless PDF Measurement Hardening**: Measure the preview at the target print width using a temporary measurement stylesheet that removes workspace sizing/overflow constraints and applies print-width wrapping to code, tables, images, and SVGs. Restore the preview's inline width constraints and remove the temporary stylesheet before opening print.
- **Long-Content Print Layout**: Wrap long code and table content and constrain images/SVGs to the print width. Reduce the extra page-height allowance while retaining the existing 5000 mm single-page cap.
- **Compatibility**: No manifest, permission, or network-policy changes. Standard Print / PDF remains paginated; its print stylesheet now wraps long code and table content to avoid horizontal clipping.

</details>

<details>
<summary><strong>[v1.1.0 — 2026-12-03] Lagopus Helvetica (Pageless PDF Export & Back-to-Top Scroll-Sync Fix)</strong></summary>

| Field | Value |
| :--- | :--- |
| **Taxonomic Identifier** | `LagopusHelvetica_v1.1.0` |
| **Stage / Branch** | `GA Minor` (`main`) |
| **Primary Subsystems** | `MarkDownStudio/renderer.js`, `viewer.html`, `viewer.js`, `file-viewer.js`, `viewer.css`, `manifest.json` |
| **Validation Status** | `compileall -q`, `node --check` (`renderer.js`, `viewer.js`, `file-viewer.js`), `build-standalone.py`, and TedRedCraft Tier 1/2 SAST & Loopback DAST passed with 0 findings. |

### Architectural Updates
- **Pageless PDF Export (`printPageless`)**: Added a **Pageless PDF** toolbar action in both the studio viewer (`viewer.html`/`viewer.js`) and direct `file://` viewer (`file-viewer.js`). Measures rendered document height at print width (`220mm`, `12mm` margins), dynamically injects `@page { size: 220mm <height>mm; margin: 12mm; }` prior to `window.print()`, and cleans up on `afterprint` so standard **Print / PDF** remains paginated.
- **Back-to-Top Scroll-Sync & Quirks Mode Fix**: Resolved split-mode smooth-scroll cancellation by temporarily locking scroll sync (`lockScrollSync(700)`) while scrolling both `previewPane` and `input` to top, and added `document.documentElement` / `document.body` fallbacks for `file://` Quirks Mode pages.
- **Print CSS Hardening**: Added `height: auto !important` on `.preview-pane` in `@media print` (fixing split-view print clipping) and `break-inside: avoid` on `.prose img` for paginated exports.

</details>

<details>
<summary><strong>[v1.0.1 — 2026-12-02] Lagopus (Root Card-Driven README & Dual-Polarity SVG Header System)</strong></summary>

| Field | Value |
| :--- | :--- |
| **Taxonomic Identifier** | `Lagopus_v1.0.1` |
| **Stage / Branch** | `GA Patch` (`main`) |
| **Primary Subsystems** | `README.md`, `assets/cards/*`, `tools/readme_cards/` |
| **Validation Status** | `compileall -q`, `tools/readme_cards/build.py --check --selftest`, `templates/* --selftest`, `MarkDownStudio/build-standalone.py`, and TedRedCraft Tier 1/2 SAST & Loopback DAST passed cleanly. |

### Architectural Updates
- Added root [README.md](README.md) emulating the `teddymwai/teddymwai` dual-polarity `<picture>` card structure, marker-delimited sections (`<!-- BEGIN:... -->`), and structured overview tables.
- Generated 10 deterministic Obsidian (`#0c0c0e` / `#151518` / `#d4a853`) and Warm Ivory (`#f8f6f1` / `#fdfbf7` / `#8c6218`) SVG header cards under `assets/cards/` anchored to the Edulis `V3.2B-1` signet (`MarkDownStudio/icons/edulis-mark.svg`).
- Added zero-dependency Python generator and invariant verifier (`tools/readme_cards/build.py`) with 5-section `tools/readme_cards/README.md`, keeping `MarkDownStudio/` isolated for clean `chrome://extensions` Load Unpacked installation.

</details>

<details>
<summary><strong>[v1.0.0 — 2026-12-02] Lagopus (Edulis Chromium Studio & MarkDownStudio Baseline)</strong></summary>

| Field | Value |
| :--- | :--- |
| **Taxonomic Identifier** | `Lagopus_v1.0.0` |
| **Stage / Branch** | `Baseline Release` (`main`) |
| **Primary Subsystems** | `MarkDownStudio/` MV3 Extension + Standalone Viewer, Edulis `V3.2B-1` Brand System, Antigravity Core Template Harness, TedRedCraft Security Integration |
| **Validation Status** | `compileall -q`, `templates/* --selftest`, `build-standalone.py`, Chrome verification (`0` console errors, `0` outbound requests, Highlight.js `11.11.1`, Mermaid `11.4.1`, KaTeX `0.19.1`, TOC, Split, IndexedDB, Edulis Suite referrer & copyright footer), and TedRedCraft Tier 1/2 SAST passed cleanly. |

### Architectural Updates
- Integrated `/Users/ted/Development/antigravity-core-template` at workspace root (`Edulis Chromium Studio`), keeping `MarkDownStudio/` isolated for clean `chrome://extensions` Load Unpacked loading.
- Rebranded `Render MD` to `MarkDownStudio` under **Edulis Secure Systems Hub Limited** (`V3.2B-1` SVG/PNG icons, Obsidian/Ivory dual-mode palette, Apple HIG capsules, and strict `connect-src 'none'` zero-network CSP).
- Implemented all six roadmap upgrades: TOC outline & scroll spy, `@media print` Save-as-PDF + rich copy, split scroll sync & resizable divider + document metrics, `IndexedDB` recent files & multi-file queue, offline vendored Mermaid `11.4.1`, and direct `file://` content script rendering.
- Removed obsolete empty `/Users/ted/Development/In-Browser MD Viewer Extension` directory.

</details>

<details>
<summary><strong>[v1.2.0 — 2026-11-22] Template Lineage: Lagopus Hyperborea (Full-SDLC, Interactive Dashboards & UltraRed Reporting)</strong></summary>

### Architectural Updates
- Codified the **7-Capability Interactive Operator Dashboard Mandate** (`.agents/rules/08-interactive-dashboard-architecture.md` and `.agents/skills/interactive-dashboard-architect/SKILL.md`), eliminating passive status dashboards in favor of full control planes with run creation, DAG plan previews, live incremental event monitoring, multi-session `409 Conflict` one-click reset, state hydration across browser refreshes, in-app report rendering with on-demand markdown synthesis, Studio Curve (`img001.jpg`) composite canvas, `TooltipManager`, and `file://` offline preview mode.
- Upgraded `templates/server_boilerplate.py` and authored `templates/dashboard_boilerplate.html` as a complete reference control plane with `ensure_dashboard_running()` in-tandem daemon startup, `.resolve().is_relative_to()` path confinement (`SEC-01`), CSRF & loopback Origin checks (`SEC-02`), 1MB body ceiling (`SEC-04`), and DOM escaping (`SEC-JS-INNER-HTML`).
- Added `templates/ultrared_reporting.py` implementing the zero-dependency **UltraRed Run Reporting Engine** (`<projectTitle>_<YYYYMMDD_HHMMSS>/mainReport.md`, `findings.json`, `summary.json`) with Executive Scorecard, *What Was Run*, *What Was Safe* (evidence-backed eliminations), *What Needs Immediate Attention* (3 Hard Gates + 3-Tuple deduplication), *Other Items*, and *ARTEX 7-Check Pre-Submission Self-Verification*.
- Codified the **Full-SDLC & 3-Tier Git Promotion Lifecycle** (`.agents/rules/09-full-sdlc-git-and-release-lifecycle.md`, `.agents/skills/sdlc-git-release-lifecycle/SKILL.md`, and `docs/push2git.md`) covering `ADOPT`/`REJECT`/`HOLD` planning triage, Anti-Seam-Rot contracts, the 7-Check "Forgotten Bits" pre-commit gate, `Why`/`Trade-off`/`Touches` commit protocol, `beta/unstable-nightly` $\rightarrow$ `staging` $\rightarrow$ `--ff-only` `main` promotion, Commit-and-Purge legacy archiving, and `GH013` protected tag deletion.

</details>

<details>
<summary><strong>[v1.1.0 — 2026-11-21] Template Lineage: Lagopus Helvetica (TedRedCraft Security Harness & Port/Session Control Plane)</strong></summary>

### Architectural Updates
- Integrated TedRedCraft (`https://github.com/teddymwai/TedRedCraft`) 3-tier polyglot SAST/DAST, 4 disciplined rules, VulnHunter 3 Hard Gates, Sudus 5-Lens Adversary Review, and loopback scope lock (`assert_local_loopback_scope`).
- Established dedicated port allocation register (`8770`, `8780`, `8790`), `SO_REUSEADDR` socket reuse, `EADDRINUSE` auto-recovery, thread-safe session state machines, and `PROD-MUTATE` production mutation safety interlock.

</details>

<details>
<summary><strong>[v1.0.0 — 2026-11-18] Template Lineage: Lagopus (Initial Autonomous Engineering Template)</strong></summary>

### Architectural Updates
- Initial codification of the Closed-Loop Verification Protocol ("No Eye-Tour"), Stage 0 DOM probing, Living Invariant Matrix, UI Unslop & Apple HIG component standards, Dynamic Tooling & Output Hierarchy, Interactive Scrollytelling Walkthrough engine, and Ptarmigan (*Lagopus*) taxonomic release governance.

</details>
