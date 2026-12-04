/* Shared Markdown, KaTeX, Mermaid, and DOMPurify renderer for MarkDownStudio. */
(() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  let mermaidInitializedTheme = null;
  let mermaidCounter = 0;

  function createSvgIcon(pathData, viewBox = '0 0 16 16') {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', viewBox);
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', pathData);
    svg.append(path);
    return svg;
  }

  function isDarkTheme() {
    return !window.matchMedia || !window.matchMedia('(prefers-color-scheme: light)').matches;
  }

  function ensureMermaid() {
    if (!window.mermaid) return false;
    const dark = isDarkTheme();
    const theme = dark ? 'dark' : 'neutral';
    if (mermaidInitializedTheme !== theme) {
      window.mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        htmlLabels: false,
        flowchart: { htmlLabels: false, useMaxWidth: true },
        theme: 'base',
        themeVariables: dark ? {
          background: '#151518',
          primaryColor: '#1f1f23',
          primaryTextColor: '#efe9de',
          primaryBorderColor: '#d4a853',
          lineColor: '#d4a853',
          secondaryColor: '#151518',
          tertiaryColor: '#0c0c0e',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
        } : {
          background: '#fdfbf7',
          primaryColor: '#f3efe6',
          primaryTextColor: '#1f1b16',
          primaryBorderColor: '#8c6218',
          lineColor: '#8c6218',
          secondaryColor: '#fdfbf7',
          tertiaryColor: '#f8f6f1',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
        }
      });
      mermaidInitializedTheme = theme;
    }
    return true;
  }

  function createMarkdownParser() {
    const md = window.markdownit({
      html: true,
      linkify: true,
      typographer: true,
      highlight(code, language) {
        if (language && language.trim().toLowerCase() === 'mermaid') {
          return `<pre class="mermaid-source"><code class="language-mermaid">${md.utils.escapeHtml(code)}</code></pre>`;
        }
        try {
          const result = language && window.hljs.getLanguage(language)
            ? window.hljs.highlight(code, { language, ignoreIllegals: true })
            : window.hljs.highlightAuto(code);
          return `<pre class="hljs"><code>${result.value}</code></pre>`;
        } catch {
          return `<pre class="hljs"><code>${md.utils.escapeHtml(code)}</code></pre>`;
        }
      }
    });
    if (window.markdownitTaskLists) {
      md.use(window.markdownitTaskLists, { enabled: false, label: true });
    }
    if (window.markdownitFootnote) {
      md.use(window.markdownitFootnote);
    }
    return md;
  }

  const SANITIZE_OPTIONS = {
    USE_PROFILES: { html: true },
    ADD_ATTR: ['class', 'id', 'name', 'aria-label', 'data-footnote-backref'],
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form'],
    FORBID_ATTR: ['style', 'onerror', 'onclick']
  };

  function renderMarkdown(text) {
    if (typeof text !== 'string' || !text.trim()) {
      throw new Error('There is no Markdown content to render.');
    }
    const md = createMarkdownParser();
    const raw = md.render(text);
    const clean = window.DOMPurify.sanitize(raw, SANITIZE_OPTIONS);
    const holder = document.createElement('div');
    const fragment = window.DOMPurify.sanitize(clean, { ...SANITIZE_OPTIONS, RETURN_DOM_FRAGMENT: true });
    holder.replaceChildren(fragment);
    if (window.renderMathInElement) {
      window.renderMathInElement(holder, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false,
        strict: 'ignore'
      });
    }
    return holder.innerHTML;
  }

  function slugify(text, seen) {
    const base = text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-') || 'section';
    let slug = base;
    let index = 2;
    while (seen.has(slug)) {
      slug = `${base}-${index}`;
      index += 1;
    }
    seen.add(slug);
    return slug;
  }

  function extractAndLinkHeadings(container) {
    const seen = new Set();
    const headings = [];
    container.querySelectorAll('h1, h2, h3, h4').forEach((heading) => {
      const label = (heading.textContent || '').trim();
      if (!label) return;
      const id = heading.id && !seen.has(heading.id) ? heading.id : slugify(label, seen);
      seen.add(id);
      heading.id = id;
      const anchor = document.createElement('a');
      anchor.className = 'heading-anchor';
      anchor.href = `#${id}`;
      anchor.textContent = '#';
      anchor.setAttribute('aria-label', `Link to ${label}`);
      heading.append(anchor);
      headings.push({ id, level: Number(heading.tagName.slice(1)), text: label });
    });
    return headings;
  }

  function attachCopyButtons(container) {
    const copyPath = 'M4 4V2.5A1.5 1.5 0 0 1 5.5 1h7A1.5 1.5 0 0 1 14 2.5v8a1.5 1.5 0 0 1-1.5 1.5H11v1.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 1 13.5v-8A1.5 1.5 0 0 1 2.5 4H4Zm1.5-1.5V4h4A1.5 1.5 0 0 1 11 5.5v5h1.5v-8h-7ZM9 5.5h-7v8h7v-8Z';
    container.querySelectorAll('pre').forEach((pre) => {
      if (pre.classList.contains('mermaid-source')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'copy-code';
      button.title = 'Copy code';
      button.setAttribute('aria-label', 'Copy code');
      button.append(createSvgIcon(copyPath));
      button.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(pre.querySelector('code')?.innerText || pre.innerText);
          button.title = 'Copied';
          setTimeout(() => { button.title = 'Copy code'; }, 1200);
        } catch {
          button.title = 'Clipboard unavailable';
        }
      });
      pre.append(button);
    });
  }

  async function renderMermaidBlocks(container) {
    const blocks = [...container.querySelectorAll('pre > code.language-mermaid')];
    if (!blocks.length || !ensureMermaid()) return;
    for (const codeEl of blocks) {
      const pre = codeEl.parentElement;
      const source = (codeEl.textContent || '').trim();
      if (!source || !pre) continue;
      mermaidCounter += 1;
      const diagramId = `mds-mermaid-${mermaidCounter}`;
      try {
        const result = await window.mermaid.render(diagramId, source);
        const svgFragment = window.DOMPurify.sanitize(result.svg, {
          USE_PROFILES: { svg: true, svgFilters: true },
          RETURN_DOM_FRAGMENT: true
        });
        const wrapper = document.createElement('div');
        wrapper.className = 'mermaid-diagram';
        wrapper.append(svgFragment);
        pre.replaceWith(wrapper);
      } catch {
        pre.classList.remove('mermaid-source');
      }
    }
  }

  async function renderMarkdownInto(container, text) {
    if (typeof text !== 'string' || !text.trim()) {
      throw new Error('There is no Markdown content to render.');
    }
    const md = createMarkdownParser();
    const raw = md.render(text);
    const fragment = window.DOMPurify.sanitize(raw, {
      ...SANITIZE_OPTIONS,
      RETURN_DOM_FRAGMENT: true
    });
    container.replaceChildren(fragment);

    if (window.renderMathInElement) {
      window.renderMathInElement(container, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false,
        strict: 'ignore'
      });
    }

    await renderMermaidBlocks(container);
    const headings = extractAndLinkHeadings(container);
    attachCopyButtons(container);
    return { headings };
  }

  function computeDocumentStats(text) {
    const trimmed = (text || '').trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = (text || '').length;
    const readingMinutes = words ? Math.max(1, Math.ceil(words / 220)) : 0;
    return { words, chars, readingMinutes };
  }

  function formatDocumentStats(stats) {
    return `${stats.words.toLocaleString()} words · ${stats.chars.toLocaleString()} chars · ${stats.readingMinutes} min read`;
  }

  function renderTocList(tocListEl, headings, onSelect) {
    tocListEl.replaceChildren();
    if (!headings.length) {
      const empty = document.createElement('p');
      empty.className = 'toc-empty';
      empty.textContent = 'No headings found in this document.';
      tocListEl.append(empty);
      return;
    }
    headings.forEach((item) => {
      const link = document.createElement('a');
      link.className = 'toc-link';
      link.href = `#${item.id}`;
      link.dataset.level = String(item.level);
      link.dataset.targetId = item.id;
      link.textContent = item.text;
      link.addEventListener('click', (event) => {
        if (onSelect) onSelect(event, item);
      });
      tocListEl.append(link);
    });
  }

  function printPageless(previewPane) {
    const existing = document.getElementById('mds-pageless-print');
    if (existing) existing.remove();

    const widthMm = 220;
    const marginMm = 12;
    const contentWidthPx = Math.round(((widthMm - marginMm * 2) / 25.4) * 96);

    const measureStyle = document.createElement('style');
    measureStyle.id = 'mds-pageless-measure';
    measureStyle.textContent = [
      '.mds-pageless-measuring { padding: 0 !important; height: auto !important; min-height: 0 !important; overflow: visible !important; }',
      '.mds-pageless-measuring .prose, .mds-pageless-measuring .doc-meta-bar { max-width: none !important; }',
      '.mds-pageless-measuring .prose pre, .mds-pageless-measuring .prose pre code { white-space: pre-wrap !important; overflow-wrap: anywhere !important; word-break: break-word !important; }',
      '.mds-pageless-measuring .prose table { width: 100% !important; max-width: 100% !important; table-layout: fixed !important; overflow-wrap: anywhere !important; }',
      '.mds-pageless-measuring .prose img, .mds-pageless-measuring .prose svg, .mds-pageless-measuring .mermaid-diagram svg { max-width: 100% !important; height: auto !important; }'
    ].join('\n');
    document.head.appendChild(measureStyle);

    let heightPx = 0;
    if (previewPane) {
      const prevWidth = previewPane.style.width;
      const prevMaxWidth = previewPane.style.maxWidth;
      previewPane.classList.add('mds-pageless-measuring');
      previewPane.style.width = `${contentWidthPx}px`;
      previewPane.style.maxWidth = `${contentWidthPx}px`;
      heightPx = previewPane.scrollHeight;
      previewPane.classList.remove('mds-pageless-measuring');
      previewPane.style.width = prevWidth;
      previewPane.style.maxWidth = prevMaxWidth;
    } else {
      heightPx = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
    }
    measureStyle.remove();

    const rawHeightMm = Math.ceil((heightPx * 25.4) / 96) + marginMm * 2 + 8;
    const heightMm = Math.min(5000, Math.max(297, rawHeightMm));

    const style = document.createElement('style');
    style.id = 'mds-pageless-print';
    style.textContent = [
      '@media print {',
      `  @page { size: ${widthMm}mm ${heightMm}mm; margin: ${marginMm}mm; }`,
      '  html, body { height: auto !important; min-height: 0 !important; overflow: visible !important; }',
      '  .workspace, .workspace.split-view .preview-pane, .preview-pane { height: auto !important; min-height: 0 !important; overflow: visible !important; }',
      '  .prose pre, .prose pre code { white-space: pre-wrap !important; overflow-wrap: anywhere !important; word-break: break-word !important; }',
      '  .prose table { width: 100% !important; max-width: 100% !important; table-layout: fixed !important; overflow-wrap: anywhere !important; }',
      '  .prose img, .prose svg, .mermaid-diagram svg { max-width: 100% !important; height: auto !important; }',
      '  .prose img, .prose pre, .prose blockquote, .prose table, .mermaid-diagram { break-inside: auto !important; page-break-inside: auto !important; }',
      '  .prose h1, .prose h2, .prose h3, .prose h4 { break-after: auto !important; page-break-after: auto !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);

    const cleanup = () => {
      const el = document.getElementById('mds-pageless-print');
      if (el) el.remove();
    };
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
  }

  window.MarkDownStudioRenderer = {
    renderMarkdown,
    renderMarkdownInto,
    computeDocumentStats,
    formatDocumentStats,
    renderTocList,
    createSvgIcon,
    printPageless
  };
  window.renderMarkdown = renderMarkdown;
})();
