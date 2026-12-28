import { act, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { expect, it, vi } from 'vitest';
import workspace from '../../../messages/vi/doctor/workspace.json';
import type { Invoice } from '@/features/billing/api/billing';
import { PrintableInvoice } from '@/features/billing/components/PrintableInvoice';
import { withBrand } from '@/i18n/brand';
import { BRAND_NAME } from '@/lib/seo/site';

const getClinicProfile = vi.hoisted(() => vi.fn());
vi.mock('@/features/settings/api/settings', () => ({ settingsApi: { getClinicProfile } }));

const invoice = {
  id: 'abcdefgh-1', invoiceNumber: 'INV-1', createdAt: '2026-12-28T03:00:00Z', status: 'PAID', items: [],
} as unknown as Invoice;

const show = () =>
  render(
    <NextIntlClientProvider locale="vi" messages={withBrand({ doctorWorkspace: workspace })}>
      <PrintableInvoice invoice={invoice} />
    </NextIntlClientProvider>,
  );

it('prints the brand name until a clinic profile exists, then the profile', async () => {
  getClinicProfile.mockRejectedValueOnce(new Error('offline'));
  const first = show();
  expect(await screen.findByRole('heading', { level: 1, hidden: true })).toHaveTextContent(BRAND_NAME);
  first.unmount();

  getClinicProfile.mockResolvedValue({ name: 'Công ty TNHH Hạt Giống', phone: '0900 111 222' });
  show();
  await act(async () => {});
  expect(await screen.findByRole('heading', { level: 1, hidden: true })).toHaveTextContent('Công ty TNHH Hạt Giống');
  expect(screen.getAllByText(/0900 111 222/).length).toBeGreaterThan(0);
});
