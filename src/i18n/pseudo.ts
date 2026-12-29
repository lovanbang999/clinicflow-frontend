const ACCENTS: Record<string, string> = { a: 'á', e: 'é', i: 'î', o: 'ö', u: 'ü', c: 'ç', n: 'ñ' };

/** Lengthens the words and leaves `{variables}` and `<tags>` alone. */
export function pseudoText(text: string): string {
  let depth = 0;
  let isTag = false;
  let letters = 0;
  const changed = [...text]
    .map((char) => {
      if (char === '{') depth += 1;
      if (char === '<') isTag = true;
      const isWords = depth === 0 && !isTag;
      if (char === '}') depth -= 1;
      if (char === '>') isTag = false;
      if (!isWords) return char;
      letters += 1;
      return ACCENTS[char] ?? char;
    })
    .join('');
  // In word-sized pieces, because real text can break between words
  const padding = '~'.repeat(Math.ceil(letters * 0.4)).replace(/~{6}(?=~)/g, '$& ');
  return `[${changed}${padding}]`;
}

export function pseudoMessages<T>(messages: T): T {
  if (typeof messages === 'string') return pseudoText(messages) as T;
  if (Array.isArray(messages)) return messages.map(pseudoMessages) as T;
  if (messages && typeof messages === 'object') {
    return Object.fromEntries(
      Object.entries(messages).map(([key, value]) => [key, pseudoMessages(value)]),
    ) as T;
  }
  return messages;
}
