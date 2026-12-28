import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps } from 'react';
import { expect, it, vi } from 'vitest';
import { ServiceTable } from '@/features/services/components/admin/ServiceTable';

vi.mock('next-intl', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next-intl')>()),
  useTranslations: () => (key: string) => key,
}));

const fetchCategories = vi.hoisted(() => vi.fn());
vi.mock('@/features/services/hooks/useAdminCategories', () => ({
  useAdminCategories: () => ({ categories: [], fetchCategories }),
}));

it('shows the total across all pages, not the rows on the current page', () => {
  const service = { id: 's1', name: 'Khám tổng quát', price: 150000, durationMinutes: 30, isActive: true };
  const props = {
    services: [service],
    isLoading: false,
    page: 1,
    totalPages: 3,
    total: 23,
    categories: [],
    filterActive: 'all',
    filterCategory: 'all',
    search: '',
    onPageChange: vi.fn(),
  } as unknown as ComponentProps<typeof ServiceTable>;

  render(
    <NextIntlClientProvider locale="vi" messages={{}}>
      <ServiceTable {...props} />
    </NextIntlClientProvider>,
  );

  expect(screen.getByText('23')).toBeInTheDocument();
});
