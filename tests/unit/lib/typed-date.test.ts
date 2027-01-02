import { expect, it } from 'vitest';
import { fromTyped, toTyped, withSlashes } from '@/lib/utils/typed-date';

it('reads the day first, and a pasted ISO date', () => {
  expect(fromTyped('28/12/2026')).toBe('2026-12-28');
  expect(fromTyped('1.2.2026')).toBe('2026-02-01');
  expect(fromTyped('2026-12-28')).toBe('2026-12-28');
  expect(toTyped('2026-12-28')).toBe('28/12/2026');
  expect(toTyped('')).toBe('');
});

it.each(['', '28/12', '28/12/20', '31/02/2026', '29/02/2026', '12/28/2026', '28/12/0026'])(
  '%s is no day',
  (text) => expect(fromTyped(text)).toBe(''),
);

it('puts the slashes in, but not while deleting', () => {
  const typed = [...'28122026'].reduce((before, digit) => withSlashes(before + digit, before), '');
  expect(typed).toBe('28/12/2026');
  expect(withSlashes('28122026', '')).toBe('28/12/2026');
  const type = (text: string, start = '') =>
    [...text].reduce((before, key) => withSlashes(before + key, before), start);
  expect(type('28/12/2026')).toBe('28/12/2026');
  expect(type('28-12-2026')).toBe('28/12/2026');
  expect(type('1/2/2026')).toBe('1/2/2026');
  expect(type('2026', '28/12')).toBe('28/12/2026');
  expect(withSlashes('2026-12-28', '')).toBe('2026-12-28');
  expect(withSlashes('28/12', '28/12/')).toBe('28/12');
  expect(withSlashes('28/a', '28/')).toBe('28/');
});
