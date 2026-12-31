/** One line for lists: the conclusion of a structured result, or the text itself. */
export function resultSummary(text: string | null | undefined): string {
  if (!text?.trim().startsWith('{')) return text?.trim() ?? '';
  try {
    const parsed = JSON.parse(text) as Record<string, unknown>;
    const summary = parsed.conclusion || parsed.generalComment;
    return typeof summary === 'string' ? summary : '';
  } catch {
    return text;
  }
}

/** What somebody wrote themselves: the text without the lines that only repeat the measured values. */
export function wordsBeside(
  text: string | null | undefined,
  values: readonly { value: number | string }[] | null | undefined,
): string {
  const numbers = new Set(values?.map(({ value }) => Number(value)));
  return resultSummary(text)
    .split('\n')
    .filter((line) => {
      const measured = /^[^:]+: (-?[\d.]+)( \S+)?$/.exec(line.trim());
      return !measured || !numbers.has(Number(measured[1]));
    })
    .join('\n')
    .trim();
}
