import { describe, expect, it } from 'vitest';
import en from '../../../messages/en/staff.json';
import vi from '../../../messages/vi/staff.json';
import { AUDIT_ACTIONS } from '@/features/access/api/access';
import { numberOf } from '@/features/catalogue/utils';
import { changeOf, periodOf, shareOf } from '@/features/management/utils';
import { harmOf, timeLeft } from '@/features/safety/utils';

describe('the period of a report', () => {
  it('runs from the first to the last day', () => {
    expect(periodOf('WEEK', '2026-03-02')).toEqual({ from: '2026-02-24', to: '2026-03-02' });
    expect(periodOf('MONTH', '2026-03-02')).toEqual({ from: '2026-03-01', to: '2026-03-02' });
    expect(periodOf('YEAR', '2026-03-02')).toEqual({ from: '2026-01-01', to: '2026-03-02' });
  });

  it('crosses into the month and the year before', () => {
    expect(periodOf('YESTERDAY', '2027-01-01')).toEqual({ from: '2026-12-31', to: '2026-12-31' });
    expect(periodOf('LAST_MONTH', '2027-01-15')).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(periodOf('LAST_MONTH', '2028-03-31')).toEqual({ from: '2028-02-01', to: '2028-02-29' });
  });
});

it('compares only when there is something to compare with', () => {
  expect(changeOf(150, 100)).toBe(50);
  expect(changeOf(0, 100)).toBe(-100);
  expect(changeOf(150, 0)).toBeNull();
  expect(shareOf(1, 3)).toBe(33.3);
  expect(shareOf(1, 0)).toBeNull();
});

it('puts the nine levels of an incident in four groups', () => {
  expect([...'ABCDEFGHI'].map((level) => harmOf(level as 'A'))).toEqual([
    'none', 'light', 'light', 'light', 'medium', 'medium', 'severe', 'severe', 'severe',
  ]);
});

it('counts down to a deadline and past it', () => {
  const now = Date.parse('2026-12-30T10:00:00Z');
  expect(timeLeft('2026-12-30T13:59:30Z', now)).toMatchObject({ isOver: false, hours: 3, minutes: 59 });
  expect(timeLeft('2026-12-30T08:30:00Z', now)).toMatchObject({ isOver: true, hours: 1, minutes: 30 });
});

it('reads a number with a comma or a point', () => {
  expect(numberOf('3,5')).toBe(3.5);
  expect(numberOf(' 3.5 ')).toBe(3.5);
  expect(numberOf('')).toBeUndefined();
  expect(numberOf('abc')).toBeNaN();
});

it('has a text for every action in the access log', () => {
  for (const { accessLog } of [vi, en]) expect(Object.keys(accessLog.actions).sort()).toEqual([...AUDIT_ACTIONS].sort());
});
