import { useCallback, useState } from 'react';
import { toggleInSet } from '@/lib/utils/collections';

/** State for multi-select filters: a set of values with toggle and clear. */
export function useToggleSet<T>() {
  const [values, setValues] = useState<Set<T>>(() => new Set());

  const toggle = useCallback((value: T) => setValues((prev) => toggleInSet(prev, value)), []);
  const clear = useCallback(() => setValues(new Set()), []);

  return { values, toggle, clear };
}
