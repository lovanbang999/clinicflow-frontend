const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u0111/g, 'd')
    .replace(/\u0110/g, 'D')
    .toLowerCase();

/** Every word that was typed is somewhere in the text, with or without accents. */
export function matchesText(text: string, query: string): boolean {
  const target = plain(text);
  return plain(query)
    .split(/\s+/)
    .every((word) => target.includes(word));
}
