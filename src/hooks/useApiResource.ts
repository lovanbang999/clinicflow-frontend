import { useCallback, useState } from 'react';
import { useApiHandler, type ApiActionOptions } from './useApiHandler';

/**
 * On-demand state for a single resource such as dashboard statistics.
 * `fetcher` and `options` must be stable: define them at module level.
 */
export function useApiResource<T>(
  fetcher: () => Promise<T>,
  options?: Pick<ApiActionOptions<T>, 'errorFallbackMsg' | 'showErrorToast'>,
) {
  const [data, setData] = useState<T | null>(null);
  const { execute, isLoading } = useApiHandler();

  const fetchData = useCallback(async () => {
    const result = await execute(fetcher, options);
    if (result) setData(result);
  }, [execute, fetcher, options]);

  return { data, isLoading, fetchData };
}
