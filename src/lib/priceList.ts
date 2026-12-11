export interface PriceListRow { section: string; name: string; price: string }

// Recognize an explicit final price. A number in an item name can be a size or model.
export function readPriceList(source: string, defaultSection: string): PriceListRow[] {
  let section = defaultSection;
  const rows: PriceListRow[] = [];
  for (const line of source.split(/\r?\n/).map(s => s.trim()).filter(Boolean)) {
    if (line.endsWith(':') && line.length <= 81 && line.length > 1) {
      section = line.slice(0, -1).trim();
      continue;
    }
    const match = /^(.+?)\s*(?:₹\s*|\s[-–—]\s+|\t+)(\d{1,8}(?:\.\d{1,2})?)$/u.exec(line);
    const exact = match && !/(?:₹|\b(?:from|onwards|starting|to)\b|\d\s*[-–—]\s*\d|\s-\s*\d|^[-+]?\d+(?:\.\d+)?$)/iu.test(match[1].trim());
    rows.push({ section, name: exact ? match[1].trim() : line, price: exact ? match[2] : '' });
  }
  return rows;
}
