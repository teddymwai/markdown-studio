# Edulis Chromium Studio Platform v1.0.1 - Lagopus

- **Release Tag:** `Lagopus_v1.0.1`
- **Extension / Web App:** `MarkDownStudio` (`v1.0.0`)
- **Publisher:** Edulis Secure Systems Hub Limited (`Ted Mwai`)
- **Live Hosted Workbench:** https://teddymwai.github.io/markdown-studio/

---

## Highlights

- **Root Card-Driven `README.md`**: Added a repository landing page emulating the `teddymwai/teddymwai` `<picture>` card structure, marker-delimited sections, and scannable feature/stack tables across Security, Capabilities, Install & Build, Vendored Stack, and Edulis SSH ecosystem links.
- **Dual-Polarity SVG Header Cards (`assets/cards/`)**: Generated 10 theme-aware SVG cards (`hero` + 4 section lane headers in Dark Obsidian `#0c0c0e` / `#151518` / `#d4a853` and Warm Ivory `#f8f6f1` / `#fdfbf7` / `#8c6218`) anchored to the Edulis `V3.2B-1` signet (`MarkDownStudio/icons/edulis-mark.svg`).
- **Deterministic Card Builder & Verifier (`tools/readme_cards/`)**: Added zero-dependency Python 3.9+ stdlib `build.py` (`--check`, `--selftest`) with a 5-section `README.md` validating card sync, SVG XML well-formedness, canonical attribution, and zero-emoji compliance while keeping `MarkDownStudio/` isolated for unpacked Chromium loading.

## Verification

- `python3 tools/readme_cards/build.py --check` (`10` SVG cards in sync)
- `python3 tools/readme_cards/build.py --selftest` (`10` SVGs, `0` policy violations)
- `python3 -m compileall -q .`
- `python3 MarkDownStudio/build-standalone.py`
- TedRedCraft Tier 1 SAST (`pre-commit`) and Tier 2 Loopback DAST (`pre-push`) passed with `0` findings.
