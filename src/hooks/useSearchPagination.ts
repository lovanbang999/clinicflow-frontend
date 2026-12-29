import { useCallback, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useDebounce } from './useDebounce';

/** Search + page state for list screens. Changing the search returns to page 1. */
export function useSearchPagination(debounceMs = 500) {
  // The quick search opens a list with the name already filled in
  const asked = useSearchParams().get('search') ?? '';
  const [search, setSearchValue] = useState(asked);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, debounceMs);

  const resetPage = useCallback(() => setPage(1), []);

  const setSearch = useCallback((value: string) => {
    setSearchValue(value);
    setPage(1);
  }, []);

  return { search, debouncedSearch, setSearch, page, setPage, resetPage };
}
