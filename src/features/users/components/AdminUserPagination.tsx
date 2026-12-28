'use client';

import { useTranslations } from 'next-intl';
import { PaginationValue, TablePagination } from '@/components/shared/TablePagination';
import { getPageRange } from '@/lib/utils/pagination';

interface AdminUserPaginationProps {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function AdminUserPagination({
  page,
  limit,
  totalItems,
  totalPages,
  onPageChange,
}: AdminUserPaginationProps) {
  const t = useTranslations('adminUsers');
  const { from, to } = getPageRange(page, limit, totalItems);
  const range = totalItems === 0 ? '0' : `${from}-${to}`;

  return (
    <TablePagination
      page={page}
      totalPages={totalPages}
      onPageChange={onPageChange}
      previousLabel={t('table.previous')}
      nextLabel={t('table.next')}
    >
      {t('table.showing')} <PaginationValue>{range}</PaginationValue> {t('table.of')}{' '}
      <PaginationValue>{totalItems}</PaginationValue> {t('table.users')}
    </TablePagination>
  );
}
