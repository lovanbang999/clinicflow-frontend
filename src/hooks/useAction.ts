import { useCallback, useRef } from 'react';
import { announceNews } from '@/lib/utils/news';
import { useApiHandler } from './useApiHandler';

interface ActionOptions<T> {
  /** Shown when it worked. Already translated. */
  done?: string;
  then?: (result: T) => void;
  /** The reason is on screen already. */
  onError?: (error: Error) => void;
  /** The caller shows the error itself. */
  isQuiet?: boolean;
}

const ignore = () => {};

/** One button, one request: a second press while it runs does nothing. */
export function useAction() {
  const { execute, isLoading } = useApiHandler();
  const isRunning = useRef(false);

  const run = useCallback(
    async <T,>(action: () => Promise<T>, options: ActionOptions<T> = {}): Promise<void> => {
      if (isRunning.current) return;
      isRunning.current = true;
      await execute(action, {
        onSuccessMsg: options.done,
        showErrorToast: !options.isQuiet,
        onSuccess: (result) => {
          options.then?.(result);
          announceNews();
        },
        onError: options.onError ?? ignore,
      });
      isRunning.current = false;
    },
    [execute],
  );

  return { run, isBusy: isLoading };
}
