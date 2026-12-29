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
