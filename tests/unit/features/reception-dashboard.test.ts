import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { bookingsApi } from '@/features/booking/api/bookings';
import { useReceptionistDashboard } from '@/features/check-in/hooks/useReceptionistDashboard';

vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key, useLocale: () => 'vi' }));

beforeEach(() => vi.useFakeTimers({ now: new Date('2026-03-09T23:30:00Z') }));
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("requests today's bookings by clinic date before 07:00 in Vietnam", async () => {
  const getAll = vi.spyOn(bookingsApi, 'getAll').mockResolvedValue({ bookings: [] } as never);
  const { result } = renderHook(() => useReceptionistDashboard());

  await act(() => result.current.fetchUpcoming());

  expect(getAll).toHaveBeenCalledWith(expect.objectContaining({ date: '2026-03-10' }));
});
