// Apply this patch only to the recovered live Worker version. The deployed
// static assets and resource bindings must be retained by the version upload.
export function patchWorker(source, overlay) {
  function once(before, after, label) {
    const count = source.split(before).length - 1;
    if (count !== 1) throw new Error(`${label}: expected one anchor, found ${count}`);
    source = source.replace(before, () => after);
  }

  const deliveryGuard = `      assert(
        p2.method === "pickup" || products[0].delivery,
        "Seller offers pickup only"
      );\n`;
  once(deliveryGuard, '', 'delivery backend');
  once('        assert(!(l.seller_id === blueSanaAccount && blueSanaFishId(l.id) && l.cleaning === 0) || item.preparation === "Whole", "Only whole fish is available for this catch");\n', '', 'whole-fish restriction');
  const oldCharge = 'l.preparation === "Whole" ? 0 : l.cleaning';
  if (source.split(oldCharge).length - 1 !== 3) throw new Error('Unexpected server preparation-charge anchors');
  source = source.replaceAll(oldCharge, 'l.preparation === "Whole" ? 0 : l.preparation === "Cut" ? 20000 : 10000');
  const cartGuard = '      assert(\n        new Set(p2.items.map((i) => i.id)).size === p2.items.length,';
  once(cartGuard, '      assert(p2.items.every((item) => item.preparation === "Whole") || b.priceVersion === "prep-20261207-v1", "Preparation prices changed. Refresh the page before ordering.");\n' + cartGuard, 'stale checkout guard');

  once('disabled:!seller?.delivery,', 'disabled:!seller,', 'delivery option');
  once('(0,S.useEffect)(()=>{if(Nt&&!Nt.delivery&&tt===`delivery`)nt(`pickup`)},[Nt?.id,Nt?.delivery,tt]);', '', 'delivery reset');
  once("className: 'home-sana-intro' }, 'Explore available seafood from Sainthamaruthu.'", "className: 'home-sana-intro' }, 'Explore seafood from local sellers.'", 'home market introduction');
  once('input.setCustomValidity(message);', 'input.setCustomValidity(window.__blueNetTranslate ? window.__blueNetTranslate(message) : message);', 'localized checkout errors');
  once("payment:'cash', key:requestKey", "payment:'cash', priceVersion:'prep-20261207-v1', key:requestKey", 'current preparation pricing');
  once('if (result) {\\n      setCart([]);', 'if (result) {\\n      window.__blueNetConfirmOrder?.(result);\\n      setCart([]);', 'order confirmation');

  // Translate the delivered frontend only after all of the existing live
  // modifications have been applied. Every price anchor must match; otherwise
  // fail closed instead of displaying totals that disagree with the server.
  const assetPatch = `
      {
        const changes = [
          ['blueWholeOnly=isSanaFishRecord(t)&&t.cleaning===0', 'blueWholeOnly=false'],
          ['t.preparation===\x60Whole\x60?0:t.p.cleaning', 't.preparation===\x60Whole\x60?0:t.preparation===\x60Cut\x60?20000:10000'],
          ['e.preparation===\x60Whole\x60?0:e.p.cleaning', 'e.preparation===\x60Whole\x60?0:e.preparation===\x60Cut\x60?20000:10000'],
          ['bluePrep===\x60Whole\x60?0:t.cleaning', 'bluePrep===\x60Whole\x60?0:bluePrep===\x60Cut\x60?20000:10000'],
          ['j(t.cleaning)+\x60 / kg, charged on ordered weight.\x60', 'j(bluePrep===\x60Cut\x60?20000:10000)+\x60 / kg, charged on ordered weight.\x60'],
          ['j(e.p.cleaning)+\x60/kg preparation\x60', 'j(e.preparation===\x60Cut\x60?20000:10000)+\x60/kg preparation\x60'],
          ['label:\x60Preparation charge / kg · LKR\x60,children:(0,A.jsx)(\x60input\x60,{name:\x60cleaning\x60,type:\x60number\x60', 'label:\x60Cleaning: LKR 100/kg; cutting: LKR 200/kg\x60,children:(0,A.jsx)(\x60input\x60,{name:\x60cleaning\x60,type:\x60hidden\x60'],
        ];
        for (const [before] of changes) if (updated.split(before).length !== 2) {
          console.error('BlueNet preparation-price anchor missing');
          return new Response('Temporarily unavailable. Please try again.', {status:503,headers:{'Cache-Control':'no-store'}});
        }
        for (const [before, after] of changes) updated = updated.replace(before, () => after);
        const start = updated.indexOf('function Rt(');
        const end = updated.indexOf('function ', start + 12);
        if (start < 0 || end <= start) return new Response('Temporarily unavailable. Please try again.', {status:503,headers:{'Cache-Control':'no-store'}});
        let card = updated.slice(start,end);
        const old = 'className:\x60eyebrow\x60,children:e.district';
        if (card.split(old).length !== 2) return new Response('Temporarily unavailable. Please try again.', {status:503,headers:{'Cache-Control':'no-store'}});
        card = card.replace(old, 'className:\x60eyebrow\x60,children:e.seller||e.district');
        updated = updated.slice(0,start) + card + updated.slice(end);
      }
`;
  const start = source.indexOf('      updated += "\\n;/* BlueNet Tamil overlay');
  const end = source.indexOf('\n      const headers = new Headers(response.headers);', start);
  if (start < 0 || end <= start || source.indexOf('      updated += "\\n;/* BlueNet Tamil overlay', start + 1) !== -1) throw new Error('Tamil overlay anchor missing or duplicated');
  source = source.slice(0, start) + assetPatch + '      updated += ' + JSON.stringify('\n;' + overlay + '\n') + ';' + source.slice(end);

  const rewriter = 'return new HTMLRewriter().on("script[src=';
  if (source.split(rewriter).length - 1 !== 2) throw new Error('Unexpected HTML rewriter anchors');
  source = source.replaceAll(rewriter, 'return new HTMLRewriter().on("html",{element(el){el.setAttribute("translate","no")}}).on("head",{element(el){el.prepend(\'<meta name="google" content="notranslate">\',{html:true})}}).on("script[src=');
  const oldRevision = 'rev=tamil-20261207';
  if (source.split(oldRevision).length - 1 !== 2) throw new Error('Unexpected script revision anchors');
  return source.replaceAll(oldRevision, 'rev=tamil-orders-20261207');
}
