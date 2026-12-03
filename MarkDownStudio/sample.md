# Welcome to MarkDownStudio

Local-first Markdown workbench by **Edulis Secure Systems Hub Limited**. **Nothing leaves your device.**

<span class="cr-icon-badge">Zero-Network · 0 KB Sent</span>

## Capabilities

| Feature | Status | Notes |
| --- | --- | --- |
| Tables & footnotes | Ready | CommonMark + extensions |
| KaTeX math | Ready | Inline `$x$` and display `$$x$$` |
| Mermaid diagrams | Ready | Strictly sanitized offline SVG |
| Direct `file://` URLs | Ready | Enable "Allow access to file URLs" in Chrome |

## Task checklist

- [x] Drop or select `.md`, `.markdown`, or `.txt` files
- [x] Navigate long documents with the Contents outline
- [x] Export clean pages via Print / Save as PDF
- [ ] Keep every byte inside your browser

## Architecture flow

```mermaid
flowchart LR
  Input["Local File / Paste"] --> Parser["markdown-it + Highlight.js"]
  Parser --> Sanitizer["DOMPurify Strict Sanitizer"]
  Sanitizer --> Math["KaTeX + Mermaid"]
  Math --> View["Obsidian / Ivory Reader"]
```

## Code & math

```js
function greet(studio = "MarkDownStudio") {
  return `Rendering locally in ${studio}`;
}
```

Inline math $E = mc^2$ and display equations:

$$\int_0^\infty e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}$$

Here is a footnote reference.[^edulis]

[^edulis]: Edulis Secure Systems Hub Limited — high-assurance systems verification and security engineering.
