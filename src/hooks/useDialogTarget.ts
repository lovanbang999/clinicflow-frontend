import { useCallback, useState } from 'react';

/**
 * State for a dialog or drawer that acts on one record.
 * `close` keeps the target so content stays visible during the exit animation;
 * use `reset` to drop it as well.
 */
export function useDialogTarget<T>() {
  const [target, setTarget] = useState<T | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback((value: T) => {
    setTarget(value);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => setIsOpen(false), []);

  const reset = useCallback(() => {
    setIsOpen(false);
    setTarget(null);
  }, []);

  return { target, isOpen, open, close, reset, setIsOpen };
}
