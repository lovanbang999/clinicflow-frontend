import { describe, expect, it } from 'vitest';
import { createFormats } from '@/lib/format';

const vi = createFormats('vi');
const en = createFormats('en');
// Half past midnight in the clinic, still the day before in UTC
const NIGHT = '2026-12-27T17:30:00Z';

describe('createFormats', () => {
  it('writes the clinic day, first the day and then the month', () => {
    expect(vi.date(NIGHT)).toBe('28/12/2026');
    expect(en.date(NIGHT)).toBe('28 Dec 2026');
    expect(vi.dateTime(NIGHT)).toBe('00:30, 28/12/2026');
    expect(vi.dayMonth(NIGHT)).toBe('28/12');
  });

  it('starts a month heading with a capital letter', () => {
    expect(vi.monthYear(NIGHT)).toBe('Tháng 12 năm 2026');
    expect(en.monthYear(NIGHT)).toBe('December 2026');
    expect(vi.monthYear('nonsense')).toBe('');
  });

  it('writes nothing for a date that is not one', () => {
    expect(vi.date('nonsense')).toBe('');
    expect(vi.dateTime('nonsense')).toBe('');
  });

  it('always writes money in dong', () => {
    expect(vi.money('1250000')).toBe('1.250.000\u00a0đ');
    expect(en.money(1250000)).toBe('1,250,000\u00a0đ');
  });

  it('says how long ago, and the date after a week', () => {
    const now = '2026-12-28T10:00:00Z';
    expect(en.ago('2026-12-28T09:55:00Z', now)).toBe('5 minutes ago');
    expect(en.ago('2026-12-28T09:59:50Z', now)).toBe('now');
    expect(en.ago('2026-12-01T09:00:00Z', now)).toBe('01 Dec 2026');
  });
});
