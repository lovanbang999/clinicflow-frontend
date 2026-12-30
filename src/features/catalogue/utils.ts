/** A number as people type it, with a comma or a point. Undefined when empty, NaN when it is not one. */
export const numberOf = (text: string): number | undefined =>
  text.trim() === '' ? undefined : Number(text.trim().replace(',', '.'));
