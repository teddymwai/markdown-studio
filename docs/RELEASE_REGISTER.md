# Software Release Register

> **Systematic Record of All Tagged Software Releases**  
> Formatted according to the Ptarmigan (*Lagopus*) Taxonomic Nomenclature Specification ([`docs/releases/LAGOPUS_NOMENCLATURE_SPEC.md`](releases/LAGOPUS_NOMENCLATURE_SPEC.md)).

---

## Active Release Register

| Version | Taxonomic Codename | Full Tag Identifier | Stage | Branch | Commit SHA | Release Date | Owner | Scope & Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `v1.0.0` | `Lagopus` | `Lagopus_v1.0.0` | GA | `main` | `c4d5640` | `2026-12-02` | `Ted Mwai` | Initial Edulis Chromium Studio harness & MarkDownStudio v1.0.0 (Edulis V3.2B-1 rebrand, strict zero-network, TOC, Print/PDF, Split ergonomics, IndexedDB recent queue, offline Mermaid, direct `file://` support). |
| `v1.0.1` | `Lagopus` | `Lagopus_v1.0.1` | GA | `main` | `d0648b3` | `2026-12-02` | `Ted Mwai` | Root card-driven `README.md`, 10 dual-polarity Obsidian/Ivory SVG header cards (`assets/cards/`), and deterministic `tools/readme_cards/` builder and invariant verifier. |
| `v1.1.0` | `Lagopus Helvetica` | `LagopusHelvetica_v1.1.0` | GA | `main` | `7c62580` | `2026-12-03` | `Ted Mwai` | MarkDownStudio v1.1.0: Pageless PDF export (`printPageless` dynamic `@page` sizing), split-view scroll-sync and Quirks Mode back-to-top fix, and `@media print` image/split-pane hardening. |
| `v1.1.1-rc.1` | `Lagopus Helvetica` | `LagopusHelvetica_v1.1.1-rc.1` | RC | `staging` | `6383cfc` | `2026-12-03` | `Ted Mwai` | Pageless PDF measurement and long-content print-layout hardening; candidate code commit passed local Tier 1/2 audits and awaits staging promotion. |
| `v1.2.0` | `Lagopus Hyperborea` | `LagopusHyperborea_v1.2.0` | GA | `main` | `ecbf553` | `2026-12-15` | `Ted Mwai` | MarkDownStudio v1.2.0: Variant C floating hover tool bar, 43 offline section templates (`sections.js`) with hover guidance popover, cursor-aware insertion, `Download .md`, inline filename rename, and inherited `v1.1.1-rc.1` pageless PDF hardening. |
| `v1.2.1` | `Lagopus Hyperborea` | `LagopusHyperborea_v1.2.1` | GA | `main` | `0dc97ef` | `2026-12-23` | `Ted Mwai` | MarkDownStudio v1.2.1: Chrome Web Store Unlisted pilot readiness (130-char MV3 description, `.md`/`.markdown` `file://` scope, `docs/privacy.html` GitHub Pages policy, `CHROMEWEBSTORE.md`, `tools/cws_package/package.py`, 4× `1280×800` screenshots + `440×280` promo tile, and Modern Web Guidance accessibility/theme hardening). |
