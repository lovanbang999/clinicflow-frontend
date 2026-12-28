/** Compares a measured value with a range such as "4.0 – 10.0". Undefined when either has no number. */
export function evaluateValue(
  value: string | number | null | undefined,
  reference: string | null | undefined,
): 'low' | 'high' | 'normal' | undefined {
  const measured = parseFloat(String(value ?? ''));
  const limits = reference?.match(/\d*\.?\d+/g);
  if (isNaN(measured) || !limits || limits.length < 2) return undefined;

  if (measured < parseFloat(limits[0])) return 'low';
  if (measured > parseFloat(limits[1])) return 'high';
  return 'normal';
}
