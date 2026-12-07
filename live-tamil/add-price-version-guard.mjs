// Incremental guard for clients still running an older checkout bundle.
export function addPriceVersionGuard(source, overlay) {
  function once(before, after, label) {
    const count = source.split(before).length - 1;
    if (count !== 1) throw new Error(`${label}: expected one anchor, found ${count}`);
    source = source.replace(before, () => after);
  }
  const cartGuard = '      assert(\n        new Set(p2.items.map((i) => i.id)).size === p2.items.length,';
  once(cartGuard, '      assert(p2.items.every((item) => item.preparation === "Whole") || b.priceVersion === "prep-20261207-v1", "Preparation prices changed. Refresh the page before ordering.");\n' + cartGuard, 'stale checkout guard');
  once("payment:'cash', key:requestKey", "payment:'cash', priceVersion:'prep-20261207-v1', key:requestKey", 'current preparation pricing');
  const start = source.indexOf('      updated += "\\n;/* BlueNet Tamil overlay');
  const end = source.indexOf('\n      const headers = new Headers(response.headers);', start);
  if (start < 0 || end <= start || source.indexOf('      updated += "\\n;/* BlueNet Tamil overlay', start + 1) !== -1) throw new Error('Tamil overlay anchor missing or duplicated');
  source = source.slice(0, start) + '      updated += ' + JSON.stringify('\n;' + overlay + '\n') + ';' + source.slice(end);
  const oldRevision = 'rev=tamil-orders-20261207';
  if (source.split(oldRevision).length - 1 !== 2) throw new Error('Unexpected script revision anchors');
  return source.replaceAll(oldRevision, 'rev=tamil-orders-guard-20261207');
}
