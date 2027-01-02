import { useCallback, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useErrorText } from './useErrorText';

type ApiTranslator = ReturnType<typeof useTranslations<'common.api'>>;

export interface ApiActionOptions<T> {
  /** A key of `common.api`, or a text that is already translated. */
  onSuccessMsg?: string;
  /** What could not be done. The reason follows below it. */
  errorFallbackMsg?: string;
  showSuccessToast?: boolean;
  showErrorToast?: boolean;
  onSuccess?: (data: T) => void;
  /** Without this the error is thrown again. */
  onError?: (error: Error) => void;
}

const asText = (t: ApiTranslator, message: string) => {
  const key = message as Parameters<ApiTranslator>[0];
  return /^\w+$/.test(message) && t.has(key) ? t(key) : message;
};

/** Runs API calls with a loading state, and says how they went. */
export function useApiHandler() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const { errorText } = useErrorText();
  const t = useTranslations('common.api');

  const execute = useCallback(
    async <T,>(action: () => Promise<T>, options: ApiActionOptions<T> = {}): Promise<T | undefined> => {
      try {
        // Callers may be effects, where the state must not change right away
        void Promise.resolve().then(() => {
          setError(null);
          setIsLoading(true);
        });
        const result = await action();
        if (options.showSuccessToast !== false && options.onSuccessMsg) {
          toast.success(asText(t, options.onSuccessMsg));
        }
        options.onSuccess?.(result);
        return result;
      } catch (caught) {
        const failure = caught as Error;
        setError(failure);
        if (options.showErrorToast !== false) {
          const reason = errorText(failure);
          if (options.errorFallbackMsg) {
            toast.error(asText(t, options.errorFallbackMsg), { description: reason });
          } else toast.error(reason);
        }
        if (!options.onError) throw failure;
        options.onError(failure);
      } finally {
        setIsLoading(false);
      }
    },
    [errorText, t],
  );

  return { execute, isLoading, error };
}
