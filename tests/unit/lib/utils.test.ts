import { afterEach, describe, expect, it, vi } from 'vitest';
import { toggleInSet } from '@/lib/utils/collections';
import { downloadCsv, getExportDateStamp, toCsvRow } from '@/lib/utils/download';
import {
  formatCompactCurrency,
  formatCurrency,
  formatLocaleCurrency,
  formatNumber,
} from '@/lib/utils/formatters';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { getInitials, getLeadingInitials } from '@/lib/utils/helpers';
import { getPageRange } from '@/lib/utils/pagination';

const normalizeSpaces = (value: string) => value.replace(/\u00a0/g, ' ');

describe('formatters', () => {
  it('formats VND amounts given as numbers or numeric strings', () => {
    expect(normalizeSpaces(formatCurrency(1250000))).toBe('1.250.000 ₫');
    expect(formatCurrency('1250000')).toBe(formatCurrency(1250000));
  });

  it('formats numbers and currency for the active locale', () => {
    expect(formatNumber(1250000)).toBe('1.250.000');
    expect(formatNumber(1250000, 'en')).toBe('1,250,000');
    expect(formatLocaleCurrency(350000, 'en')).toBe('₫350,000');
    expect(formatLocaleCurrency(1500, 'vi')).toBe(formatCurrency(1500));
  });

  it.each([
    [500, '500 ₫'],
    [2500, '3K ₫'],
    [1_500_000, '1.5M ₫'],
    [2_000_000_000, '2.0B ₫'],
  ])('shortens %d to %s', (amount, expected) => {
    expect(formatCompactCurrency(amount)).toBe(expected);
  });
});

describe('getClinicDateString', () => {
  it('uses the Vietnamese calendar date, not the UTC one', () => {
    expect(getClinicDateString(new Date('2026-03-09T16:59:59Z'))).toBe('2026-03-09');
    expect(getClinicDateString(new Date('2026-03-09T17:00:00Z'))).toBe('2026-03-10');
  });
});

describe('initials', () => {
  it('uses the first and last word, or the first two words', () => {
    expect(getInitials('Nguyễn Văn An')).toBe('NA');
    expect(getLeadingInitials('Nguyễn Văn An')).toBe('NV');
    expect(getLeadingInitials('  An ')).toBe('A');
  });
});

describe('getPageRange', () => {
  it('handles empty, full and partial pages', () => {
    expect(getPageRange(1, 10, 0)).toEqual({ from: 0, to: 0 });
    expect(getPageRange(2, 10, 45)).toEqual({ from: 11, to: 20 });
    expect(getPageRange(5, 10, 45)).toEqual({ from: 41, to: 45 });
  });
});

describe('toggleInSet', () => {
  it('adds and removes without mutating the input', () => {
    const original = new Set(['a']);
    expect([...toggleInSet(original, 'b')]).toEqual(['a', 'b']);
    expect([...toggleInSet(original, 'a')]).toEqual([]);
    expect([...original]).toEqual(['a']);
  });
});

describe('downloads', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('escapes quotes in CSV cells', () => {
    expect(toCsvRow(['a "b"', 1, ''])).toBe('"a ""b""","1",""');
  });

  it('builds a date stamp', () => {
    expect(getExportDateStamp(new Date('2026-01-02T10:00:00Z'))).toBe('2026-01-02');
  });

  it('adds exactly one BOM and releases the object URL', async () => {
    const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:test');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL }));
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    downloadCsv('a', 'a.csv');
    downloadCsv('\uFEFFa', 'b.csv');

    const sizes = createObjectURL.mock.calls.map(([blob]) => blob.size);
    expect(sizes).toEqual([4, 4]); // 3-byte BOM + 1 character
    expect(revokeObjectURL).toHaveBeenCalledTimes(2);
    expect(document.querySelector('a')).toBeNull();
  });
});
