import { getClinicDateString } from './clinic-date';

/** Trigger a browser download for a blob and release its object URL. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** Download CSV text. A BOM is added so Excel reads Vietnamese characters correctly. */
export function downloadCsv(content: string, filename: string): void {
  const bom = '\uFEFF';
  const text = content.startsWith(bom) ? content : bom + content;
  downloadBlob(new Blob([text], { type: 'text/csv;charset=utf-8;' }), filename);
}

/** Serialize one CSV row, quoting every cell. */
export function toCsvRow(cells: readonly unknown[]): string {
  return cells.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',');
}

/** Clinic date as `yyyy-MM-dd`, used in export file names. */
export function getExportDateStamp(date = new Date()): string {
  return getClinicDateString(date);
}
