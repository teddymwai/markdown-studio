(() => {
  const {
    renderMarkdownInto,
    computeDocumentStats,
    formatDocumentStats,
    renderTocList,
    printPageless
  } = window.MarkDownStudioRenderer;

  const SECTIONS = window.MarkDownStudioSections || [];

  const $ = (id) => document.getElementById(id);
  const welcome = $('welcome');
  const workspace = $('workspace');
  const previewPane = $('previewPane');
  const input = $('markdownInput');
  const rendered = $('rendered');
  const toolBar = $('toolBar');
  const toolBarHome = $('toolBarHome');
  const railPanel = $('railPanel');
  const panelTitle = $('panelTitle');
  const panelClose = $('panelClose');
  const panelBody = $('panelBody');
  const sectionPopover = $('sectionPopover');
  const popoverTitle = $('popoverTitle');
  const popoverCat = $('popoverCat');
  const popoverGuidance = $('popoverGuidance');
  const popoverSnippet = $('popoverSnippet');
  const popoverState = $('popoverState');
  const toastEl = $('toast');
  const fileNameWrap = $('fileNameWrap');
  const downloadMdBtn = $('downloadMdBtn');
  const recentDrawer = $('recentDrawer');
  const recentToggle = $('recentToggle');
  const recentCount = $('recentCount');
  const recentList = $('recentList');
  const suiteDrawer = $('suiteDrawer');
  const suiteToggle = $('suiteToggle');
  const docQueueBar = $('docQueueBar');
  const splitResizer = $('splitResizer');
  const syncToggle = $('syncToggle');
  const sourceToggle = $('sourceToggle');
  const copyRenderedBtn = $('copyRendered');
  const printButton = $('printButton');
  const pagelessPrintButton = $('pagelessPrintButton');
  const backToTop = $('backToTop');

  const bundledSample = [
    '# Welcome to MarkDownStudio',
    '',
    'Local-first Markdown workbench by **Edulis Secure Systems Hub Limited**. **Nothing leaves your device.**',
    '',
    '<span class="cr-icon-badge">Zero-Network · 0 KB Sent</span>',
    '',
    '## Capabilities',
    '',
    '| Feature | Status | Notes |',
    '| --- | --- | --- |',
    '| Tables & footnotes | Ready | CommonMark + extensions |',
    '| KaTeX math | Ready | Inline `$x$` and display `$$x$$` |',
    '| Mermaid diagrams | Ready | Strictly sanitized offline SVG |',
    '| Direct `file://` URLs | Ready | Enable "Allow access to file URLs" in Chrome |',
    '',
    '## Task checklist',
    '',
    '- [x] Drop or select `.md`, `.markdown`, or `.txt` files',
    '- [x] Navigate long documents with the Contents outline',
    '- [x] Export clean pages via Print / Save as PDF',
    '- [ ] Keep every byte inside your browser',
    '',
    '## Architecture flow',
    '',
    '```mermaid',
    'flowchart LR',
    '  Input["Local File / Paste"] --> Parser["markdown-it + Highlight.js"]',
    '  Parser --> Sanitizer["DOMPurify Strict Sanitizer"]',
    '  Sanitizer --> Math["KaTeX + Mermaid"]',
    '  Math --> View["Obsidian / Ivory Reader"]',
    '```',
    '',
    '## Code & math',
    '',
    '```js',
    'function greet(studio = "MarkDownStudio") {',
    '  return `Rendering locally in ${studio}`;',
    '}',
    '```',
    '',
    'Inline math $E = mc^2$ and display equations:',
    '',
    '$$\\int_0^\\infty e^{-x^2}\\,dx = \\frac{\\sqrt{\\pi}}{2}$$',
    '',
    'Here is a footnote reference.[^edulis]',
    '',
    '[^edulis]: Edulis Secure Systems Hub Limited — high-assurance systems verification and security engineering.'
  ].join('\n');

  const DB_NAME = 'MarkDownStudioDB';
  const DB_VERSION = 1;
  const MAX_RECENT = 15;

  let currentText = '';
  let currentFileName = '';
  let currentDocId = null;
  let currentHeadings = [];
  let mode = 'preview';
  let source = false;
  let scrollSync = true;
  let splitRatio = 46;
  let renderTimer = null;
  let renderSequence = 0;
  let syncLock = false;
  let headingObserver = null;
  let dbPromise = null;
  const docQueue = [];

  // Variant C floating tool bar & flyout state
  let activePanel = null;
  let barExpanded = false;
  let barHovered = false;
  let panelHovered = false;
  let popoverHovered = false;
  let focusInsideBar = false;
  let collapseTimer = null;
  let popoverHideTimer = null;
  let toastTimer = null;
  let sectionCategory = 'all';
  let sectionQuery = '';
  let sectionsListEl = null;
  let tocListEl = null;

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (!('indexedDB' in window)) {
        resolve(null);
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('docs')) {
          db.createObjectStore('docs', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('prefs')) {
          db.createObjectStore('prefs', { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
    return dbPromise;
  }

  async function saveDocToDb(doc) {
    const db = await openDb();
    if (!db || !doc.name) return;
    await new Promise((resolve) => {
      const tx = db.transaction('docs', 'readwrite');
      const store = tx.objectStore('docs');
      store.put(doc);
      const allReq = store.getAll();
      allReq.onsuccess = () => {
        const items = (allReq.result || []).sort((a, b) => b.updatedAt - a.updatedAt);
        items.slice(MAX_RECENT).forEach((old) => store.delete(old.id));
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    await refreshRecentList();
  }

  async function loadRecentDocs() {
    const db = await openDb();
    if (!db) return [];
    return new Promise((resolve) => {
      const tx = db.transaction('docs', 'readonly');
      const req = tx.objectStore('docs').getAll();
      req.onsuccess = () => {
        resolve((req.result || []).sort((a, b) => b.updatedAt - a.updatedAt));
      };
      req.onerror = () => resolve([]);
    });
  }

  async function clearRecentDocs() {
    const db = await openDb();
    if (!db) return;
    await new Promise((resolve) => {
      const tx = db.transaction('docs', 'readwrite');
      tx.objectStore('docs').clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    await refreshRecentList();
  }

  async function savePrefs() {
    const db = await openDb();
    if (!db) return;
    const tx = db.transaction('prefs', 'readwrite');
    tx.objectStore('prefs').put({
      key: 'ui',
      mode,
      scrollSync,
      splitRatio
    });
  }

  async function loadPrefs() {
    const db = await openDb();
    if (!db) return;
    await new Promise((resolve) => {
      const tx = db.transaction('prefs', 'readonly');
      const req = tx.objectStore('prefs').get('ui');
      req.onsuccess = () => {
        const prefs = req.result;
        if (prefs) {
          if (prefs.mode === 'preview' || prefs.mode === 'split') mode = prefs.mode;
          if (typeof prefs.scrollSync === 'boolean') scrollSync = prefs.scrollSync;
          if (typeof prefs.splitRatio === 'number') {
            splitRatio = Math.min(75, Math.max(25, prefs.splitRatio));
          }
        }
        resolve();
      };
      req.onerror = () => resolve();
    });
  }

  function showMessage(text) {
    const box = $('message');
    box.textContent = text;
    box.hidden = !text;
  }

  function formatTimestamp(ms) {
    try {
      return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date(ms));
    } catch {
      return '';
    }
  }

  async function refreshRecentList() {
    const docs = await loadRecentDocs();
    recentCount.textContent = String(docs.length);
    recentCount.hidden = docs.length === 0;
    recentList.replaceChildren();
    if (!docs.length) {
      const empty = document.createElement('p');
      empty.className = 'toc-empty';
      empty.textContent = 'No recent documents stored yet.';
      recentList.append(empty);
      return;
    }
    docs.forEach((doc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'recent-item';
      const title = document.createElement('span');
      title.className = 'recent-item-name';
      title.textContent = doc.name;
      const meta = document.createElement('span');
      meta.className = 'recent-item-meta';
      const stats = computeDocumentStats(doc.text);
      meta.textContent = `${stats.words.toLocaleString()} words · ${formatTimestamp(doc.updatedAt)}`;
      btn.append(title, meta);
      btn.addEventListener('click', () => {
        present(doc.text, doc.name, doc.id, false);
        recentDrawer.hidden = true;
        recentToggle.setAttribute('aria-expanded', 'false');
      });
      recentList.append(btn);
    });
  }

  function renderQueueBar() {
    docQueueBar.replaceChildren();
    if (docQueue.length <= 1) {
      docQueueBar.hidden = true;
      return;
    }
    docQueueBar.hidden = false;
    docQueue.forEach((item) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `queue-chip${item.id === currentDocId ? ' active' : ''}`;
      chip.textContent = item.name;
      chip.addEventListener('click', () => {
        present(item.text, item.name, item.id, false);
      });
      docQueueBar.append(chip);
    });
  }

  function updateToolbarVisibility(active) {
    sourceToggle.hidden = !active;
    copyRenderedBtn.hidden = !active;
    printButton.hidden = !active;
    pagelessPrintButton.hidden = !active;
    syncToggle.hidden = !active || mode !== 'split';
    splitResizer.hidden = !active || mode !== 'split';
    workspace.style.setProperty('--split-ratio', `${splitRatio}%`);
    splitResizer.setAttribute('aria-valuenow', String(Math.round(splitRatio)));
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
  }

  function setDocActive(active) {
    document.body.classList.toggle('doc-active', active);
    toolBar.hidden = !active;
    if (!active) {
      closePanel();
    } else {
      syncBarUI();
    }
  }

  function hasHeadingInDoc(matchText) {
    const needle = String(matchText || '').toLowerCase();
    return currentHeadings.some((h) => h.text.toLowerCase().includes(needle));
  }

  function positionPanel() {
    if (!railPanel.classList.contains('is-open')) return;
    const r = toolBar.getBoundingClientRect();
    const w = Math.min(316, window.innerWidth - 32);
    const h = Math.min(460, window.innerHeight - 96);
    railPanel.style.width = `${w}px`;
    railPanel.style.height = `${h}px`;

    let left = r.right + 12;
    if (left + w > window.innerWidth - 16) {
      left = Math.max(16, window.innerWidth - w - 16);
    }
    let top = r.top + r.height / 2 - h / 2;
    top = Math.max(72, Math.min(top, window.innerHeight - h - 16));

    railPanel.style.left = `${left}px`;
    railPanel.style.top = `${top}px`;
  }

  function syncBarUI() {
    toolBar.classList.toggle('is-expanded', barExpanded);
    toolBar.querySelectorAll('.bar-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === activePanel);
    });
    const isOpen = activePanel !== null;
    railPanel.classList.toggle('is-open', isOpen);
    railPanel.setAttribute('aria-hidden', String(!isOpen));
    railPanel.inert = !isOpen;
    positionPanel();
  }

  function updateBarExpanded() {
    const shouldExpand = barHovered || panelHovered || popoverHovered || focusInsideBar || activePanel !== null;
    if (barExpanded !== shouldExpand) {
      barExpanded = shouldExpand;
      syncBarUI();
    }
  }

  function scheduleBarCollapse() {
    clearTimeout(collapseTimer);
    collapseTimer = setTimeout(updateBarExpanded, 220);
  }

  function showSectionPopover(section, anchorEl) {
    clearTimeout(popoverHideTimer);
    popoverTitle.textContent = section.title;
    popoverCat.textContent = section.category.toUpperCase();
    popoverGuidance.textContent = section.guidance;
    popoverSnippet.textContent = section.markdown;
    popoverState.textContent = hasHeadingInDoc(section.headingMatch)
      ? 'Already in document · Click to insert another'
      : 'Click to insert at cursor';

    const rowRect = anchorEl.getBoundingClientRect();
    const panelRect = railPanel.getBoundingClientRect();
    sectionPopover.classList.add('is-open');
    sectionPopover.setAttribute('aria-hidden', 'false');

    const popRect = sectionPopover.getBoundingClientRect();
    let left = panelRect.right + 10;
    if (left + popRect.width > window.innerWidth - 16) {
      left = Math.max(16, panelRect.left - popRect.width - 10);
    }
    let top = rowRect.top - 8;
    if (top + popRect.height > window.innerHeight - 16) {
      top = Math.max(16, window.innerHeight - popRect.height - 16);
    }
    sectionPopover.style.left = `${left}px`;
    sectionPopover.style.top = `${top}px`;
  }

  function scheduleHidePopover() {
    clearTimeout(popoverHideTimer);
    popoverHideTimer = setTimeout(() => {
      popoverHovered = false;
      sectionPopover.classList.remove('is-open');
      sectionPopover.setAttribute('aria-hidden', 'true');
      if (sectionsListEl) {
        sectionsListEl.querySelectorAll('.section-row.is-hovered').forEach((el) => el.classList.remove('is-hovered'));
      }
      scheduleBarCollapse();
    }, 120);
  }

  function insertSnippet(snippet, title) {
    const wasPreview = mode === 'preview';
    if (wasPreview) {
      setMode('split');
    }

    const val = input.value;
    const start = typeof input.selectionStart === 'number' ? input.selectionStart : val.length;
    const end = typeof input.selectionEnd === 'number' ? input.selectionEnd : val.length;

    const before = val.slice(0, start);
    const after = val.slice(end);
    const prefix = before.length === 0 ? '' : (before.endsWith('\n\n') ? '' : (before.endsWith('\n') ? '\n' : '\n\n'));
    const suffix = after.length === 0 ? '\n' : (after.startsWith('\n\n') ? '' : (after.startsWith('\n') ? '\n' : '\n\n'));

    const inserted = prefix + snippet + suffix;
    input.value = before + inserted + after;
    const caret = before.length + inserted.length;
    input.focus();
    input.setSelectionRange(caret, caret);

    currentText = input.value;
    refresh();
    closePanel();
    showToast(wasPreview ? `Switched to Split & inserted "${title}"` : `Inserted "${title}"`);
  }

  function renderSectionRows() {
    if (!sectionsListEl) return;
    sectionsListEl.replaceChildren();

    const q = sectionQuery.trim().toLowerCase();
    const filtered = SECTIONS.filter((s) => {
      if (sectionCategory !== 'all' && s.category !== sectionCategory) return false;
      if (!q) return true;
      return s.title.toLowerCase().includes(q) || s.guidance.toLowerCase().includes(q);
    });

    if (!filtered.length) {
      const empty = document.createElement('p');
      empty.className = 'toc-empty';
      empty.textContent = 'No matching sections.';
      sectionsListEl.append(empty);
      return;
    }

    [['readme', 'README'], ['docs', 'Technical Docs'], ['ai', 'AI / LLM Specs']].forEach(([key, label]) => {
      const items = filtered.filter((s) => s.category === key);
      if (!items.length) return;

      const gl = document.createElement('div');
      gl.className = 'section-group-label';
      gl.textContent = label;
      sectionsListEl.append(gl);

      items.forEach((sec) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'section-row';
        btn.dataset.sectionId = sec.id;

        const left = document.createElement('span');
        left.className = 'section-row-left';

        const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        icon.setAttribute('viewBox', '0 0 16 16');
        icon.setAttribute('aria-hidden', 'true');
        icon.setAttribute('class', 'section-icon');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M3.5 2A1.5 1.5 0 0 0 2 3.5v9A1.5 1.5 0 0 0 3.5 14h9a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 12.5 2h-9ZM4.75 5h6.5a.75.75 0 0 1 0 1.5h-6.5a.75.75 0 0 1 0-1.5Zm0 3h6.5a.75.75 0 0 1 0 1.5h-6.5a.75.75 0 0 1 0-1.5Zm0 3h4a.75.75 0 0 1 0 1.5h-4a.75.75 0 0 1 0-1.5Z');
        icon.append(path);

        const title = document.createElement('span');
        title.className = 'section-title';
        title.textContent = sec.title;
        left.append(icon, title);

        const right = document.createElement('span');
        right.className = 'section-row-right';
        if (hasHeadingInDoc(sec.headingMatch)) {
          const dot = document.createElement('span');
          dot.className = 'in-doc-dot';
          dot.title = 'Detected in document';
          right.append(dot);
        }
        const hint = document.createElement('span');
        hint.className = 'insert-hint';
        hint.textContent = 'Insert';
        right.append(hint);

        btn.append(left, right);
        btn.addEventListener('mouseenter', () => showSectionPopover(sec, btn));
        btn.addEventListener('focus', () => showSectionPopover(sec, btn));
        btn.addEventListener('mouseleave', scheduleHidePopover);
        btn.addEventListener('blur', scheduleHidePopover);
        btn.addEventListener('click', () => insertSnippet(sec.markdown, sec.title));
        sectionsListEl.append(btn);
      });
    });
  }

  function renderPanelBody() {
    panelBody.replaceChildren();
    sectionsListEl = null;
    tocListEl = null;

    if (activePanel === 'contents') {
      panelTitle.textContent = 'Contents';
      tocListEl = document.createElement('nav');
      tocListEl.className = 'toc-list';
      tocListEl.setAttribute('aria-label', 'Document headings');
      panelBody.append(tocListEl);
      renderTocList(tocListEl, currentHeadings, (event, item) => {
        event.preventDefault();
        const target = document.getElementById(item.id);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      setupHeadingObserver(currentHeadings);
      return;
    }

    if (activePanel === 'sections') {
      panelTitle.textContent = 'Section Templates';

      const toolbar = document.createElement('div');
      toolbar.className = 'sections-toolbar';
      const eyebrow = document.createElement('span');
      eyebrow.className = 'eyebrow';
      eyebrow.textContent = 'TEMPLATES';
      const customBtn = document.createElement('button');
      customBtn.type = 'button';
      customBtn.className = 'capsule-button compact';
      customBtn.textContent = '+ Custom';
      customBtn.addEventListener('click', () => insertSnippet('## New Section\n\nWrite your content here...', 'Custom Section'));
      toolbar.append(eyebrow, customBtn);

      const searchWrap = document.createElement('div');
      searchWrap.className = 'sections-search-wrap';
      const searchIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      searchIcon.setAttribute('viewBox', '0 0 16 16');
      searchIcon.setAttribute('aria-hidden', 'true');
      const sp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      sp.setAttribute('d', 'M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85Zm-5.242.656a5 5 0 1 1 0-10 5 5 0 0 1 0 10Z');
      searchIcon.append(sp);

      const searchInput = document.createElement('input');
      searchInput.type = 'search';
      searchInput.id = 'sectionsSearch';
      searchInput.name = 'sectionsSearch';
      searchInput.className = 'sections-search';
      searchInput.placeholder = 'Search sections...';
      searchInput.setAttribute('aria-label', 'Search sections');
      searchInput.value = sectionQuery;
      searchInput.addEventListener('input', () => {
        sectionQuery = searchInput.value;
        renderSectionRows();
      });
      searchWrap.append(searchIcon, searchInput);

      const pills = document.createElement('div');
      pills.className = 'cat-pills';
      [['all', 'All'], ['readme', 'README'], ['docs', 'Docs'], ['ai', 'AI']].forEach(([cat, label]) => {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = `cat-pill${sectionCategory === cat ? ' active' : ''}`;
        pill.dataset.cat = cat;
        pill.textContent = label;
        pill.addEventListener('click', () => {
          sectionCategory = cat;
          pills.querySelectorAll('.cat-pill').forEach((p) => p.classList.remove('active'));
          pill.classList.add('active');
          renderSectionRows();
        });
        pills.append(pill);
      });

      sectionsListEl = document.createElement('div');
      sectionsListEl.className = 'sections-list';

      panelBody.append(toolbar, searchWrap, pills, sectionsListEl);
      renderSectionRows();
    }
  }

  function openPanel(view) {
    activePanel = view;
    barExpanded = true;
    renderPanelBody();
    syncBarUI();
    requestAnimationFrame(positionPanel);
  }

  function closePanel() {
    activePanel = null;
    scheduleHidePopover();
    syncBarUI();
    scheduleBarCollapse();
  }

  function togglePanel(view) {
    if (activePanel === view) closePanel();
    else openPanel(view);
  }

  function setupHeadingObserver(headings) {
    if (headingObserver) headingObserver.disconnect();
    if (!headings.length || !tocListEl) return;
    const links = new Map();
    const visible = new Set();
    tocListEl.querySelectorAll('.toc-link').forEach((el) => {
      links.set(el.dataset.targetId, el);
    });
    const rootEl = mode === 'split' ? previewPane : null;
    headingObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      });
      const firstVisible = headings.find((h) => visible.has(h.id));
      if (!firstVisible) return;
      links.forEach((el) => el.classList.remove('active'));
      const active = links.get(firstVisible.id);
      if (active) active.classList.add('active');
    }, { root: rootEl, rootMargin: '-12% 0px -75% 0px', threshold: 0 });
    headings.forEach((h) => {
      const node = document.getElementById(h.id);
      if (node) headingObserver.observe(node);
    });
  }

  function renderFileNameButton() {
    fileNameWrap.replaceChildren();
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'fileNameBtn';
    btn.className = 'file-name-btn';
    btn.title = 'Click to rename file';
    const span = document.createElement('span');
    span.textContent = currentFileName || 'Untitled Scratchpad';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', 'M11.013 1.427a1.75 1.75 0 0 1 2.474 0l1.086 1.086a1.75 1.75 0 0 1 0 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 0 1-.927-.928l.929-3.25a1.75 1.75 0 0 1 .445-.758l8.61-8.61Zm1.414 1.06a.25.25 0 0 0-.354 0L10.811 3.75l1.439 1.44 1.263-1.263a.25.25 0 0 0 0-.354l-1.086-1.086ZM11.189 6.25 9.75 4.81l-6.286 6.287a.25.25 0 0 0-.064.108l-.558 1.953 1.953-.558a.25.25 0 0 0 .108-.064l6.286-6.286Z');
    svg.append(p);
    btn.append(span, svg);
    btn.addEventListener('click', startRename);
    fileNameWrap.append(btn);
  }

  function startRename() {
    fileNameWrap.replaceChildren();
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.id = 'fileNameInput';
    nameInput.name = 'fileNameInput';
    nameInput.className = 'file-name-input';
    nameInput.value = currentFileName || 'Untitled.md';
    nameInput.setAttribute('aria-label', 'Document filename');
    fileNameWrap.append(nameInput);
    nameInput.focus();
    nameInput.select();

    const commit = () => {
      const next = nameInput.value.trim();
      if (next) {
        currentFileName = /\.(md|markdown|txt)$/i.test(next) ? next : `${next}.md`;
        document.title = `${currentFileName} — MarkDownStudio`;
      }
      renderFileNameButton();
    };

    nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') commit();
      if (e.key === 'Escape') renderFileNameButton();
    });
    nameInput.addEventListener('blur', commit);
  }

  function updateStatsDisplay(text) {
    const metaBar = $('docMetaBar');
    const stats = computeDocumentStats(text);
    renderFileNameButton();
    $('docStats').textContent = formatDocumentStats(stats);
    metaBar.hidden = !text.trim() && !currentFileName;
  }

  async function refresh() {
    const seq = ++renderSequence;
    try {
      currentText = mode === 'split' ? input.value : currentText;
      updateStatsDisplay(currentText);
      if (!currentText.trim()) {
        currentHeadings = [];
        rendered.replaceChildren();
        $('sourceView').textContent = '';
        if (activePanel === 'contents' && tocListEl) renderTocList(tocListEl, []);
        else if (activePanel === 'sections') renderSectionRows();
        $('sourceView').hidden = !source;
        rendered.hidden = source;
        sourceToggle.textContent = source ? 'View rendered' : 'View source';
        return;
      }
      const { headings } = await renderMarkdownInto(rendered, currentText);
      if (seq !== renderSequence) return;
      currentHeadings = headings;
      $('sourceView').textContent = currentText;
      $('sourceView').hidden = !source;
      rendered.hidden = source;
      sourceToggle.textContent = source ? 'View rendered' : 'View source';
      if (activePanel === 'contents' && tocListEl) {
        renderTocList(tocListEl, headings, (event, item) => {
          event.preventDefault();
          const target = document.getElementById(item.id);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        setupHeadingObserver(headings);
      } else if (activePanel === 'sections') {
        renderSectionRows();
      }
    } catch (error) {
      showMessage(`Could not render this Markdown: ${error.message || 'unknown rendering error'}`);
    }
  }

  function present(text, filename = '', docId = null, persist = true) {
    if (!text.trim()) {
      showMessage('The selected file is empty. Choose a Markdown file with content.');
      return;
    }
    currentText = text;
    currentFileName = filename;
    currentDocId = docId || `${filename || 'scratch'}-${Date.now()}`;
    document.title = filename ? `${filename} — MarkDownStudio` : 'MarkDownStudio · by Edulis SSH';
    welcome.hidden = true;
    workspace.hidden = false;
    setDocActive(true);
    showMessage('');
    input.value = text;
    updateToolbarVisibility(true);
    renderQueueBar();
    refresh();
    if (persist && filename) {
      saveDocToDb({
        id: currentDocId,
        name: filename,
        text,
        size: text.length,
        updatedAt: Date.now()
      });
    }
  }

  function setMode(next) {
    mode = next;
    $('previewMode').classList.toggle('selected', mode === 'preview');
    $('splitMode').classList.toggle('selected', mode === 'split');
    $('previewMode').setAttribute('aria-pressed', String(mode === 'preview'));
    $('splitMode').setAttribute('aria-pressed', String(mode === 'split'));
    workspace.classList.toggle('split-view', mode === 'split');
    $('splitEditor').hidden = mode !== 'split';
    if (mode === 'split') {
      input.value = currentText;
      window.scrollTo({ top: 0 });
    }
    updateToolbarVisibility(!workspace.hidden);
    savePrefs();
    refresh();
  }

  async function acceptFiles(fileList) {
    const files = [...(fileList || [])];
    if (!files.length) {
      showMessage('No file was selected.');
      return;
    }
    const valid = [];
    const rejected = [];
    files.forEach((f) => {
      if (/\.(md|markdown|txt)$/i.test(f.name)) valid.push(f);
      else rejected.push(f.name);
    });
    if (!valid.length) {
      showMessage('Unsupported file type. Choose a .md, .markdown, or .txt file.');
      return;
    }
    const loaded = [];
    for (const file of valid) {
      try {
        const text = await file.text();
        if (text.trim()) {
          const item = {
            id: `${file.name}-${file.lastModified || Date.now()}`,
            name: file.name,
            text,
            size: text.length,
            updatedAt: Date.now()
          };
          loaded.push(item);
          if (!docQueue.some((q) => q.id === item.id)) docQueue.push(item);
          await saveDocToDb(item);
        }
      } catch {
        rejected.push(file.name);
      }
    }
    if (!loaded.length) {
      showMessage('Selected file(s) are empty or unreadable.');
      return;
    }
    present(loaded[0].text, loaded[0].name, loaded[0].id, false);
    if (rejected.length) {
      showMessage(`Opened ${loaded[0].name}. Ignored unsupported or empty file(s): ${rejected.join(', ')}`);
    }
  }

  function setupSplitResizer() {
    let dragging = false;
    splitResizer.addEventListener('pointerdown', (event) => {
      dragging = true;
      splitResizer.classList.add('dragging');
      splitResizer.setPointerCapture(event.pointerId);
    });
    splitResizer.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const rect = workspace.getBoundingClientRect();
      const leftGutter = window.innerWidth > 900 ? 96 : 0;
      const avail = rect.width - leftGutter;
      if (avail <= 0) return;
      const offset = event.clientX - rect.left - leftGutter;
      splitRatio = Math.min(75, Math.max(25, (offset / avail) * 100));
      workspace.style.setProperty('--split-ratio', `${splitRatio.toFixed(1)}%`);
      splitResizer.setAttribute('aria-valuenow', String(Math.round(splitRatio)));
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      splitResizer.classList.remove('dragging');
      savePrefs();
    };
    splitResizer.addEventListener('pointerup', endDrag);
    splitResizer.addEventListener('pointercancel', endDrag);
    splitResizer.addEventListener('dblclick', () => {
      splitRatio = 46;
      workspace.style.setProperty('--split-ratio', '46%');
      savePrefs();
    });
    splitResizer.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      splitRatio = Math.min(75, Math.max(25, splitRatio + (event.key === 'ArrowRight' ? 3 : -3)));
      workspace.style.setProperty('--split-ratio', `${splitRatio}%`);
      savePrefs();
    });
  }

  let syncLockTimer = null;

  function lockScrollSync(durationMs = 0) {
    syncLock = true;
    clearTimeout(syncLockTimer);
    if (durationMs > 0) {
      syncLockTimer = setTimeout(() => { syncLock = false; }, durationMs);
    } else {
      requestAnimationFrame(() => { syncLock = false; });
    }
  }

  function setupScrollSync() {
    input.addEventListener('scroll', () => {
      if (!scrollSync || mode !== 'split' || syncLock) return;
      const maxIn = input.scrollHeight - input.clientHeight;
      const maxOut = previewPane.scrollHeight - previewPane.clientHeight;
      if (maxIn <= 0 || maxOut <= 0) return;
      lockScrollSync();
      previewPane.scrollTop = (input.scrollTop / maxIn) * maxOut;
    });
    previewPane.addEventListener('scroll', () => {
      backToTop.hidden = previewPane.scrollTop < 300 && window.scrollY < 300;
      if (!scrollSync || mode !== 'split' || syncLock) return;
      const maxOut = previewPane.scrollHeight - previewPane.clientHeight;
      const maxIn = input.scrollHeight - input.clientHeight;
      if (maxOut <= 0 || maxIn <= 0) return;
      lockScrollSync();
      input.scrollTop = (previewPane.scrollTop / maxOut) * maxIn;
    });
  }

  function returnHome(event) {
    event.preventDefault();
    document.title = 'MarkDownStudio · by Edulis SSH';
    welcome.hidden = false;
    workspace.hidden = true;
    docQueueBar.hidden = true;
    setDocActive(false);
    updateToolbarVisibility(false);
    showMessage('');
  }

  $('homeLink').addEventListener('click', returnHome);
  toolBarHome.addEventListener('click', returnHome);

  $('filePicker').addEventListener('change', (event) => acceptFiles(event.target.files));
  document.addEventListener('dragover', (event) => {
    event.preventDefault();
    document.body.classList.add('dragging');
  });
  document.addEventListener('dragleave', (event) => {
    if (!event.relatedTarget) document.body.classList.remove('dragging');
  });
  document.addEventListener('drop', (event) => {
    event.preventDefault();
    document.body.classList.remove('dragging');
    acceptFiles(event.dataTransfer?.files);
  });

  $('sampleButton').addEventListener('click', () => present(bundledSample, 'sample.md', 'bundled-sample', true));
  $('pasteLink').addEventListener('click', () => {
    if (!currentText) {
      currentText = '';
      currentFileName = 'Scratchpad.md';
      welcome.hidden = true;
      workspace.hidden = false;
      setDocActive(true);
      updateToolbarVisibility(true);
    }
    setMode('split');
    input.focus();
  });

  $('previewMode').addEventListener('click', () => setMode('preview'));
  $('splitMode').addEventListener('click', () => setMode('split'));

  // Variant C floating tool bar hover / focus / flyout wiring
  toolBar.addEventListener('mouseenter', () => {
    barHovered = true;
    clearTimeout(collapseTimer);
    updateBarExpanded();
  });
  toolBar.addEventListener('mouseleave', () => {
    barHovered = false;
    scheduleBarCollapse();
  });
  toolBar.addEventListener('focusin', () => {
    focusInsideBar = true;
    clearTimeout(collapseTimer);
    updateBarExpanded();
  });
  toolBar.addEventListener('focusout', () => {
    focusInsideBar = false;
    scheduleBarCollapse();
  });

  railPanel.addEventListener('mouseenter', () => {
    panelHovered = true;
    clearTimeout(collapseTimer);
    updateBarExpanded();
  });
  railPanel.addEventListener('mouseleave', () => {
    panelHovered = false;
    scheduleBarCollapse();
  });

  sectionPopover.addEventListener('mouseenter', () => {
    popoverHovered = true;
    clearTimeout(popoverHideTimer);
    clearTimeout(collapseTimer);
  });
  sectionPopover.addEventListener('mouseleave', scheduleHidePopover);

  toolBar.querySelectorAll('.bar-item').forEach((item) => {
    item.addEventListener('click', () => togglePanel(item.dataset.view));
  });
  panelClose.addEventListener('click', closePanel);

  document.addEventListener('pointerdown', (event) => {
    if (!activePanel) return;
    if (event.target.closest('#railPanel') || event.target.closest('#toolBar') || event.target.closest('#sectionPopover')) return;
    closePanel();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (sectionPopover.classList.contains('is-open')) {
      scheduleHidePopover();
      return;
    }
    if (activePanel) closePanel();
  });

  window.addEventListener('scroll', positionPanel, { passive: true });
  window.addEventListener('resize', positionPanel);

  downloadMdBtn.addEventListener('click', () => {
    const filename = currentFileName || 'document.md';
    const blob = new Blob([currentText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${filename}`);
  });

  recentToggle.addEventListener('click', async () => {
    const nextHidden = !recentDrawer.hidden;
    recentDrawer.hidden = nextHidden;
    recentToggle.setAttribute('aria-expanded', String(!nextHidden));
    if (!nextHidden) {
      suiteDrawer.hidden = true;
      suiteToggle.setAttribute('aria-expanded', 'false');
      await refreshRecentList();
    }
  });
  $('closeRecentDrawer').addEventListener('click', () => {
    recentDrawer.hidden = true;
    recentToggle.setAttribute('aria-expanded', 'false');
  });
  $('clearHistoryButton').addEventListener('click', clearRecentDocs);

  suiteToggle.addEventListener('click', () => {
    const nextHidden = !suiteDrawer.hidden;
    suiteDrawer.hidden = nextHidden;
    suiteToggle.setAttribute('aria-expanded', String(!nextHidden));
    if (!nextHidden) {
      recentDrawer.hidden = true;
      recentToggle.setAttribute('aria-expanded', 'false');
    }
  });
  $('closeSuiteDrawer').addEventListener('click', () => {
    suiteDrawer.hidden = true;
    suiteToggle.setAttribute('aria-expanded', 'false');
  });

  syncToggle.addEventListener('click', () => {
    scrollSync = !scrollSync;
    syncToggle.setAttribute('aria-pressed', String(scrollSync));
    savePrefs();
  });

  sourceToggle.addEventListener('click', () => {
    source = !source;
    refresh();
  });

  copyRenderedBtn.addEventListener('click', async () => {
    const plain = source ? currentText : (rendered.innerText || currentText);
    try {
      if (!source && window.ClipboardItem && navigator.clipboard.write) {
        const htmlBlob = new Blob([rendered.innerHTML], { type: 'text/html' });
        const textBlob = new Blob([plain], { type: 'text/plain' });
        await navigator.clipboard.write([
          new ClipboardItem({ 'text/html': htmlBlob, 'text/plain': textBlob })
        ]);
      } else {
        await navigator.clipboard.writeText(plain);
      }
      copyRenderedBtn.textContent = 'Copied';
      setTimeout(() => { copyRenderedBtn.textContent = 'Copy'; }, 1200);
    } catch {
      copyRenderedBtn.textContent = 'Unavailable';
      setTimeout(() => { copyRenderedBtn.textContent = 'Copy'; }, 1200);
    }
  });

  printButton.addEventListener('click', () => window.print());
  pagelessPrintButton.addEventListener('click', () => printPageless(previewPane));

  input.addEventListener('input', () => {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(refresh, 150);
  });

  $('clearButton').addEventListener('click', () => {
    input.value = '';
    currentText = '';
    currentHeadings = [];
    rendered.replaceChildren();
    $('sourceView').textContent = '';
    if (activePanel === 'contents' && tocListEl) renderTocList(tocListEl, []);
    else if (activePanel === 'sections') renderSectionRows();
    updateStatsDisplay('');
    input.focus();
  });

  window.addEventListener('scroll', () => {
    const y = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
    backToTop.hidden = y < 320 && previewPane.scrollTop < 320;
  }, { passive: true });

  backToTop.addEventListener('click', () => {
    lockScrollSync(700);
    if (previewPane.scrollTop > 0) {
      previewPane.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (mode === 'split' && input.scrollTop > 0) {
      input.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (document.documentElement.scrollTop > 0) {
      document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (document.body.scrollTop > 0) {
      document.body.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
      if (!workspace.hidden && currentText.trim()) {
        refresh();
      }
    });
  }

  setupSplitResizer();
  setupScrollSync();

  (async () => {
    await loadPrefs();
    syncToggle.setAttribute('aria-pressed', String(scrollSync));
    $('previewMode').classList.toggle('selected', mode === 'preview');
    $('splitMode').classList.toggle('selected', mode === 'split');
    $('previewMode').setAttribute('aria-pressed', String(mode === 'preview'));
    $('splitMode').setAttribute('aria-pressed', String(mode === 'split'));
    workspace.classList.toggle('split-view', mode === 'split');
    $('splitEditor').hidden = mode !== 'split';
    await refreshRecentList();
  })();
})();
