const toIso = (year: string, month: string, day: string) =>
  `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;

const isReal = (iso: string) => {
  const date = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso);
};

/** `28/12/2026`, as people here write it in both languages. */
export const toTyped = (iso: string): string => iso.slice(0, 10).split('-').reverse().join('/');

/** What was typed as `yyyy-MM-dd`. Empty for half a date and for 31/02. Takes a pasted `2026-12-28` too. */
export function fromTyped(text: string): string {
  const parts = text.trim().split(/\D+/);
  if (parts.length !== 3) return '';
  const iso =
    parts[0].length === 4
      ? toIso(parts[0], parts[1], parts[2])
      : toIso(parts[2], parts[1], parts[0]);
  return /^[12]\d{3}-\d\d-\d\d$/.test(iso) && isReal(iso) ? iso : '';
}

/** Puts the slashes in while somebody types, once if they type them too, and leaves deleting alone. */
export function withSlashes(next: string, before: string): string {
  const text = next.replace(/[^\d/.-]/g, '').replace(/([/.-])[/.-]+/g, '$1');
  const isPastedIso = /^\d{4}-/.test(text);
  if (text.length <= before.length || isPastedIso) return text;
  return text.replace(/^(\d\d)(?=\d|$)/, '$1/').replace(/^(\d\d?\/\d\d)(?=\d|$)/, '$1/');
}
