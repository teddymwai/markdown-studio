#!/usr/bin/env python3
"""Deterministic README SVG card generator and verifier for teddymwai/markdown-studio.

Zero external dependencies (Python 3.9+ standard library only).
"""

from __future__ import annotations

import argparse
import html
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Dict, List, Tuple

ROOT = Path(__file__).resolve().parents[2]
README_PATH = ROOT / "README.md"
SIGNET_PATH = ROOT / "MarkDownStudio" / "icons" / "edulis-mark.svg"
CARDS_DIR = ROOT / "assets" / "cards"

EMOJI_RE = re.compile(
    "[\U0001F300-\U0001FAFF\u2600-\u27BF\U0001F000-\U0001F2FF\u200D\uFE0F]"
)
AFFILIATE_BAD_RE = re.compile(r"affiliate\s+of\s+Edulis", re.IGNORECASE)

PALETTE: Dict[str, Dict[str, str]] = {
    "dark": {
        "bg": "#0c0c0e",
        "card": "#151518",
        "border": "#26262c",
        "accent": "#d4a853",
        "accent_dim": "#221d13",
        "fg": "#efe9de",
        "fg2": "#aaa398",
        "fg3": "#8a847a",
    },
    "light": {
        "bg": "#f8f6f1",
        "card": "#fdfbf7",
        "border": "#e5dfd3",
        "accent": "#8c6218",
        "accent_dim": "#f3ece0",
        "fg": "#1f1b16",
        "fg2": "#5e554a",
        "fg3": "#7b7266",
    },
}

FONT_SERIF = "'Newsreader', Georgia, 'Times New Roman', serif"
FONT_SANS = "'Instrument Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
FONT_MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"

HERO_META = {
    "eyebrow": "EDULIS SECURE SYSTEMS HUB",
    "title": "MarkDownStudio",
    "role": "MarkDownStudio — Local-first Markdown workbench by Edulis Secure Systems Hub Limited",
    "positioning": "Local-first Markdown workbench  ·  KaTeX & Mermaid  ·  Zero-network MV3",
    "meta": "v1.0.0 (Lagopus)  |  0 KB Sent (connect-src 'none')  |  Chromium & Standalone Web",
}

LANES: List[Dict[str, str]] = [
    {
        "key": "security",
        "index": "01",
        "eyebrow": "SECURITY",
        "title": "Privacy & Guarantees",
        "blurb": "Strict zero-network runtime enforced by CSP and DOMPurify.",
        "badge": "0 KB SENT",
    },
    {
        "key": "capabilities",
        "index": "02",
        "eyebrow": "WORKFLOW",
        "title": "Capabilities",
        "blurb": "Six integrated reading, editing, and export workflows.",
        "badge": "6 MODULES",
    },
    {
        "key": "install",
        "index": "03",
        "eyebrow": "RUNTIME",
        "title": "Install & Build",
        "blurb": "Load unpacked in Chromium, standalone HTML, or live web.",
        "badge": "MV3 + WEB",
    },
    {
        "key": "stack",
        "index": "04",
        "eyebrow": "INTERNALS",
        "title": "Vendored Stack",
        "blurb": "Offline-bundled parser, math, diagram, and sanitizer stack.",
        "badge": "7 VENDORS",
    },
]


def extract_signet_path() -> str:
    raw = SIGNET_PATH.read_text(encoding="utf-8")
    m = re.search(r'\bd="([^"]+)"', raw)
    if not m:
        raise ValueError(f"Could not extract <path d='...'> from {SIGNET_PATH}")
    return m.group(1)


def render_hero_svg(theme: str, signet_d: str) -> str:
    p = PALETTE[theme]
    eyebrow = html.escape(HERO_META["eyebrow"])
    title = html.escape(HERO_META["title"])
    role = html.escape(HERO_META["role"])
    pos = html.escape(HERO_META["positioning"])
    meta = html.escape(HERO_META["meta"])

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 216" width="880" height="216" role="img" aria-label="{role}">
  <rect width="880" height="216" rx="12" fill="{p['bg']}" />
  <rect x="0.5" y="0.5" width="879" height="215" rx="11.5" fill="none" stroke="{p['border']}" />
  <rect x="24" y="24" width="832" height="168" rx="10" fill="{p['card']}" stroke="{p['border']}" />

  <g transform="translate(48, 52) scale(0.875)">
    <path fill="{p['accent']}" fill-rule="evenodd" clip-rule="evenodd" d="{signet_d}" />
  </g>

  <text x="192" y="72" font-family="{FONT_MONO}" font-size="11" letter-spacing="1.8" fill="{p['accent']}">{eyebrow}</text>
  <text x="192" y="114" font-family="{FONT_SERIF}" font-size="36" font-weight="400" letter-spacing="-0.6" fill="{p['fg']}">{title}</text>
  <text x="192" y="142" font-family="{FONT_SANS}" font-size="14" font-weight="500" fill="{p['fg2']}">{pos}</text>
  <text x="192" y="168" font-family="{FONT_MONO}" font-size="11.5" fill="{p['fg3']}">{meta}</text>
</svg>
"""


def render_lane_svg(lane: Dict[str, str], theme: str) -> str:
    p = PALETTE[theme]
    eyebrow = html.escape(f"{lane['index']}  /  {lane['eyebrow']}")
    title = html.escape(lane["title"])
    blurb = html.escape(lane["blurb"])
    badge = html.escape(lane["badge"])

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 80" width="880" height="80" role="img" aria-label="{title} — {blurb}">
  <rect width="880" height="80" rx="10" fill="{p['card']}" />
  <rect x="0.5" y="0.5" width="879" height="79" rx="9.5" fill="none" stroke="{p['border']}" />
  <rect x="16" y="18" width="4" height="44" rx="2" fill="{p['accent']}" />

  <text x="36" y="32" font-family="{FONT_MONO}" font-size="10.5" letter-spacing="1.6" fill="{p['accent']}">{eyebrow}</text>
  <text x="36" y="58" font-family="{FONT_SERIF}" font-size="22" font-weight="400" letter-spacing="-0.3" fill="{p['fg']}">{title}</text>

  <text x="288" y="45" font-family="{FONT_SANS}" font-size="13" fill="{p['fg2']}">{blurb}</text>

  <rect x="764" y="26" width="96" height="28" rx="14" fill="{p['accent_dim']}" stroke="{p['border']}" />
  <text x="812" y="44" text-anchor="middle" font-family="{FONT_MONO}" font-size="11" font-weight="500" fill="{p['accent']}">{badge}</text>
</svg>
"""


def compute_svgs() -> Dict[Path, str]:
    signet_d = extract_signet_path()
    svgs: Dict[Path, str] = {}
    for theme in ("dark", "light"):
        svgs[CARDS_DIR / f"hero-{theme}.svg"] = render_hero_svg(theme, signet_d)
        for lane in LANES:
            svgs[CARDS_DIR / f"lane-{lane['key']}-{theme}.svg"] = render_lane_svg(lane, theme)
    return svgs


def run_selftest() -> int:
    errors: List[str] = []
    if not README_PATH.exists():
        errors.append("Missing root README.md")
    if not SIGNET_PATH.exists():
        errors.append(f"Missing Edulis signet SVG at {SIGNET_PATH}")

    svgs = compute_svgs()
    readme_text = README_PATH.read_text(encoding="utf-8") if README_PATH.exists() else ""

    for label, content in [("README.md", readme_text)] + [
        (str(p.relative_to(ROOT)), svg) for p, svg in svgs.items()
    ]:
        if EMOJI_RE.search(content):
            errors.append(f"Emoji detected in {label}")
        if AFFILIATE_BAD_RE.search(content):
            errors.append(f"Prohibited 'affiliate of Edulis' phrasing in {label}")

    if "Edulis Secure Systems Hub Limited" not in readme_text:
        errors.append("Missing canonical attribution 'Edulis Secure Systems Hub Limited' in README.md")

    for path, svg in svgs.items():
        rel = f"assets/cards/{path.name}"
        if rel not in readme_text:
            errors.append(f"Card asset {rel} is not referenced in README.md")
        try:
            ET.fromstring(svg)
        except ET.ParseError as exc:
            errors.append(f"Malformed SVG XML in {path.name}: {exc}")

    if errors:
        for err in errors:
            print(f"[FAIL] {err}", file=sys.stderr)
        return 1
    print(f"[PASS] selftest passed ({len(svgs)} SVGs, 0 policy violations)")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Build or verify README SVG cards for markdown-studio.")
    parser.add_argument("--check", action="store_true", help="Verify committed SVGs match generated output.")
    parser.add_argument("--selftest", action="store_true", help="Validate zero-emoji, attribution, XML, and README links.")
    args = parser.parse_args()

    if args.selftest:
        return run_selftest()

    svgs = compute_svgs()
    if args.check:
        drifted = [
            str(p.relative_to(ROOT))
            for p, content in svgs.items()
            if not p.exists() or p.read_text(encoding="utf-8") != content
        ]
        if drifted:
            print(f"[FAIL] SVG cards out of sync: {', '.join(drifted)}", file=sys.stderr)
            return 1
        print(f"[PASS] All {len(svgs)} SVG cards are in sync")
        return 0

    CARDS_DIR.mkdir(parents=True, exist_ok=True)
    for path, content in svgs.items():
        path.write_text(content, encoding="utf-8")
    print(f"[OK] Generated {len(svgs)} SVG cards in {CARDS_DIR.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
