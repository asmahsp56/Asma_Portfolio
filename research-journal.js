(function () {
  const manifestPath = 'journal-content/manifest.json';
  const isArticlePage = document.body.classList.contains('article-page');
  const categoriesFallback = [
    'Research Diaries',
    'AI Experiments',
    'Paper Reflections',
    'Lessons from Building',
    'Ideas & Hypotheses',
    'Learning Notes',
    'Future Perspectives'
  ];
  let manifest;
  let entries = [];
  let activeCategory = 'All';
  let searchTerm = '';

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function setText(selector, text, parent) {
    const node = (parent || document).querySelector(selector);
    if (node) node.textContent = text;
    return node;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character]);
  }

  function safeUrl(value) {
    const url = String(value || '').trim();
    return /^(https?:\/\/|mailto:|\/|\.\/|\.\.\/|#)/i.test(url) ? url : '';
  }

  function renderInline(source) {
    let text = escapeHtml(source);
    text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, label, href) => {
      const decodedHref = href.replace(/&amp;/g, '&');
      const destination = safeUrl(decodedHref);
      if (!destination) return label;
      const external = /^https?:\/\//i.test(destination);
      const attributes = external ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${escapeHtml(destination)}"${attributes}>${label}</a>`;
    });
    return text;
  }

  function highlightCode(source, language) {
    const lang = String(language || '').toLowerCase();
    let code = escapeHtml(source);
    const keywords = lang === 'python'
      ? 'and|as|assert|async|await|break|class|continue|def|elif|else|except|False|for|from|if|import|in|is|lambda|None|not|or|pass|raise|return|True|try|while|with|yield'
      : 'async|await|break|case|catch|class|const|continue|def|else|export|false|for|function|if|import|let|new|null|return|static|switch|this|throw|true|try|var|while';
    code = code.replace(/(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;|`[^`]*?`)/g, '<span class="code-string">$1</span>');
    code = code.replace(new RegExp(`\\b(${keywords})\\b`, 'g'), '<span class="code-keyword">$1</span>');
    code = code.replace(/\b\d+(?:\.\d+)?\b/g, '<span class="code-number">$&</span>');
    return `<pre class="journal-code"><span class="code-language">${escapeHtml(lang || 'code')}</span><code>${code}</code></pre>`;
  }

  function renderMarkdown(markdown) {
    const lines = String(markdown).replace(/\r/g, '').split('\n');
    const headings = [];
    const output = [];
    let paragraph = [];
    let listType = '';
    let listItems = [];
    let codeLanguage = '';
    let codeLines = [];
    let codeOpen = false;

    function flushParagraph() {
      if (!paragraph.length) return;
      output.push(`<p>${renderInline(paragraph.join(' '))}</p>`);
      paragraph = [];
    }

    function flushList() {
      if (!listItems.length) return;
      output.push(`<${listType}>${listItems.map((item) => `<li>${renderInline(item)}</li>`).join('')}</${listType}>`);
      listItems = [];
      listType = '';
    }

    function closeTextBlocks() {
      flushParagraph();
      flushList();
    }

    lines.forEach((line) => {
      const fence = line.match(/^```([\w+-]*)\s*$/);
      if (fence) {
        closeTextBlocks();
        if (codeOpen) {
          output.push(highlightCode(codeLines.join('\n'), codeLanguage));
          codeLines = [];
          codeLanguage = '';
          codeOpen = false;
        } else {
          codeOpen = true;
          codeLanguage = fence[1];
        }
        return;
      }

      if (codeOpen) {
        codeLines.push(line);
        return;
      }

      const heading = line.match(/^(#{1,3})\s+(.+?)\s*#*$/);
      const listItem = line.match(/^\s*([-*+]|\d+\.)\s+(.+)$/);
      const image = line.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/);
      const quote = line.match(/^>\s?(.*)$/);

      if (!line.trim()) {
        closeTextBlocks();
      } else if (heading) {
        closeTextBlocks();
        const level = Math.min(heading[1].length + 1, 4);
        const id = `article-section-${headings.length + 1}`;
        const label = heading[2].trim();
        headings.push({ id, label, level });
        output.push(`<h${level} id="${id}">${renderInline(label)}</h${level}>`);
      } else if (image) {
        closeTextBlocks();
        const src = safeUrl(image[2]);
        if (src) {
          output.push(`<figure class="journal-figure"><img src="${escapeHtml(src)}" alt="${escapeHtml(image[1])}" loading="lazy" decoding="async"><figcaption>${escapeHtml(image[1])}</figcaption></figure>`);
        }
      } else if (quote) {
        closeTextBlocks();
        output.push(`<blockquote>${renderInline(quote[1])}</blockquote>`);
      } else if (/^---+$/.test(line.trim())) {
        closeTextBlocks();
        output.push('<hr>');
      } else if (listItem) {
        flushParagraph();
        const nextType = /^\d/.test(listItem[1]) ? 'ol' : 'ul';
        if (listType && listType !== nextType) flushList();
        listType = nextType;
        listItems.push(listItem[2]);
      } else {
        flushList();
        paragraph.push(line.trim());
      }
    });

    if (codeOpen) output.push(highlightCode(codeLines.join('\n'), codeLanguage));
    closeTextBlocks();
    return { html: output.join('\n'), headings };
  }

  function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(`${dateString}T12:00:00`);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('en', { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
  }

  function readingMinutes(markdown) {
    const words = String(markdown).trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 220));
  }

  function entryUrl(entry) {
    return `research-article.html?slug=${encodeURIComponent(entry.slug)}`;
  }

  function statusLabel(entry) {
    return entry.status === 'published' ? 'PUBLISHED' : 'UNPUBLISHED DRAFT';
  }

  function makeTagList(tags) {
    const list = element('ul', 'journal-tags');
    tags.forEach((tag) => list.appendChild(element('li', '', tag)));
    return list;
  }

  function makeEntryCard(entry) {
    const article = element('article', 'journal-entry-card');
    const top = element('div', 'journal-entry-card-top');
    top.append(
      element('span', 'journal-category-label', entry.category),
      element('span', `journal-status ${entry.status === 'published' ? 'is-published' : ''}`, statusLabel(entry))
    );
    article.appendChild(top);

    if (entry.cover) {
      const imageUrl = safeUrl(entry.cover);
      if (imageUrl) {
        const image = element('img', 'journal-entry-cover');
        image.src = imageUrl;
        image.alt = entry.title;
        image.loading = 'lazy';
        image.decoding = 'async';
        article.appendChild(image);
      }
    }

    const title = element('h3');
    const link = element('a', '', entry.title);
    link.href = entryUrl(entry);
    title.appendChild(link);
    article.appendChild(title);
    article.appendChild(element('p', 'journal-entry-excerpt', entry.excerpt));

    const meta = element('div', 'journal-entry-meta');
    meta.appendChild(element('span', '', entry.publishedAt ? formatDate(entry.publishedAt) : 'No publication date'));
    if (entry.status === 'published' && entry.markdown) {
      meta.appendChild(element('span', '', `${readingMinutes(entry.markdown)} min read`));
    } else {
      meta.appendChild(element('span', '', 'Reading time pending'));
    }
    article.append(meta, makeTagList(entry.tags));
    const action = element('a', 'journal-card-link', entry.status === 'published' ? 'Read entry' : 'Open draft');
    action.href = link.href;
    action.appendChild(element('span', '', '↗'));
    article.appendChild(action);
    return article;
  }

  function renderFeatured(entry) {
    const target = document.getElementById('featured-entry-slot');
    if (!target || !entry) return;
    const feature = element('article', 'journal-feature');
    if (entry.cover) {
      const coverUrl = safeUrl(entry.cover);
      if (coverUrl) {
        const image = element('img', 'journal-feature-cover');
        image.src = coverUrl;
        image.alt = entry.title;
        image.loading = 'lazy';
        image.decoding = 'async';
        feature.appendChild(image);
      }
    }
    const content = element('div', 'journal-feature-content');
    content.appendChild(element('span', 'journal-feature-number', 'FEATURED DRAFT / NO. 01'));
    content.appendChild(element('span', 'journal-status', statusLabel(entry)));
    const title = element('h3');
    const link = element('a', '', entry.title);
    link.href = entryUrl(entry);
    title.appendChild(link);
    content.append(
      title,
      element('p', 'journal-feature-excerpt', entry.excerpt),
      makeTagList(entry.tags)
    );
    const action = element('a', 'journal-feature-link', 'Open this draft');
    action.href = link.href;
    action.appendChild(element('span', '', '↗'));
    content.appendChild(action);
    feature.appendChild(content);
    target.replaceChildren(feature);
  }

  function renderFilters() {
    const target = document.getElementById('journal-filters');
    if (!target) return;
    const categories = manifest.categories || categoriesFallback;
    const buttons = ['All', ...categories].map((category) => {
      const count = category === 'All' ? entries.length : entries.filter((entry) => entry.category === category).length;
      const button = element('button', `journal-filter${activeCategory === category ? ' is-active' : ''}`, `${category} · ${count}`);
      button.type = 'button';
      button.dataset.category = category;
      button.setAttribute('aria-pressed', String(activeCategory === category));
      button.addEventListener('click', () => {
        activeCategory = category;
        renderFilters();
        renderEntries();
      });
      return button;
    });
    target.replaceChildren(...buttons);
  }

  function entrySearchText(entry) {
    return [
      entry.title,
      entry.category,
      entry.excerpt,
      ...(entry.tags || []),
      entry.markdown || ''
    ].join(' ').toLocaleLowerCase();
  }

  function renderEntries() {
    const target = document.getElementById('journal-entries');
    if (!target) return;
    const normalizedQuery = searchTerm.trim().toLocaleLowerCase();
    const visibleEntries = entries.filter((entry) => {
      const matchesCategory = activeCategory === 'All' || entry.category === activeCategory;
      return matchesCategory && (!normalizedQuery || entrySearchText(entry).includes(normalizedQuery));
    });

    const status = document.getElementById('journal-results-status');
    if (status) {
      status.textContent = `${visibleEntries.length} ${visibleEntries.length === 1 ? 'entry' : 'entries'} shown${normalizedQuery ? ` for “${searchTerm.trim()}”` : ''}.`;
    }
    if (!visibleEntries.length) {
      target.replaceChildren(element('p', 'journal-empty-state', 'No notebook entries match this search. Try another topic or category.'));
      return;
    }
    target.replaceChildren(...visibleEntries.map(makeEntryCard));
  }

  function renderTimeline() {
    const target = document.getElementById('journal-timeline-content');
    if (!target) return;
    const published = entries
      .filter((entry) => entry.status === 'published' && entry.publishedAt)
      .sort((left, right) => right.publishedAt.localeCompare(left.publishedAt));

    if (!published.length) {
      const empty = element('div', 'journal-timeline-empty');
      empty.append(
        element('span', 'timeline-empty-mark', '—'),
        element('h3', '', 'The publication timeline is waiting for its first entry.'),
        element('p', '', 'All five current notebook ideas are unpublished drafts and have no publication dates. They will appear here when an entry is ready and dated.')
      );
      target.replaceChildren(empty);
      return;
    }

    const list = element('ol', 'journal-timeline-list');
    published.forEach((entry) => {
      const item = element('li');
      const link = element('a', '', entry.title);
      link.href = entryUrl(entry);
      item.append(
        element('time', '', formatDate(entry.publishedAt)),
        element('span', 'journal-category-label', entry.category),
        link
      );
      item.querySelector('time').dateTime = entry.publishedAt;
      list.appendChild(item);
    });
    target.replaceChildren(list);
  }

  function renderKnowledgeMap() {
    const target = document.getElementById('journal-graph');
    if (!target) return;

    const stage = element('div', 'journal-map-stage');
    const diagram = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    diagram.setAttribute('viewBox', '0 0 1000 440');
    diagram.setAttribute('class', 'journal-map-lines');
    diagram.setAttribute('aria-hidden', 'true');
    const center = { x: 500, y: 220 };
    const points = [
      { x: 130, y: 88 },
      { x: 500, y: 66 },
      { x: 870, y: 88 },
      { x: 260, y: 374 },
      { x: 740, y: 374 }
    ];
    points.forEach((point, index) => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      line.setAttribute('d', `M${center.x} ${center.y} Q${(center.x + point.x) / 2} ${point.y - (index % 2 ? 10 : 42)} ${point.x} ${point.y}`);
      line.setAttribute('class', `journal-map-line${index % 2 ? ' rose-line' : ''}`);
      diagram.appendChild(line);
    });
    stage.appendChild(diagram);
    stage.appendChild(element('div', 'journal-map-center', 'AI / VISION'));

    const positions = [[13, 20], [50, 16], [87, 20], [26, 85], [74, 85]];
    const nodes = element('div', 'journal-map-nodes');
    entries.forEach((entry, index) => {
      const anchor = element('a', 'journal-map-node');
      anchor.href = entryUrl(entry);
      anchor.style.left = `${positions[index % positions.length][0]}%`;
      anchor.style.top = `${positions[index % positions.length][1]}%`;
      anchor.append(
        element('span', 'map-node-dot', ''),
        element('span', 'map-node-title', entry.title),
        element('small', '', entry.category)
      );
      nodes.appendChild(anchor);
    });
    stage.appendChild(nodes);
    target.replaceChildren(stage);

    const topics = element('div', 'journal-map-topics');
    ['Computer Vision', 'YOLO', 'Smart Navigation', 'Industrial Defect Detection'].forEach((topic) => {
      const button = element('button', 'journal-map-topic', topic);
      button.type = 'button';
      button.addEventListener('click', () => {
        activeCategory = 'All';
        searchTerm = topic;
        const input = document.getElementById('journal-search');
        if (input) input.value = topic;
        renderFilters();
        renderEntries();
        document.getElementById('entry-grid')?.scrollIntoView({ behavior: 'smooth' });
      });
      topics.appendChild(button);
    });
    target.appendChild(topics);
  }

  function setupLandingPage() {
    const featured = entries.find((entry) => entry.slug === manifest.featuredSlug) || entries[0];
    renderFeatured(featured);
    renderFilters();
    renderEntries();
    renderTimeline();
    renderKnowledgeMap();
    setText('#journal-draft-count', String(entries.filter((entry) => entry.status === 'draft').length).padStart(2, '0'));
    setText('#journal-published-count', String(entries.filter((entry) => entry.status === 'published').length).padStart(2, '0'));

    const search = document.getElementById('journal-search');
    const clear = document.getElementById('journal-search-clear');
    search?.addEventListener('input', () => {
      searchTerm = search.value;
      if (clear) clear.hidden = !searchTerm;
      renderEntries();
    });
    clear?.addEventListener('click', () => {
      if (search) search.value = '';
      searchTerm = '';
      clear.hidden = true;
      renderEntries();
      search?.focus();
    });
  }

  function createToc(headings) {
    const target = element('nav', 'article-toc');
    target.setAttribute('aria-label', 'Table of contents');
    target.appendChild(element('span', 'article-toc-label', 'IN THIS NOTE'));
    const list = element('ol');
    headings.forEach((heading) => {
      const item = element('li', heading.level > 2 ? 'is-nested' : '');
      const link = element('a', '', heading.label);
      link.href = `#${heading.id}`;
      item.appendChild(link);
      list.appendChild(item);
    });
    target.appendChild(list);
    return target;
  }

  function updateSeo(entry) {
    document.title = entry.seoTitle || `${entry.title} | The Thinking Machine`;
    const description = entry.seoDescription || entry.excerpt;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = `${window.location.origin}${window.location.pathname}?slug=${encodeURIComponent(entry.slug)}`;
  }

  function relatedEntries(current) {
    return entries
      .filter((entry) => entry.slug !== current.slug)
      .map((entry) => {
        const sharedTags = (entry.tags || []).filter((tag) => (current.tags || []).includes(tag)).length;
        const sameCategory = entry.category === current.category ? 1 : 0;
        return { entry, score: sharedTags + sameCategory };
      })
      .sort((left, right) => right.score - left.score)
      .slice(0, 3)
      .map((item) => item.entry);
  }

  function renderArticle(entry) {
    const target = document.getElementById('article-root');
    if (!target) return;
    updateSeo(entry);

    const header = element('header', 'article-hero');
    const crumb = element('a', 'article-breadcrumb', 'THE THINKING MACHINE / NOTEBOOK');
    crumb.href = 'research-journal.html';
    header.appendChild(crumb);
    header.appendChild(element('span', 'journal-category-label', entry.category));
    header.appendChild(element('span', `journal-status${entry.status === 'published' ? ' is-published' : ''}`, statusLabel(entry)));
    header.appendChild(element('h1', '', entry.title));
    header.appendChild(element('p', 'article-intro', entry.excerpt));

    const metadata = element('div', 'article-meta');
    metadata.appendChild(element('span', '', entry.publishedAt ? formatDate(entry.publishedAt) : 'Unpublished draft · no publication date'));
    if (entry.status === 'published' && entry.markdown) {
      metadata.appendChild(element('span', '', `${readingMinutes(entry.markdown)} min read`));
    } else {
      metadata.appendChild(element('span', '', 'Reading time pending publication'));
    }
    if (entry.updatedAt) metadata.appendChild(element('span', '', `Updated ${formatDate(entry.updatedAt)}`));
    header.appendChild(metadata);

    if (entry.cover) {
      const coverUrl = safeUrl(entry.cover);
      if (coverUrl) {
        const figure = element('figure', 'article-cover');
        const image = element('img');
        image.src = coverUrl;
        image.alt = entry.title;
        image.loading = 'eager';
        image.decoding = 'async';
        figure.appendChild(image);
        header.appendChild(figure);
      }
    }

    const markdown = renderMarkdown(entry.markdown || '');
    const layout = element('div', 'article-layout');
    layout.appendChild(createToc(markdown.headings));
    const article = element('article', 'article-body');
    article.setAttribute('aria-label', entry.title);
    article.innerHTML = markdown.html;
    layout.appendChild(article);

    const footer = element('div', 'article-actions');
    const share = element('button', 'article-share', 'Share this note');
    share.type = 'button';
    share.setAttribute('aria-label', 'Share or copy a link to this journal entry');
    const shareStatus = element('span', 'article-share-status', '');
    shareStatus.setAttribute('role', 'status');
    share.addEventListener('click', async () => {
      const shareData = { title: entry.title, text: entry.excerpt, url: window.location.href };
      try {
        if (navigator.share) {
          await navigator.share(shareData);
          shareStatus.textContent = 'Share sheet opened.';
        } else if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(window.location.href);
          shareStatus.textContent = 'Entry link copied.';
        } else {
          shareStatus.textContent = 'Link sharing is unavailable in this browser.';
        }
      } catch (error) {
        if (error.name === 'AbortError') return;
        shareStatus.textContent = 'Could not share this entry. You can copy its URL from the address bar.';
        console.warn('Journal entry sharing failed.', error);
      }
    });
    footer.append(share, shareStatus);

    const related = element('section', 'article-related');
    related.appendChild(element('span', 'journal-section-kicker', 'CONNECTED NOTES'));
    related.appendChild(element('h2', '', 'Related notebook entries'));
    const relatedList = element('div', 'related-entry-list');
    relatedEntries(entry).forEach((relatedEntry) => {
      const link = element('a', 'related-entry-link');
      link.href = entryUrl(relatedEntry);
      link.append(
        element('span', 'journal-category-label', relatedEntry.category),
        element('strong', '', relatedEntry.title),
        element('small', '', statusLabel(relatedEntry))
      );
      relatedList.appendChild(link);
    });
    related.appendChild(relatedList);

    const currentIndex = entries.findIndex((item) => item.slug === entry.slug);
    const navigation = element('nav', 'article-adjacent', '');
    navigation.setAttribute('aria-label', 'Previous and next notebook entries');
    const previous = entries[currentIndex - 1];
    const next = entries[currentIndex + 1];
    if (previous) {
      const link = element('a', 'article-adjacent-link');
      link.href = entryUrl(previous);
      link.append(element('span', '', '← PREVIOUS DRAFT'), element('strong', '', previous.title));
      navigation.appendChild(link);
    } else {
      navigation.appendChild(element('span', 'article-adjacent-empty', 'FIRST NOTE'));
    }
    if (next) {
      const link = element('a', 'article-adjacent-link is-next');
      link.href = entryUrl(next);
      link.append(element('span', '', 'NEXT DRAFT →'), element('strong', '', next.title));
      navigation.appendChild(link);
    } else {
      navigation.appendChild(element('span', 'article-adjacent-empty is-next', 'LAST NOTE'));
    }

    target.replaceChildren(header, layout, footer, related, navigation);
    updateReadingProgress();
  }

  function renderNotFound(slug) {
    const target = document.getElementById('article-root');
    if (!target) return;
    const box = element('section', 'journal-not-found');
    box.append(
      element('span', 'journal-section-kicker', 'NOTE NOT FOUND'),
      element('h1', '', 'This entry is not in the notebook.'),
      element('p', '', `No journal entry matches “${slug}”. It may have been renamed or removed from the manifest.`)
    );
    const link = element('a', 'journal-primary-link', 'Return to the journal index');
    link.href = 'research-journal.html';
    box.appendChild(link);
    target.replaceChildren(box);
  }

  function updateReadingProgress() {
    const indicator = document.getElementById('reading-progress');
    if (!indicator) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
    indicator.style.width = `${progress}%`;
  }

  function setupTheme() {
    const allowed = ['dark', 'light'];
    let theme = 'dark';
    try {
      const stored = window.localStorage.getItem('thinking-machine-theme');
      if (allowed.includes(stored)) theme = stored;
    } catch (error) {
      console.warn('Journal theme preference could not be read; using the dark theme.', error);
    }
    document.body.dataset.theme = theme;
    const button = document.querySelector('[data-theme-toggle]');
    const label = document.querySelector('[data-theme-label]');
    if (!button) return;

    function updateButton() {
      const next = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
      button.setAttribute('aria-pressed', String(document.body.dataset.theme === 'light'));
      button.setAttribute('aria-label', `Switch to ${next} mode`);
      if (label) label.textContent = `${next[0].toUpperCase()}${next.slice(1)} mode`;
    }
    updateButton();
    button.addEventListener('click', () => {
      const nextTheme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
      document.body.dataset.theme = nextTheme;
      try {
        window.localStorage.setItem('thinking-machine-theme', nextTheme);
      } catch (error) {
        console.warn('Journal theme preference could not be saved.', error);
      }
      updateButton();
    });
  }

  async function loadMarkdown(entry) {
    const response = await fetch(entry.content);
    if (!response.ok) throw new Error(`Could not load ${entry.content}: HTTP ${response.status}`);
    return response.text();
  }

  function validateManifest(data) {
    if (!data || !Array.isArray(data.entries) || !Array.isArray(data.categories)) {
      throw new Error('The journal manifest is missing its entries or categories.');
    }
    const seen = new Set();
    data.entries.forEach((entry) => {
      if (!entry.slug || !/^[a-z0-9-]+$/.test(entry.slug) || seen.has(entry.slug)) {
        throw new Error(`Invalid or duplicate journal slug: ${entry.slug || '(empty)'}`);
      }
      if (!data.categories.includes(entry.category)) {
        throw new Error(`Unknown category for journal entry ${entry.slug}: ${entry.category}`);
      }
      if (!['draft', 'published'].includes(entry.status) || !entry.content) {
        throw new Error(`Invalid status or missing Markdown path for journal entry ${entry.slug}.`);
      }
      seen.add(entry.slug);
    });
  }

  async function initialize() {
    setupTheme();
    window.addEventListener('scroll', updateReadingProgress, { passive: true });
    window.addEventListener('resize', updateReadingProgress, { passive: true });

    try {
      const response = await fetch(manifestPath);
      if (!response.ok) throw new Error(`Journal manifest request failed: HTTP ${response.status}`);
      manifest = await response.json();
      validateManifest(manifest);
      entries = manifest.entries;
      const requestedSlug = new URLSearchParams(window.location.search).get('slug');

      if (isArticlePage) {
        const entry = manifest.entries.find((item) => item.slug === requestedSlug);
        if (!entry) {
          renderNotFound(requestedSlug || 'missing-slug');
          return;
        }
        entry.markdown = await loadMarkdown(entry);
        renderArticle(entry);
        return;
      }

      entries = await Promise.all(manifest.entries.map(async (entry) => ({
        ...entry,
        markdown: await loadMarkdown(entry)
      })));
      setupLandingPage();
    } catch (error) {
      console.error('The research journal could not be loaded.', error);
      const target = document.getElementById(isArticlePage ? 'article-root' : 'featured-entry-slot');
      if (target) {
        target.replaceChildren(element('p', 'journal-error', 'The journal could not load its content. Check the connection and try again.'));
      }
      const status = document.getElementById('journal-results-status');
      if (status) status.textContent = 'The journal index failed to load.';
    }
  }

  initialize();
})();
