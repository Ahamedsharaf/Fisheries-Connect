/* BlueNet Tamil overlay for the currently deployed Worker build.
 * It translates known interface text locally and preserves form values.
 */
(() => {
  if (window.__blueNetTamilLoaded) return;
  window.__blueNetTamilLoaded = true;
  const dictionary = __BLUE_TAMIL_DICTIONARY__;
  const folded = new Map(Object.entries(dictionary).map(([key, value]) => [key.toLocaleLowerCase('en'), value]));
  const textMemory = new WeakMap();
  const attrMemory = new WeakMap();
  const optionMemory = new WeakMap();
  let language = 'en';
  try { language = localStorage.getItem('fc-lang') || 'en'; } catch {}

  function translate(value) {
    if (typeof value !== 'string' || !value.trim()) return value;
    const leading = value.match(/^\s*/)[0];
    const trailing = value.match(/\s*$/)[0];
    const core = value.trim();
    let translated = dictionary[core] || folded.get(core.toLocaleLowerCase('en'));
    if (!translated) {
      const patterns = [
        [/^Rain rate\s+([\d.]+)\s*mm\/h$/i, 'மழை அளவு $1 மி.மீ/மணி'],
        [/^Model forecast for\s+(.+)$/i, '$1 க்கான வானிலை முன்னறிவிப்பு'],
        [/^Period\s+([\d.]+)\s*s$/i, 'அலை இடைவெளி $1 வினாடிகள்'],
        [/^From\s+(N|NE|E|SE|S|SW|W|NW)$/i, '$1 திசையிலிருந்து'],
        [/^\/\s*kg$/i, '/ கிலோ'],
        [/^([\d.,]+)\s*kg$/i, '$1 கிலோ'],
      ];
      for (const [pattern, replacement] of patterns) {
        if (pattern.test(core)) { translated = core.replace(pattern, replacement); break; }
      }
    }
    return translated ? leading + translated + trailing : value;
  }

  function excluded(el) {
    return !!el.closest('script, style, noscript, textarea, input, [contenteditable=""], [contenteditable="true"], .language, [translate="no"]');
  }
  function updateText(node) {
    const parent = node.parentElement;
    if (!parent || excluded(parent)) return;
    const previous = textMemory.get(node);
    const current = node.nodeValue;
    if (language !== 'ta') {
      if (previous && current === previous.translated) node.nodeValue = previous.original;
      textMemory.delete(node);
      return;
    }
    if (previous && current === previous.translated) return;
    const next = translate(current);
    if (next === current) { textMemory.delete(node); return; }
    const option = parent.closest('option');
    if (option && option.childNodes.length === 1) {
      const stored = optionMemory.get(option);
      if (!option.hasAttribute('value')) {
        option.setAttribute('value', current);
        optionMemory.set(option, current);
      } else if (stored !== undefined && option.getAttribute('value') === stored && stored !== current) {
        option.setAttribute('value', current);
        optionMemory.set(option, current);
      }
    }
    textMemory.set(node, { original: current, translated: next });
    node.nodeValue = next;
  }
  function updateAttributes(el) {
    if (excluded(el)) return;
    if (el.tagName === 'OPTION' && language !== 'ta') {
      const original = optionMemory.get(el);
      if (original !== undefined && el.getAttribute('value') === original) el.removeAttribute('value');
      optionMemory.delete(el);
    }
    let memory = attrMemory.get(el);
    for (const name of ['placeholder', 'title', 'aria-label', 'alt']) {
      if (!el.hasAttribute(name)) continue;
      const current = el.getAttribute(name);
      const previous = memory && memory[name];
      if (language !== 'ta') {
        if (previous && current === previous.translated) el.setAttribute(name, previous.original);
        if (previous) delete memory[name];
        continue;
      }
      if (previous && current === previous.translated) continue;
      const next = translate(current);
      if (next === current) { if (memory) delete memory[name]; continue; }
      if (!memory) { memory = {}; attrMemory.set(el, memory); }
      memory[name] = { original: current, translated: next };
      el.setAttribute(name, next);
    }
  }
  function scan(root) {
    if (root.nodeType === Node.TEXT_NODE) { updateText(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
    if (root.nodeType === Node.ELEMENT_NODE) {
      if (excluded(root)) return;
      updateAttributes(root);
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (node.nodeType === Node.ELEMENT_NODE && excluded(node)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.nodeType === Node.TEXT_NODE) updateText(node);
      else updateAttributes(node);
    }
  }
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') updateText(record.target);
      else if (record.type === 'attributes') updateAttributes(record.target);
      else for (const node of record.addedNodes) scan(node);
    }
    observer.takeRecords();
  });
  observer.observe(document.documentElement, {
    subtree: true, childList: true, characterData: true,
    attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label', 'alt']
  });
  document.addEventListener('change', event => {
    if (!(event.target instanceof HTMLSelectElement) || !event.target.matches('select.language')) return;
    language = event.target.value;
    document.documentElement.lang = language;
    queueMicrotask(() => { scan(document.documentElement); observer.takeRecords(); });
  }, true);
  document.documentElement.lang = language;
  scan(document.documentElement);
  observer.takeRecords();
})();
