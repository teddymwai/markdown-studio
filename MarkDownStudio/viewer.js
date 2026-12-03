(() => {
  const {
    renderMarkdownInto,
    computeDocumentStats,
    formatDocumentStats,
    renderTocList,
    printPageless
  } = window.MarkDownStudioRenderer;

  const $ = (id) => document.getElementById(id);
  const welcome = $('welcome');
  const workspace = $('workspace');
  const previewPane = $('previewPane');
  const input = $('markdownInput');
  const rendered = $('rendered');
  const tocDrawer = $('tocDrawer');
  const tocList = $('tocList');
  const tocToggle = $('tocToggle');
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
  let mode = 'preview';
  let source = false;
  let tocOpen = false;
  let scrollSync = true;
  let splitRatio = 46;
  let renderTimer = null;
  let renderSequence = 0;
  let syncLock = false;
  let headingObserver = null;
  let dbPromise = null;
  const docQueue = [];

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
      tocOpen,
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
          if (typeof prefs.tocOpen === 'boolean') tocOpen = prefs.tocOpen;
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
    tocToggle.hidden = !active;
    sourceToggle.hidden = !active;
    copyRenderedBtn.hidden = !active;
    printButton.hidden = !active;
    pagelessPrintButton.hidden = !active;
    syncToggle.hidden = !active || mode !== 'split';
    splitResizer.hidden = !active || mode !== 'split';
    workspace.style.setProperty('--split-ratio', `${splitRatio}%`);
    splitResizer.setAttribute('aria-valuenow', String(Math.round(splitRatio)));
  }

  function applyTocState() {
    const showToc = !workspace.hidden && tocOpen;
    tocDrawer.hidden = !showToc;
    workspace.classList.toggle('has-toc', showToc);
    tocToggle.setAttribute('aria-expanded', String(tocOpen));
  }

  function setupHeadingObserver(headings) {
    if (headingObserver) headingObserver.disconnect();
    if (!headings.length) return;
    const links = new Map();
    const visible = new Set();
    tocList.querySelectorAll('.toc-link').forEach((el) => {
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

  function updateStatsDisplay(text) {
    const metaBar = $('docMetaBar');
    const stats = computeDocumentStats(text);
    $('fileName').textContent = currentFileName || 'Untitled Scratchpad';
    $('docStats').textContent = formatDocumentStats(stats);
    metaBar.hidden = !text.trim() && !currentFileName;
  }

  async function refresh() {
    const seq = ++renderSequence;
    try {
      currentText = mode === 'split' ? input.value : currentText;
      updateStatsDisplay(currentText);
      if (!currentText.trim()) {
        rendered.replaceChildren();
        $('sourceView').textContent = '';
        renderTocList(tocList, []);
        $('sourceView').hidden = !source;
        rendered.hidden = source;
        sourceToggle.textContent = source ? 'View rendered' : 'View source';
        return;
      }
      const { headings } = await renderMarkdownInto(rendered, currentText);
      if (seq !== renderSequence) return;
      $('sourceView').textContent = currentText;
      $('sourceView').hidden = !source;
      rendered.hidden = source;
      sourceToggle.textContent = source ? 'View rendered' : 'View source';
      renderTocList(tocList, headings, (event, item) => {
        event.preventDefault();
        const target = document.getElementById(item.id);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      setupHeadingObserver(headings);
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
    welcome.hidden = true;
    workspace.hidden = false;
    showMessage('');
    input.value = text;
    updateToolbarVisibility(true);
    applyTocState();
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
      const tocWidth = tocOpen ? 240 : 0;
      const avail = rect.width - tocWidth;
      if (avail <= 0) return;
      const offset = event.clientX - rect.left - tocWidth;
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

  $('homeLink').addEventListener('click', (event) => {
    event.preventDefault();
    welcome.hidden = false;
    workspace.hidden = true;
    docQueueBar.hidden = true;
    updateToolbarVisibility(false);
    applyTocState();
    showMessage('');
  });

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
      updateToolbarVisibility(true);
    }
    setMode('split');
    input.focus();
  });

  $('previewMode').addEventListener('click', () => setMode('preview'));
  $('splitMode').addEventListener('click', () => setMode('split'));

  tocToggle.addEventListener('click', () => {
    tocOpen = !tocOpen;
    applyTocState();
    savePrefs();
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
    rendered.replaceChildren();
    $('sourceView').textContent = '';
    renderTocList(tocList, []);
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

  setupSplitResizer();
  setupScrollSync();

  (async () => {
    await loadPrefs();
    syncToggle.setAttribute('aria-pressed', String(scrollSync));
    $('previewMode').classList.toggle('selected', mode === 'preview');
    $('splitMode').classList.toggle('selected', mode === 'split');
    workspace.classList.toggle('split-view', mode === 'split');
    $('splitEditor').hidden = mode !== 'split';
    await refreshRecentList();
  })();
})();
