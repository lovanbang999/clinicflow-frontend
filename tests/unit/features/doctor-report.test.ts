import { describe, expect, it } from 'vitest';
import { hoursToShow, shadeOf } from '@/features/analytics/utils/arrivals';
import { partOf, signed } from '@/features/analytics/utils/doctor-report';

describe('the statistics of a doctor', () => {
  it('compares only when there was something before', () => {
    expect(signed(0, 0)).toBeNull();
    expect(signed(20, 5)).toBe('+20%');
    expect(signed(-50, 2)).toBe('-50%');
    expect(signed(0, 3)).toBe('0%');
  });

  it('has no part of nothing', () => {
    expect(partOf(0, 0)).toBe(0);
    expect(partOf(1, 4)).toBe(0.25);
  });

  it('shows an arrival outside the usual hours too', () => {
    const matrix = Array.from({ length: 24 }, () => Array<number>(7).fill(0));
    expect(hoursToShow(matrix)).toEqual([7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]);
    matrix[20][3] = 1;
    expect(hoursToShow(matrix).at(-1)).toBe(20);
  });

  it('makes busier hours darker', () => {
    expect([0, 1, 2, 4, 8].map((count) => shadeOf(count, 8))).toEqual([0, 1, 2, 3, 3]);
  });
});
