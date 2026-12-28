import { useCallback, useState } from 'react';
import type { PaginatedResult, PaginationMeta } from '@/types';
import { EMPTY_PAGINATION } from '@/lib/utils/pagination';
import { useApiHandler } from './useApiHandler';

/**
 * Paginated list state with loading and error toasts.
 * `fetcher` must be stable: define it at module level or memoize it.
 * `execute` is exposed so mutations can share the list's loading state.
 */
export function usePaginatedList<TItem, TFilters>(
  fetcher: (filters: TFilters) => Promise<PaginatedResult<TItem>>,
  errorFallbackMsg: string,
) {
  const [items, setItems] = useState<TItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION);
  const { execute, isLoading } = useApiHandler();

  const fetchList = useCallback(
    async (filters: TFilters) => {
      const result = await execute(() => fetcher(filters), { errorFallbackMsg });
      if (result) {
        setItems(result.items);
        setPagination(result.pagination);
      }
    },
    [execute, fetcher, errorFallbackMsg],
  );

  return { items, pagination, isLoading, fetchList, execute };
}
