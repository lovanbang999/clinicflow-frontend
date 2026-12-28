/** First letters of the first and last word, e.g. "Nguyễn Văn An" -> "NA". */
export const getInitials = (name: string) => {
  const words = name.split(' ').filter(Boolean);
  if (words.length >= 3) {
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
  }
  return words.map((n) => n[0]).join('').substring(0, 2).toUpperCase();
};

/** First letters of the first two words, e.g. "Nguyễn Văn An" -> "NV". */
export const getLeadingInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
