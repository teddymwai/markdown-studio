#!/usr/bin/env python3
"""Deterministic Chrome Web Store ZIP packager and pre-publish invariant gate for MarkDownStudio."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import struct
import subprocess
import sys
import time
import zipfile
from datetime import datetime, timezone
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_SOURCE_DIR = REPO_ROOT / "MarkDownStudio"
DEFAULT_CWS_DOC = REPO_ROOT / "CHROMEWEBSTORE.md"

EXCLUDED_TOP_LEVEL = frozenset({
    "README.md",
    "BETA-ROADMAP.md",
    "SHOWCASE.md",
    "CHROMEWEBSTORE.md",
    "CHANGELOG.md",
    "sample.md",
    "build-standalone.py",
    "viewer-standalone.html",
    "__pycache__",
})

EXCLUDED_NAMES = frozenset({
    ".DS_Store",
    "Thumbs.db",
    ".env",
})

EXCLUDED_SUFFIXES = (".pyc", ".pyo", ".map", ".sh")
FIXED_ZIP_DATE = (2026, 12, 23, 0, 0, 0)
MAX_DESCRIPTION_CHARS = 132
MAX_NAME_CHARS = 75
MAX_ZIP_BYTES = 20 * 1024 * 1024  # 20 MB sanity budget (CWS hard ceiling is 2 GB)


def git_short_sha() -> str:
    """Resolve current HEAD commit SHA without mutating repository state."""
    try:
        out = subprocess.check_output(
            ["git", "rev-parse", "--short", "HEAD"],
            cwd=str(REPO_ROOT),
            stderr=subprocess.DEVNULL,
            text=True,
        ).strip()
        return out or "unknown"
    except Exception:
        return "unknown"


def read_png_dimensions(path: Path) -> tuple[int, int]:
    """Read PNG width and height directly from the IHDR header using stdlib only."""
    header = path.read_bytes()[:24]
    if len(header) < 24 or header[:8] != b"\x89PNG\r\n\x1a\n" or header[12:16] != b"IHDR":
        raise ValueError(f"{path.name} is not a valid PNG file")
    width, height = struct.unpack(">II", header[16:24])
    return width, height


def is_excluded(rel_path: Path) -> bool:
    """Return True when a relative path inside the extension directory must be omitted from CWS ZIP."""
    parts = rel_path.parts
    if not parts:
        return True
    if parts[0] in EXCLUDED_TOP_LEVEL:
        return True
    if any(part.startswith(".") or part == "__pycache__" for part in parts):
        return True
    if rel_path.name in EXCLUDED_NAMES:
        return True
    if rel_path.suffix.lower() in EXCLUDED_SUFFIXES:
        return True
    return False


def collect_files(source_dir: Path) -> tuple[list[Path], list[Path]]:
    """Partition source_dir files into deterministically sorted included and excluded relative paths."""
    included: list[Path] = []
    excluded: list[Path] = []
    for item in sorted(source_dir.rglob("*")):
        if item.is_dir():
            continue
        rel = item.relative_to(source_dir)
        if is_excluded(rel):
            excluded.append(rel)
        else:
            included.append(rel)
    return included, excluded


def run_preflight_checks(
    source_dir: Path,
    cws_doc_path: Path,
    included_files: list[Path],
) -> tuple[dict, list[dict[str, str]]]:
    """Validate Manifest V3 and Chrome Web Store invariants prior to archive synthesis."""
    checks: list[dict[str, str]] = []
    manifest_path = source_dir / "manifest.json"
    if not manifest_path.is_file():
        checks.append({"name": "manifest_exists", "status": "FAIL", "detail": f"Missing {manifest_path}"})
        return {}, checks

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    # 1. Manifest V3
    mv = manifest.get("manifest_version")
    checks.append({
        "name": "manifest_version_3",
        "status": "PASS" if mv == 3 else "FAIL",
        "detail": f"manifest_version={mv}",
    })

    # 2. Name & Description bounds
    name = str(manifest.get("name", ""))
    desc = str(manifest.get("description", ""))
    checks.append({
        "name": "name_length_limit",
        "status": "PASS" if 0 < len(name) <= MAX_NAME_CHARS else "FAIL",
        "detail": f"name='{name}' ({len(name)}/{MAX_NAME_CHARS} chars)",
    })
    checks.append({
        "name": "description_length_limit",
        "status": "PASS" if 0 < len(desc) <= MAX_DESCRIPTION_CHARS else "FAIL",
        "detail": f"{len(desc)}/{MAX_DESCRIPTION_CHARS} chars",
    })

    # 3. SemVer version format
    version = str(manifest.get("version", ""))
    semver_ok = bool(re.fullmatch(r"\d+\.\d+\.\d+(?:\.\d+)?", version))
    checks.append({
        "name": "manifest_version_format",
        "status": "PASS" if semver_ok else "FAIL",
        "detail": f"version={version}",
    })

    # 4. Strict zero permissions & host_permissions
    perms = manifest.get("permissions", [])
    host_perms = manifest.get("host_permissions", [])
    checks.append({
        "name": "zero_broad_permissions",
        "status": "PASS" if not perms and not host_perms else "FAIL",
        "detail": f"permissions={perms}, host_permissions={host_perms}",
    })

    # 5. Direct file:// content script scope (.md / .markdown only, no .txt)
    content_scripts = manifest.get("content_scripts", [])
    all_matches = [m for cs in content_scripts for m in cs.get("matches", [])]
    has_txt = any(m.endswith(".txt") for m in all_matches)
    has_web = any(m.startswith(("http://", "https://", "<all_urls>", "*://")) for m in all_matches)
    checks.append({
        "name": "file_content_script_scope",
        "status": "PASS" if (not has_txt and not has_web) else "FAIL",
        "detail": f"matches={all_matches}",
    })

    # 6. Strict zero-network CSP
    csp = manifest.get("content_security_policy", {}).get("extension_pages", "")
    csp_ok = "connect-src 'none'" in csp and "script-src 'self'" in csp
    checks.append({
        "name": "strict_zero_network_csp",
        "status": "PASS" if csp_ok else "FAIL",
        "detail": csp,
    })

    # 7. Icon existence and exact pixel dimensions
    icon_errors: list[str] = []
    icon_maps = [manifest.get("icons", {}), manifest.get("action", {}).get("default_icon", {})]
    checked_icons: set[tuple[str, str]] = set()
    for icon_map in icon_maps:
        if not isinstance(icon_map, dict):
            continue
        for size_str, rel_str in icon_map.items():
            pair = (size_str, rel_str)
            if pair in checked_icons:
                continue
            checked_icons.add(pair)
            icon_path = (source_dir / rel_str).resolve()
            if not icon_path.is_relative_to(source_dir.resolve()) or not icon_path.is_file():
                icon_errors.append(f"Missing icon {size_str}: {rel_str}")
                continue
            expected = int(size_str)
            try:
                w, h = read_png_dimensions(icon_path)
                if (w, h) != (expected, expected):
                    icon_errors.append(f"{rel_str} is {w}x{h}, expected {expected}x{expected}")
            except Exception as exc:
                icon_errors.append(f"{rel_str}: {exc}")
    checks.append({
        "name": "icon_files_and_dimensions",
        "status": "PASS" if not icon_errors else "FAIL",
        "detail": "All icons verified" if not icon_errors else "; ".join(icon_errors),
    })

    # 8. Referenced script & CSS assets exist in included bundle
    included_set = {p.as_posix() for p in included_files}
    missing_refs: list[str] = []
    sw = manifest.get("background", {}).get("service_worker")
    if sw and sw not in included_set:
        missing_refs.append(f"service_worker:{sw}")
    for cs in content_scripts:
        for asset in list(cs.get("js", [])) + list(cs.get("css", [])):
            if asset not in included_set:
                missing_refs.append(f"content_script:{asset}")
    checks.append({
        "name": "manifest_asset_integrity",
        "status": "PASS" if not missing_refs else "FAIL",
        "detail": "All manifest script/CSS references present" if not missing_refs else ", ".join(missing_refs),
    })

    # 9. CHROMEWEBSTORE.md parity check
    if cws_doc_path.is_file():
        cws_text = cws_doc_path.read_text(encoding="utf-8")
        name_match = name in cws_text
        desc_match = desc in cws_text
        checks.append({
            "name": "chromewebstore_doc_parity",
            "status": "PASS" if (name_match and desc_match) else "FAIL",
            "detail": f"name_in_doc={name_match}, description_in_doc={desc_match}",
        })
    else:
        checks.append({
            "name": "chromewebstore_doc_parity",
            "status": "FAIL",
            "detail": f"Missing {cws_doc_path}",
        })

    return manifest, checks


def build_zip(source_dir: Path, included_files: list[Path], zip_path: Path) -> str:
    """Create a deterministic ZIP archive and return its SHA-256 hex digest."""
    with zipfile.ZipFile(zip_path, mode="w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for rel in included_files:
            full = (source_dir / rel).resolve()
            if not full.is_relative_to(source_dir.resolve()):
                raise ValueError(f"Refusing path outside extension root: {rel}")
            info = zipfile.ZipInfo(filename=rel.as_posix(), date_time=FIXED_ZIP_DATE)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            zf.writestr(info, full.read_bytes())

    digest = hashlib.sha256()
    with zip_path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()


def write_report(
    report_path: Path,
    *,
    run_id: str,
    deployment: str,
    git_sha: str,
    manifest: dict,
    checks: list[dict[str, str]],
    included: list[Path],
    excluded: list[Path],
    zip_path: Path | None,
    zip_sha256: str | None,
) -> None:
    """Emit a human-readable run-report.md summarizing packaging invariants and outputs."""
    overall = "PASS" if all(c["status"] == "PASS" for c in checks) else "FAIL"
    lines = [
        f"# MarkDownStudio Chrome Web Store Package Report (`{run_id}`)",
        "",
        f"- **Overall Status**: `{overall}`",
        f"- **Deployment**: `{deployment}`",
        f"- **Extension Version**: `{manifest.get('version', 'unknown')}`",
        f"- **Git SHA**: `{git_sha}`",
    ]
    if zip_path and zip_path.is_file():
        size_kb = zip_path.stat().st_size / 1024
        lines.append(f"- **Archive**: `{zip_path.name}` ({size_kb:.1f} KB)")
        lines.append(f"- **SHA-256**: `{zip_sha256}`")
    lines.extend([
        "",
        "## Pre-Publish Invariant Checks",
        "",
        "| Check | Status | Detail |",
        "| :--- | :---: | :--- |",
    ])
    for check in checks:
        lines.append(f"| `{check['name']}` | `{check['status']}` | {check['detail']} |")

    lines.extend([
        "",
        f"## Included Files ({len(included)})",
        "",
    ])
    for rel in included:
        lines.append(f"- `{rel.as_posix()}`")

    lines.extend([
        "",
        f"## Excluded Development & Documentation Files ({len(excluded)})",
        "",
    ])
    for rel in excluded:
        lines.append(f"- `{rel.as_posix()}`")

    report_path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Validate and package MarkDownStudio into a clean Chrome Web Store ZIP archive."
    )
    parser.add_argument(
        "-d",
        "--deployment",
        default="local",
        choices=("local", "staging", "prod", "lab"),
        help="Target deployment partition for output artifacts (default: local).",
    )
    parser.add_argument(
        "--source",
        type=Path,
        default=DEFAULT_SOURCE_DIR,
        help="Path to the unpacked Chrome extension directory (default: MarkDownStudio/).",
    )
    parser.add_argument(
        "--cws-doc",
        type=Path,
        default=DEFAULT_CWS_DOC,
        help="Path to CHROMEWEBSTORE.md for listing parity checks.",
    )
    parser.add_argument(
        "--selftest",
        action="store_true",
        help="Run preflight invariant checks without writing ZIP artifacts.",
    )
    args = parser.parse_args(argv)

    started = time.monotonic()
    source_dir = args.source.resolve()
    cws_doc = args.cws_doc.resolve()

    included, excluded = collect_files(source_dir)
    manifest, checks = run_preflight_checks(source_dir, cws_doc, included)

    failed = [c for c in checks if c["status"] != "PASS"]
    if args.selftest:
        for check in checks:
            print(f"[{check['status']}] {check['name']}: {check['detail']}")
        if failed:
            print(f"[!] Selftest failed ({len(failed)} check(s)).", file=sys.stderr)
            return 1
        print(f"[OK] Selftest passed ({len(checks)} checks, {len(included)} bundled files, {len(excluded)} excluded).")
        return 0

    now = datetime.now(timezone.utc)
    stamp = now.strftime("%Y-%m-%d_%H%M%S")
    run_id = f"{stamp}_cws_package"
    out_dir = REPO_ROOT / "output" / args.deployment / "cws_package" / stamp
    out_dir.mkdir(parents=True, exist_ok=True)

    zip_path: Path | None = None
    zip_sha256: str | None = None
    if not failed:
        version = manifest.get("version", "0.0.0")
        zip_path = out_dir / f"MarkDownStudio-v{version}.zip"
        zip_sha256 = build_zip(source_dir, included, zip_path)
        zip_size = zip_path.stat().st_size
        checks.append({
            "name": "zip_size_budget",
            "status": "PASS" if 0 < zip_size <= MAX_ZIP_BYTES else "FAIL",
            "detail": f"{zip_size / (1024 * 1024):.2f} MB (budget {MAX_ZIP_BYTES / (1024 * 1024):.0f} MB)",
        })

    failed = [c for c in checks if c["status"] != "PASS"]
    status = "PASS" if not failed else "FAIL"
    duration = round(time.monotonic() - started, 3)
    sha = git_short_sha()

    report_path = out_dir / "run-report.md"
    write_report(
        report_path,
        run_id=run_id,
        deployment=args.deployment,
        git_sha=sha,
        manifest=manifest,
        checks=checks,
        included=included,
        excluded=excluded,
        zip_path=zip_path,
        zip_sha256=zip_sha256,
    )

    verdict = {
        "version": "1.0.0",
        "suite": "cws_package",
        "deployment": args.deployment,
        "run_id": run_id,
        "status": status,
        "duration_seconds": duration,
        "git_sha": sha,
        "target_version": manifest.get("version", "unknown"),
        "summary": (
            f"Packaged MarkDownStudio v{manifest.get('version', 'unknown')} "
            f"({len(included)} files, {zip_path.stat().st_size / 1024:.1f} KB)"
            if status == "PASS" and zip_path
            else f"CWS packaging blocked: {len(failed)} invariant check(s) failed"
        ),
        "checks": checks,
        "artifacts": {
            "zip": zip_path.name if zip_path else None,
            "zip_sha256": zip_sha256,
            "report": report_path.name,
        },
        "telemetry": {
            "redaction_applied": True,
            "screenshots_count": 0,
            "wire_requests_count": 0,
        },
    }
    verdict_path = out_dir / "verdict.json"
    verdict_path.write_text(json.dumps(verdict, indent=2) + "\n", encoding="utf-8")

    print(f"[{status}] {verdict['summary']}")
    if zip_path:
        print(f"  ZIP:     {zip_path}")
        print(f"  SHA-256: {zip_sha256}")
    print(f"  Report:  {report_path}")
    print(f"  Verdict: {verdict_path}")
    return 0 if status == "PASS" else 1


if __name__ == "__main__":
    raise SystemExit(main())
