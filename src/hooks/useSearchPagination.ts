import { useCallback, useState } from 'react';
import { useDebounce } from './useDebounce';

/** Search + page state for list screens. Changing the search returns to page 1. */
export function useSearchPagination(debounceMs = 500) {
  const [search, setSearchValue] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, debounceMs);

  const resetPage = useCallback(() => setPage(1), []);

  const setSearch = useCallback((value: string) => {
    setSearchValue(value);
    setPage(1);
  }, []);

  return { search, debouncedSearch, setSearch, page, setPage, resetPage };
}
