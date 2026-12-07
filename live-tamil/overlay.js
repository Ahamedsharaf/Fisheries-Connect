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
      const names = {
        Mon:'திங்கள்', Tue:'செவ்வாய்', Wed:'புதன்', Thu:'வியாழன்', Fri:'வெள்ளி', Sat:'சனி', Sun:'ஞாயிறு',
        Jan:'ஜனவரி', Feb:'பிப்ரவரி', Mar:'மார்ச்', Apr:'ஏப்ரல்', May:'மே', Jun:'ஜூன்',
        Jul:'ஜூலை', Aug:'ஆகஸ்ட்', Sep:'செப்டம்பர்', Oct:'ஒக்டோபர்', Nov:'நவம்பர்', Dec:'டிசம்பர்',
        January:'ஜனவரி', February:'பிப்ரவரி', March:'மார்ச்', April:'ஏப்ரல்', June:'ஜூன்', July:'ஜூலை',
        August:'ஆகஸ்ட்', September:'செப்டம்பர்', October:'ஒக்டோபர்', November:'நவம்பர்', December:'டிசம்பர்',
      };
      const tamilDate = text => text.replace(/\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun|January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, part => names[part] || part);
      if (/^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun),\s*(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}$/i.test(core) || /^\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}$/i.test(core)) translated = tamilDate(core);
      const patterns = [
        [/^Rain rate\s+([\d.]+)\s*mm\/h$/i, 'மழை அளவு $1 மி.மீ/மணி'],
        [/^Model forecast for\s+(.+)$/i, '$1 க்கான வானிலை முன்னறிவிப்பு'],
        [/^Period\s+([\d.]+)\s*s$/i, 'அலை இடைவெளி $1 வினாடிகள்'],
        [/^Sampled rain peak\s+([\d.]+)\s*mm\/h$/i, 'கணிக்கப்பட்ட அதிகபட்ச மழை $1 மி.மீ/மணி'],
        [/^Waves up to\s+([\d.]+)\s*m$/i, 'அலை உயரம் $1 மீட்டர் வரை'],
        [/^Offshore model\s*·\s*about\s+([\d.]+)\s*km away$/i, 'கடல் மாதிரித் தரவு · சுமார் $1 கி.மீ. தொலைவில்'],
        [/^Forecast for\s+([\d:]+)\s*·\s*Sri Lanka$/i, '$1 மணிக்கான முன்னறிவிப்பு · இலங்கை'],
        [/^Preparation:\s*LKR\s*([\d,.]+)\s*\/\s*kg,\s*charged on ordered weight\.$/i, 'தயாரிப்புக் கட்டணம்: ரூ. $1 / கிலோ. தேர்ந்தெடுத்த எடைக்கு ஏற்ப கணக்கிடப்படும்.'],
        [/^\+\s*LKR\s*([\d,.]+)\s*\/\s*kg\s*preparation$/i, '+ ரூ. $1 / கிலோ தயாரிப்புக் கட்டணம்'],
        [/^LKR\s*([\d,.]+)(?:\s*\/\s*kg)?$/i, (match, amount) => 'ரூ. ' + amount + (/\/\s*kg/i.test(match) ? ' / கிலோ' : '')],
        [/^\/\s*kg$/i, '/ கிலோ'],
        [/^([\d.,]+)\s*kg$/i, '$1 கிலோ'],
        [/^([\d.,]+)\s*km\/h$/i, '$1 கி.மீ/மணி'],
        [/^([\d.,]+)\s*mm\/h$/i, '$1 மி.மீ/மணி'],
        [/^([\d.,]+)\s*m$/i, '$1 மீட்டர்'],
        [/^([\d.,]+)\s*s$/i, '$1 வினாடிகள்'],
        [/^([\d.,]+)\s*hPa$/i, '$1 ஹெக்டோபாஸ்கல்'],
        [/^(\d+)\s+out of\s+(\d+)\s+stars$/i, '$2 நட்சத்திரங்களில் $1'],
        [/^Karaitivu\s*-\s*(\d+)$/i, 'காரைதீவு - $1'],
      ];
      for (const [pattern, replacement] of patterns) {
        if (!translated && pattern.test(core)) { translated = core.replace(pattern, replacement); break; }
      }
      if (!translated && /^From\s+(N|NE|E|SE|S|SW|W|NW)$/i.test(core)) {
        const directions = {N:'வடக்கு',NE:'வடகிழக்கு',E:'கிழக்கு',SE:'தென்கிழக்கு',S:'தெற்கு',SW:'தென்மேற்கு',W:'மேற்கு',NW:'வடமேற்கு'};
        translated = directions[core.slice(5).toUpperCase()] + ' திசையிலிருந்து';
      }
      if (!translated && /^View approximate location for\s+/i.test(core)) {
        const place = core.replace(/^View approximate location for\s+/i, '');
        translated = (dictionary[place] || place.replace(/^Karaitivu/i, 'காரைதீவு')) + ' பகுதியின் தோராயமான இருப்பிடத்தைப் பார்க்க';
      }
      if (!translated && /^(?:LANKANEWZ\s*·\s*)\d/i.test(core)) translated = tamilDate(core);
      if (!translated && /^·\s*Retrieved\s+.+\(Sri Lanka\)$/i.test(core)) translated = '· பெற்ற நேரம் ' + tamilDate(core.replace(/^·\s*Retrieved\s+/i, '').replace(/\(Sri Lanka\)$/i, '(இலங்கை)'));
      if (!translated && /^CBSL retail reference from other markets\s*·/i.test(core)) translated = tamilDate(core.replace(/^CBSL retail reference from other markets/i, 'மத்திய வங்கியின் பிற சந்தைச் சில்லறைக் குறிப்பு விலை').replace(/LKR\s*\/\s*kg/i, 'ரூ. / கிலோ'));
      if (!translated && /^(.+)\s*·$/.test(core)) {
        const part = core.replace(/\s*·$/, '').trim();
        if (dictionary[part]) translated = dictionary[part] + ' ·';
      }
    }
    return translated ? leading + translated + trailing : value;
  }

  function excluded(el) {
    return !!el.closest('script, style, noscript, textarea, input, [contenteditable=""], [contenteditable="true"], .language, [translate="no"]:not(html)');
  }
  window.__blueNetTranslate = value => language === 'ta' ? translate(value) : value;
  window.__blueNetConfirmOrder = result => {
    const prior = document.getElementById('bluenet-order-confirmation');
    if (prior) prior.remove();
    const box = document.createElement('div');
    box.id = 'bluenet-order-confirmation';
    box.setAttribute('role', 'status');
    box.style.cssText = 'position:fixed;z-index:2147483000;top:20px;left:50%;transform:translateX(-50%);width:min(420px,calc(100% - 32px));box-sizing:border-box;padding:18px 48px 18px 20px;border:1px solid #93d6b1;border-radius:14px;background:#e8f8ee;color:#164d2e;box-shadow:0 12px 35px rgba(0,0,0,.16);font-family:inherit;line-height:1.45';
    const heading = document.createElement('strong');
    heading.style.cssText = 'display:block;font-size:1rem;margin-bottom:4px';
    heading.textContent = language === 'ta' ? 'கொள்வனவுக் கோரிக்கை அனுப்பப்பட்டது' : 'Order placed';
    const detail = document.createElement('span');
    detail.style.cssText = 'display:block;font-size:.9rem';
    detail.textContent = language === 'ta' ? 'விற்பனையாளரின் உறுதிப்படுத்தலுக்காகக் காத்திருக்கிறது.' : 'Waiting for the seller to confirm your order.';
    box.append(heading, detail);
    if (Number.isFinite(result?.total)) {
      const total = document.createElement('strong');
      total.style.cssText = 'display:block;margin-top:7px';
      total.textContent = (language === 'ta' ? 'மொத்தம்: ரூ. ' : 'Total: LKR ') + (result.total / 100).toLocaleString('en-LK', {maximumFractionDigits:2});
      box.append(total);
    }
    const close = document.createElement('button');
    close.type = 'button'; close.textContent = '×';
    close.setAttribute('aria-label', language === 'ta' ? 'மூடு' : 'Close');
    close.style.cssText = 'position:absolute;right:12px;top:8px;border:0;background:transparent;color:#164d2e;font-size:1.5rem;cursor:pointer';
    close.addEventListener('click', () => box.remove());
    box.append(close); document.body.append(box);
    window.setTimeout(() => box.remove(), 10000);
  };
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
