const templateRows = [
  ['section', 'name', 'description', 'price', 'image_url', 'in_stock', 'unit_label', 'is_bestseller', 'is_veg', 'variants'],
  ['Lipstick', 'Matte Red Lipstick', 'Long lasting matte lipstick', '249', '', 'true', 'pc', 'true', '', ''],
  ['Skincare', 'Aloe Vera Gel', 'Fresh aloe vera gel', '199', '', 'true', '200g', '', '', ''],
  ['Hair Care', 'Herbal Shampoo', 'Sulphate-free shampoo', '299', '', 'true', '', '', '', 'Small:299|Large:499'],
];

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function downloadTemplate() {
  const csv = templateRows.map((row) => row.map(csvEscape).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'storeupfront-catalog-import-template.csv';
  anchor.click();
  URL.revokeObjectURL(url);
}
