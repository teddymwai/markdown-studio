/* Direct file:// Markdown viewer content script for MarkDownStudio. */
(() => {
  if (window.location.protocol !== 'file:') return;
  if (document.documentElement.dataset.mdsInitialized === 'true') return;
  document.documentElement.dataset.mdsInitialized = 'true';

  const {
    renderMarkdownInto,
    computeDocumentStats,
    formatDocumentStats,
    renderTocList,
    createSvgIcon,
    printPageless
  } = window.MarkDownStudioRenderer || {};

  if (!renderMarkdownInto) return;

  const rawPre = document.querySelector('body > pre');
  const rawText = (rawPre ? rawPre.textContent : document.body.innerText) || '';
  const fileName = decodeURIComponent(window.location.pathname.split('/').pop() || 'document.md');

  let tocOpen = true;
  let sourceViewOpen = false;

  function buildElement(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function ensureMeta() {
    if (!document.documentElement.lang) {
      document.documentElement.lang = 'en';
    }
    if (!document.querySelector('meta[name="color-scheme"]')) {
      const meta = document.createElement('meta');
      meta.name = 'color-scheme';
      meta.content = 'dark light';
      document.head.append(meta);
    }
    document.title = `${fileName} — MarkDownStudio`;
  }

  async function mountViewer() {
    ensureMeta();
    const header = buildElement('header', 'topbar');
    const brandCluster = buildElement('div', 'brand-cluster');

    const brand = buildElement('span', 'brand');
    const signet = createSvgIcon(
      'M 99.4 11.2 C 101.0 10.8 102.0 12.0 101.1 13.5 C 96.6 19.2 95.4 26.2 96.6 36.0 C 98.2 49.1 92.5 74.5 76.8 89.8 C 66.8 99.5 53.5 115.0 36.5 115.0 C 22.5 115.0 16.0 101.5 16.0 83.0 C 16.0 69.5 24.5 63.0 36.5 63.0 C 46.5 63.0 49.5 71.0 49.5 80.5 C 49.5 85.2 46.2 88.5 42.0 88.5 C 37.8 88.5 35.5 84.5 35.5 79.5 C 35.5 75.8 33.4 73.8 30.5 73.8 C 27.0 73.8 25.0 79.5 25.5 87.5 C 26.0 97.5 32.5 104.2 40.5 104.2 C 50.5 104.2 57.5 99.5 58.2 89.5 C 59.6 69.5 64.8 46.5 76.5 28.5 C 83.0 18.5 92.2 13.0 99.4 11.2 Z M 87.8 27.0 C 82.8 38.2 77.8 49.6 74.4 59.8 C 78.8 56.2 83.5 52.6 88.0 49.8 C 83.8 54.0 78.5 59.0 73.1 64.0 C 72.1 68.5 71.3 73.0 70.87 77.09 L 73.23 79.48 L 71.86 84.49 L 66.83 85.82 L 63.17 82.12 L 64.54 77.11 L 67.78 76.25 C 70.6 60.2 78.0 42.4 87.8 27.0 Z',
      '0 0 128 128'
    );
    signet.setAttribute('class', 'brand-signet');
    signet.firstChild.setAttribute('fill', 'currentColor');
    signet.firstChild.setAttribute('fill-rule', 'evenodd');
    signet.firstChild.setAttribute('clip-rule', 'evenodd');

    const brandText = buildElement('span', 'brand-text');
    brandText.append(
      buildElement('span', 'brand-name', 'MarkDownStudio'),
      buildElement('span', 'brand-sub', 'by Edulis SSH')
    );
    brand.append(signet, brandText);

    const trustPill = buildElement('span', 'trust-pill');
    trustPill.append(
      createSvgIcon('M8 1.5a3 3 0 0 0-3 3V6H4a1.5 1.5 0 0 0-1.5 1.5v5A1.5 1.5 0 0 0 4 14h8a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 12 6h-1V4.5a3 3 0 0 0-3-3Zm-1.5 3a1.5 1.5 0 1 1 3 0V6h-3V4.5Z'),
      buildElement('span', '', '0 KB Sent · Local file://')
    );
    brandCluster.append(brand, trustPill);

    const tools = buildElement('div', 'header-tools');
    const tocBtn = buildElement('button', 'capsule-button', 'Contents');
    tocBtn.type = 'button';
    tocBtn.setAttribute('aria-expanded', 'true');
    const sourceBtn = buildElement('button', 'capsule-button', 'View source');
    sourceBtn.type = 'button';
    const copyBtn = buildElement('button', 'capsule-button', 'Copy');
    copyBtn.type = 'button';
    const printBtn = buildElement('button', 'capsule-button', 'Print / PDF');
    printBtn.type = 'button';
    const pagelessBtn = buildElement('button', 'capsule-button', 'Pageless PDF');
    pagelessBtn.type = 'button';
    tools.append(tocBtn, sourceBtn, copyBtn, printBtn, pagelessBtn);
    header.append(brandCluster, tools);

    const main = document.createElement('main');
    const workspace = buildElement('section', 'workspace has-toc');
    const tocPane = buildElement('aside', 'toc-pane');
    const tocHeader = buildElement('div', 'toc-header');
    tocHeader.append(buildElement('span', 'eyebrow', 'OUTLINE'));
    const tocList = buildElement('nav', 'toc-list');
    tocPane.append(tocHeader, tocList);

    const previewPane = buildElement('article', 'preview-pane');
    const metaBar = buildElement('div', 'doc-meta-bar');
    metaBar.append(
      buildElement('span', 'file-name', fileName),
      buildElement('span', 'doc-stats', formatDocumentStats(computeDocumentStats(rawText)))
    );
    const rendered = buildElement('div', 'prose');
    const sourceView = buildElement('pre', 'source-view', rawText);
    sourceView.hidden = true;
    previewPane.append(metaBar, rendered, sourceView);
    workspace.append(tocPane, previewPane);
    main.append(workspace);

    const backTop = buildElement('button', 'back-to-top capsule-button', 'Top');
    backTop.type = 'button';
    backTop.hidden = true;

    const footer = buildElement('footer', 'site-footer');
    const footerLinks = buildElement('div', 'footer-links');
    [
      ['tedcraft.dev', 'https://tedcraft.dev'],
      ['blog.tedcraft.dev', 'https://blog.tedcraft.dev'],
      ['UnnestStudio', 'https://teddymwai.github.io/unnest-studio/'],
      ['NICE Mapper', 'https://teddymwai.github.io/nice-framework-mapper/']
    ].forEach(([label, href]) => {
      const a = buildElement('a', '', label);
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      footerLinks.append(a);
    });
    footerLinks.append(buildElement('span', 'footer-stamp', 'STUDIO-MD // ESSH'));
    footer.append(
      buildElement('span', '', 'Copyright © 2026 Ted Mwai · MarkDownStudio, a publication of Edulis Secure Systems Hub Limited'),
      footerLinks
    );

    document.body.replaceChildren(header, main, backTop, footer);

    if (rawText.trim()) {
      const renderDoc = async () => {
        const { headings } = await renderMarkdownInto(rendered, rawText);
        renderTocList(tocList, headings, (event, item) => {
          event.preventDefault();
          const target = document.getElementById(item.id);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      };
      await renderDoc();
      if (window.matchMedia) {
        window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
          renderDoc();
        });
      }
    } else {
      rendered.append(buildElement('p', '', 'This file is empty.'));
    }

    tocBtn.addEventListener('click', () => {
      tocOpen = !tocOpen;
      tocPane.hidden = !tocOpen;
      workspace.classList.toggle('has-toc', tocOpen);
      tocBtn.setAttribute('aria-expanded', String(tocOpen));
    });

    sourceBtn.addEventListener('click', () => {
      sourceViewOpen = !sourceViewOpen;
      sourceView.hidden = !sourceViewOpen;
      rendered.hidden = sourceViewOpen;
      sourceBtn.textContent = sourceViewOpen ? 'View rendered' : 'View source';
    });

    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(sourceViewOpen ? rawText : (rendered.innerText || rawText));
        copyBtn.textContent = 'Copied';
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1200);
      } catch {
        copyBtn.textContent = 'Unavailable';
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1200);
      }
    });

    printBtn.addEventListener('click', () => window.print());
    pagelessBtn.addEventListener('click', () => printPageless(previewPane));
    const getScrollY = () => window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
    window.addEventListener('scroll', () => {
      backTop.hidden = getScrollY() < 320;
    }, { passive: true });
    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (document.documentElement.scrollTop > 0) {
        document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });
      }
      if (document.body.scrollTop > 0) {
        document.body.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  mountViewer();
})();
