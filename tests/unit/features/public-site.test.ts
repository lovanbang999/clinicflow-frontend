import { describe, expect, it } from 'vitest';
import { groupOf, type WorkingDay } from '@/features/public-site/api/site';
import { hoursLines, isOpenOn } from '@/features/public-site/utils/hours';
import { bookingLink, phoneLink } from '@/features/public-site/utils/links';

const day = (dayOfWeek: WorkingDay['dayOfWeek'], startTime = '08:00', endTime = '17:00') => ({
  dayOfWeek,
  startTime,
  endTime,
});

describe('hoursLines', () => {
  it('puts days in a row with the same hours on one line', () => {
    const days = [day('TUESDAY'), day('MONDAY'), day('WEDNESDAY'), day('SATURDAY', '08:00', '12:00')];
    expect(hoursLines(days)).toEqual([
      { first: 'MONDAY', last: 'WEDNESDAY', from: '08:00', to: '17:00' },
      { first: 'SATURDAY', last: 'SATURDAY', from: '08:00', to: '12:00' },
    ]);
  });

  it('starts a new line after a day off, and keeps two shifts of one day apart', () => {
    const days = [day('MONDAY', '08:00', '11:30'), day('MONDAY', '13:00'), day('WEDNESDAY', '13:00')];
    expect(hoursLines(days).map(({ first, last, from }) => [first, last, from])).toEqual([
      ['MONDAY', 'MONDAY', '08:00'],
      ['MONDAY', 'MONDAY', '13:00'],
      ['WEDNESDAY', 'WEDNESDAY', '13:00'],
    ]);
  });
});

it('links to the booking page, with a time when there is one', () => {
  expect(bookingLink('d1')).toBe('/patient/book?doctorId=d1');
  expect(bookingLink('d1', { date: '2027-01-02', startTime: '08:30' })).toBe(
    '/patient/book?doctorId=d1&date=2027-01-02&time=08%3A30',
  );
  expect(phoneLink('028 0000 0000')).toBe('tel:02800000000');
});

it('groups the price list', () => {
  const category = (type: string) => ({ category: { type }, isProcedure: false }) as never;
  expect(groupOf(category('LAB'))).toBe('lab');
  expect(groupOf(category('SPECIALIST'))).toBe('consultation');
  expect(groupOf({ ...(category('LAB') as object), isProcedure: true } as never)).toBe('procedure');
});

describe('isOpenOn', () => {
  const monToSat = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'] as const;

  it.each([
    ['2027-01-02T05:00:00Z', true], // Saturday noon in Vietnam
    ['2027-01-02T18:00:00Z', false], // Already Sunday there, still Saturday in UTC
    ['2027-01-03T18:00:00Z', true], // Already Monday there
  ])('looks at the day in Vietnam: %s', (now, isOpen) => {
    expect(isOpenOn(monToSat, new Date(now))).toBe(isOpen);
  });
});
