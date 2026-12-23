# `tools/cws_package` — Chrome Web Store Release Packager

## 1. Architectural Overview

`tools/cws_package/package.py` validates Chrome Web Store Manifest V3 invariants against `MarkDownStudio/manifest.json` and `CHROMEWEBSTORE.md`, then synthesizes a deterministic, stripped ZIP package ready for Chrome Developer Dashboard upload.

Enforced pre-publish gates:
- `manifest_version == 3`, valid SemVer version, `name <= 75` chars, and `description <= 132` chars.
- Zero `permissions` and zero `host_permissions`; direct `file://` content script matching scoped strictly to `.md` and `.markdown` (no `.txt`, no web origins).
- Strict zero-network CSP (`connect-src 'none'`, `script-src 'self'`).
- Physical PNG verification and exact IHDR pixel dimension matching (`16`, `32`, `48`, `128`) for every icon referenced in `manifest.json`.
- Asset integrity check confirming every `background.service_worker` and `content_scripts` JS/CSS reference exists in the packaged archive.
- `CHROMEWEBSTORE.md` name and short-description parity check.
- Deterministic exclusion of dev scripts (`build-standalone.py`), standalone HTML builds (`viewer-standalone.html`), markdown docs (`README.md`, `BETA-ROADMAP.md`, `SHOWCASE.md`, `sample.md`), and caches (`__pycache__/`, `.DS_Store`).

## 2. Deployment & Environment Resolution

Supports `--deployment` / `-d` (`local`, `staging`, `prod`, `lab`; defaults to `local`) to partition output artifacts cleanly under `output/<deployment>/cws_package/<YYYY-MM-DD_HHMMSS>/`. Source directory (`--source`) and listing metadata (`--cws-doc`) resolve dynamically relative to the repository root without hardcoded workstation paths.

## 3. Credential & Authentication Guide

This tool is 100% offline and requires zero API keys, cookies, or network sessions. Chrome Web Store upload occurs separately through the authenticated Chrome Developer Dashboard using the emitted ZIP artifact.

## 4. How to Run

Run the zero-write preflight selftest:

```bash
python3 tools/cws_package/package.py --selftest
```

Build a verified Chrome Web Store release archive under `output/local/cws_package/<timestamp>/`:

```bash
python3 tools/cws_package/package.py --deployment local
```

Build a staging verification bundle:

```bash
python3 tools/cws_package/package.py --deployment staging
```

## 5. Output Artifacts

Each non-selftest execution writes to:

```text
output/<deployment>/cws_package/<YYYY-MM-DD_HHMMSS>/
├── MarkDownStudio-v<version>.zip  # Deterministic CWS upload archive (dev/docs stripped)
├── verdict.json                   # AutonomousRunVerdict v1.0.0 machine-readable result
└── run-report.md                  # Human-readable invariant table, SHA-256, included/excluded manifest
```
