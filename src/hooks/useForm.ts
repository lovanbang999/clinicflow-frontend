import { useCallback, useState } from 'react';

/** The values of one form, and a way to change some of them. */
export function useForm<T extends object>(initial: T | (() => T)) {
  const [form, setForm] = useState<T>(initial);
  const set = useCallback((change: Partial<T>) => setForm((now) => ({ ...now, ...change })), []);
  return [form, set] as const;
}
