"""Build the single-file standalone MarkDownStudio page from shared sources."""
from base64 import b64encode
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
LIBRARIES = (
    "vendor/markdown-it.min.js",
    "vendor/markdown-it-task-lists.min.js",
    "vendor/markdown-it-footnote.min.js",
    "vendor/purify.min.js",
    "vendor/highlightjs/highlight.min.js",
    "vendor/katex/katex.min.js",
    "vendor/katex/auto-render.min.js",
    "vendor/mermaid/mermaid.min.js",
)


def read(path: str) -> str:
    return (ROOT / path).read_text(encoding="utf-8")


def inline_katex_fonts(css: str) -> str:
    font_types = {
        ".woff2": "font/woff2",
        ".woff": "font/woff",
        ".ttf": "font/ttf",
        ".otf": "font/otf",
    }
    fonts = ROOT / "vendor/katex/fonts"
    for font in fonts.iterdir():
        mime = font_types.get(font.suffix.lower())
        if mime:
            payload = b64encode(font.read_bytes()).decode("ascii")
            css = css.replace(
                f"url(fonts/{font.name})",
                f"url(data:{mime};base64,{payload})",
            )
    return css


def main() -> None:
    page = read("viewer.html")
    favicon_svg = read("icons/edulis-favicon-16.svg").strip()
    favicon_uri = "data:image/svg+xml;base64," + b64encode(favicon_svg.encode("utf-8")).decode("ascii")

    style = read("tokens.css") + "\n" + read("viewer.css")
    style += "\n" + inline_katex_fonts(read("vendor/katex/katex.min.css"))

    page = re.sub(r'\s*<link[^>]+rel="icon"[^>]*>', "", page)
    page = re.sub(r'\s*<link[^>]+rel="preload"[^>]*>', "", page)
    page = re.sub(r'\s*<link[^>]+rel="stylesheet"[^>]*>', "", page)
    page = page.replace(
        "<title>MarkDownStudio · by Edulis SSH</title>",
        (
            "<title>MarkDownStudio — Standalone · by Edulis SSH</title>"
            f'<link rel="icon" type="image/svg+xml" href="{favicon_uri}">'
            f"<style>{style}</style>"
        ),
    )
    page = re.sub(r'\s*<script src="[^"]+"></script>', "", page)
    embedded = "\n".join(
        f"<script>\n{read(library)}\n</script>" for library in LIBRARIES
    )
    embedded += f"\n<script>\n{read('renderer.js')}\n</script>"
    embedded += f"\n<script>\n{read('sections.js')}\n</script>"
    embedded += f"\n<script>\n{read('viewer.js')}\n</script>"
    page = page.replace("</body>", embedded + "\n</body>")
    (ROOT / "viewer-standalone.html").write_text(page, encoding="utf-8")


if __name__ == "__main__":
    main()
