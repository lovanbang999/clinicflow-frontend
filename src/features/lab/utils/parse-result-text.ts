/**
 * Reads a saved result back into form fields. Older results can be plain text,
 * which goes into the notes field instead.
 */
export function parseResultText<T extends object>(
  text: string,
  defaults: T,
  notesField: keyof T
): T {
  if (!text) return defaults;

  try {
    const data: unknown = JSON.parse(text);
    if (data !== null && typeof data === 'object' && !Array.isArray(data)) return data as T;
  } catch {
    // Plain text
  }

  // Default measurements would look like recorded ones next to a real result.
  return { ...withoutNumbers(defaults), [notesField]: text };
}

function withoutNumbers<T extends object>(fields: T): T {
  return Object.fromEntries(
    Object.entries(fields).map(([key, value]) => {
      if (typeof value === 'number') return [key, undefined];
      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        return [key, withoutNumbers(value)];
      }
      return [key, value];
    })
  ) as T;
}
