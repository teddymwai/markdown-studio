# Edulis Chromium Studio Platform v1.1.1-rc.1 - Lagopus Helvetica

- **Release Tag:** `LagopusHelvetica_v1.1.1-rc.1`
- **Release Stage:** Release candidate for `staging`
- **Date:** 2026-12-03
- **Extension:** MarkDownStudio
- **Publisher:** Edulis Secure Systems Hub Limited (`Ted Mwai`)
- **Base Release:** `LagopusHelvetica_v1.1.0`

---

## Summary

This staging candidate hardens pageless PDF sizing and print layout for long Markdown documents. It improves height measurement in constrained and split-view previews, and prevents wide code, tables, and media from being clipped at the selected print width.

## Changes

- **Measure at print width:** Temporarily apply a measurement stylesheet at the configured 220 mm page width. Remove workspace height and overflow constraints, and apply print-width wrapping and media sizing while measuring the preview.
- **Preserve preview state:** Restore the preview pane's inline width and maximum width and remove the temporary measurement stylesheet before opening the browser print dialog.
- **Fit long content:** Wrap long code and table content, constrain images and SVGs to the print width, and allow large blocks to flow across printed pages rather than forcing them to remain intact.
- **Tighten page-height estimate:** Reduce the extra height reserve from 24 px to 8 px while retaining the 297 mm minimum and 5000 mm maximum page-height limits.
- **Keep the extension boundary unchanged:** No manifest, permission, network-policy, or third-party dependency changes. Standard Print / PDF remains paginated; the shared print stylesheet now wraps long code and table content.

## Verification

- `node --check MarkDownStudio/renderer.js`
- `node --check MarkDownStudio/viewer.js`
- `node --check MarkDownStudio/file-viewer.js`
- `python3 -m compileall -q .`
- `python3 MarkDownStudio/build-standalone.py`
- `python3 tools/readme_cards/build.py --selftest` — passed (10 SVGs, 0 policy violations)
- Template self-tests — passed (tool, server, and UltraRed reporting)
- TedRedCraft Tier 1 SAST (`pre-commit`) — passed (0 findings)
- TedRedCraft Tier 2 Loopback DAST (`pre-push`) — passed (0 findings)
- Python unit-test discovery — not run: this repository has no `tests/` directory.

## Staging Notes

This is a release candidate, not a production release. Promote to `main` only after staging validation and release sign-off. Pageless output remains a single custom-sized page subject to Chromium's 5000 mm limit; use the standard paginated Print / PDF action for conventional multi-page documents.
