import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDialogTarget } from '@/hooks/useDialogTarget';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useSearchPagination } from '@/hooks/useSearchPagination';
import { useToggleSet } from '@/hooks/useToggleSet';

const { toastError, translate } = vi.hoisted(() => ({
  toastError: vi.fn(),
  translate: Object.assign((key: string) => key, { has: () => true }),
}));
vi.mock('sonner', () => ({ toast: { error: toastError, success: vi.fn() } }));
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams() }));
vi.mock('next-intl', () => ({ useTranslations: () => translate }));

beforeEach(() => toastError.mockClear());

describe('useSearchPagination', () => {
  it('returns to page 1 and debounces when the search changes', async () => {
    const { result } = renderHook(() => useSearchPagination(20));
    act(() => result.current.setPage(3));
    act(() => result.current.setSearch('an'));

    expect(result.current).toMatchObject({ page: 1, search: 'an', debouncedSearch: '' });
    await waitFor(() => expect(result.current.debouncedSearch).toBe('an'));
  });
});

describe('useToggleSet', () => {
  it('toggles and clears values', () => {
    const { result } = renderHook(() => useToggleSet<string>());
    act(() => result.current.toggle('a'));
    act(() => result.current.toggle('b'));
    act(() => result.current.toggle('a'));
    expect([...result.current.values]).toEqual(['b']);
    act(() => result.current.clear());
    expect(result.current.values.size).toBe(0);
  });
});

describe('useDialogTarget', () => {
  it('keeps the target on close and drops it on reset', () => {
    const { result } = renderHook(() => useDialogTarget<string>());
    act(() => result.current.open('id-1'));
    expect(result.current).toMatchObject({ target: 'id-1', isOpen: true });
    act(() => result.current.close());
    expect(result.current).toMatchObject({ target: 'id-1', isOpen: false });
    act(() => result.current.reset());
    expect(result.current.target).toBeNull();
  });
});

describe('usePaginatedList', () => {
  it('stores the items and pagination', async () => {
    const pagination = { total: 11, page: 2, limit: 10, totalPages: 2 };
    const fetcher = vi.fn(async (filters: { page: number }) => ({ items: [filters.page], pagination }));
    const { result } = renderHook(() => usePaginatedList(fetcher, 'loadError'));

    await act(() => result.current.fetchList({ page: 2 }));
    expect(result.current).toMatchObject({ items: [2], pagination, isLoading: false });
  });

  it('shows a toast, rethrows and keeps the previous items on failure', async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error('down'));
    const { result } = renderHook(() => usePaginatedList(fetcher, 'loadError'));

    await act(async () => {
      await expect(result.current.fetchList({})).rejects.toThrow('down');
    });
    expect(toastError).toHaveBeenCalledOnce();
    expect(result.current.items).toEqual([]);
  });
});
