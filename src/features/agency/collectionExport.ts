import { readCollectionHistory } from '@/data/agency';

export async function exportCollections() {
  const { history:collections, names:shops } = await readCollectionHistory();
  const cell = (s: string) => '"' + (/^[=+@\-\t\r]/.test(s) ? "'" : '') + s.replaceAll('"', '""') + '"';
  const names = new Map(shops.map((s) => [s.id, s.name]));
  const rows = [
    ['Shop', 'Amount INR', 'Reference', 'Recorded at'],
    ...collections.map((c) => [
      names.get(c.business_id) ?? c.business_id,
      String(c.amount),
      c.reference,
      c.recorded_at,
    ]),
  ];
  const url = URL.createObjectURL(
    new Blob([rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = 'storeupfront-collections.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
