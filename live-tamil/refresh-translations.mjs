// Refresh the Tamil overlay while preserving the existing Worker behavior.
export function refreshTranslations(source, overlay) {
  const marker = '      updated += "\\n;/* BlueNet Tamil overlay';
  const start = source.indexOf(marker);
  const end = source.indexOf('\n      const headers = new Headers(response.headers);', start);
  if (start < 0 || end <= start || source.indexOf(marker, start + 1) !== -1) throw new Error('Tamil overlay anchor missing or duplicated');
  source = source.slice(0,start) + '      updated += ' + JSON.stringify('\n;' + overlay + '\n') + ';' + source.slice(end);
  const revision = 'rev=tamil-orders-guard-20261207';
  if (source.split(revision).length - 1 !== 2) throw new Error('Unexpected script revision anchors');
  return source.replaceAll(revision, 'rev=tamil-complete-20261207');
}
