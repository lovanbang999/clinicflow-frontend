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

/**
 * Puts the title before a doctor's name. Most names are saved with it already
 * ("BS. Lê Thị Bình"), some with a higher one ("ThS. BS. ..."), which stays.
 */
export function formatDoctorName(name: string | null | undefined, prefix: string): string {
  const trimmed = name?.trim();
  if (!trimmed) return '';
  const bare = trimmed.replace(/^(BS|Bác sĩ|Dr)\.?\s+/i, '');
  const hasHigherTitle = bare === trimmed && /^(GS|PGS|TS|ThS|BSCK|CK|Prof)[\s.]/i.test(trimmed);
  return hasHigherTitle ? trimmed : `${prefix} ${bare}`;
}

/** "Lịch hẹn" is found with "lich hen". */
export const withoutAccents = (text: string) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/gi, 'd').toLowerCase();

/** "Nội khoa" -> "noi-khoa". */
export const slugOf = (text: string) => withoutAccents(text).trim().replace(/[^a-z0-9]+/g, '-');
