import type { PaginationMeta } from '@/types';

export const DEFAULT_PAGE_SIZE = 10;

export const EMPTY_PAGINATION: PaginationMeta = {
  total: 0,
  page: 1,
  limit: DEFAULT_PAGE_SIZE,
  totalPages: 0,
};

/** 1-based positions of the first and last row on a page (both 0 when the list is empty). */
export function getPageRange(page: number, limit: number, total: number) {
  if (total <= 0) return { from: 0, to: 0 };
  return { from: (page - 1) * limit + 1, to: Math.min(page * limit, total) };
}
