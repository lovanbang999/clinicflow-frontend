import { describe, expect, it } from 'vitest';
import type { PatientHistoryItem } from '@/features/medical-records/types/history.types';
import {
  filterVisits,
  formatVisitDate,
  getVisitLabResults,
  groupVisitsByMonth,
} from '@/features/medical-records/utils/visit-history.utils';

const visit = (id: string, overrides: Partial<PatientHistoryItem> = {}): PatientHistoryItem => ({
  id,
  createdAt: '2026-03-10T09:30:00',
  visitStep: 'COMPLETED',
  ...overrides,
});

const visits = [
  visit('done', { diagnosisName: 'Viêm họng' }),
  visit('waiting', {
    visitStep: 'EXAMINING',
    createdAt: '2026-02-01T08:00:00',
    booking: { status: 'IN_PROGRESS', doctor: { fullName: 'Trần Bình' } },
  }),
  visit('cancelled', { visitStep: 'WAITING', booking: { status: 'CANCELLED' } }),
];
const ids = (items: PatientHistoryItem[]) => items.map((item) => item.id);

describe('visit history helpers', () => {
  it('filters by status and search term', () => {
    expect(ids(filterVisits(visits, 'ALL', ' '))).toEqual(['done', 'waiting', 'cancelled']);
    expect(ids(filterVisits(visits, 'COMPLETED', ''))).toEqual(['done']);
    expect(ids(filterVisits(visits, 'PENDING', ''))).toEqual(['waiting']);
    expect(ids(filterVisits(visits, 'CANCELLED', ''))).toEqual(['cancelled']);
    expect(ids(filterVisits(visits, 'ALL', 'trần'))).toEqual(['waiting']);
    expect(ids(filterVisits(visits, 'ALL', 'viêm'))).toEqual(['done']);
  });

  it('groups by localized month and skips invalid dates', () => {
    const groups = groupVisitsByMonth([...visits, visit('bad', { createdAt: 'x' })], 'vi');
    expect(Object.keys(groups)).toEqual(['Tháng 3 · 2026', 'Tháng 2 · 2026']);
    expect(ids(groups['Tháng 3 · 2026'])).toEqual(['done', 'cancelled']);
  });

  it('prefers lab orders over service orders', () => {
    const serviceOrders = [{ id: 's', status: 'PAID', service: { name: 'X-quang' } }];
    const labOrders = [
      { id: 'l', status: 'COMPLETED', testName: 'Máu', service: { id: '1', name: 'XN' }, result: { id: 'r', isAbnormal: true } },
    ];
    expect(getVisitLabResults(visit('a', { visitServiceOrders: serviceOrders, labOrders }))).toMatchObject([
      { id: 'l', testName: 'Máu', isAbnormal: true },
    ]);
    expect(getVisitLabResults(visit('b', { visitServiceOrders: serviceOrders }))).toMatchObject([
      { id: 's', testName: 'X-quang', isAbnormal: false },
    ]);
    expect(getVisitLabResults(visit('c'))).toEqual([]);
  });

  it('formats dates with a placeholder for missing values', () => {
    expect(formatVisitDate('2026-03-10T09:30:00', 'vi')).toBe('10/03/2026 · 09:30');
    expect(formatVisitDate(undefined, 'vi')).toBe('—');
    expect(formatVisitDate('x', 'en')).toBe('—');
  });
});
