# README Cards Builder (`tools/readme_cards`)

## 1. Architectural Overview
`build.py` is a zero-dependency Python 3.9+ standard-library generator that compiles the Edulis Unified Signet (`MarkDownStudio/icons/edulis-mark.svg`) and the dual-mode Obsidian / Warm Ivory palette into dark and light SVG header cards under `assets/cards/` for the root `README.md`.

It enforces repository invariants: zero emojis, valid SVG XML, canonical `Edulis Secure Systems Hub Limited` attribution, and 1:1 coverage between `assets/cards/*.svg` and `README.md` `<picture>` tags.

## 2. Deployment & Environment Resolution
Runs locally on macOS/Linux and in CI environments using system `python3` (3.9+). No virtual environment or third-party packages are required.

## 3. Credential & Authentication Guide
No credentials, tokens, or network requests are required. Execution is 100% offline.

## 4. How to Run

```bash
# Regenerate all dual-polarity SVG cards in assets/cards/
python3 tools/readme_cards/build.py

# Verify committed SVG cards match generator output
python3 tools/readme_cards/build.py --check

# Run policy, attribution, XML, and README reference self-tests
python3 tools/readme_cards/build.py --selftest
```

## 5. Output Artifacts

```text
assets/cards/
├── hero-dark.svg
├── hero-light.svg
├── lane-security-dark.svg
├── lane-security-light.svg
├── lane-capabilities-dark.svg
├── lane-capabilities-light.svg
├── lane-install-dark.svg
├── lane-install-light.svg
├── lane-stack-dark.svg
└── lane-stack-light.svg
```
