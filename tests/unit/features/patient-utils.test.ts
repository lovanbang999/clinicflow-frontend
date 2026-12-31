import { describe, expect, it } from 'vitest';
import { wordsBeside } from '@/features/lab/utils/result-summary';
import type { BookableDoctor } from '@/features/patient-area/api/types';
import { doctorsFor, isChild, longestFast } from '@/features/patient-area/utils/bookable';
import { papersOf } from '@/features/patient-area/utils/papers';
import { isPhone, phoneText, plainPhone, shortName } from '@/features/patient-area/utils/person';

describe('wordsBeside', () => {
  const values = [{ value: 6.9 }, { value: '71' }];

  it('drops the lines that only repeat a measured value', () => {
    expect(wordsBeside('Glucose: 6.9 mmol/L\nCreatinin: 71', values)).toBe('');
  });

  it('keeps what the doctor wrote, and numbers that were not measured', () => {
    expect(wordsBeside('Glucose: 6.9 mmol/L\nCần kiểm tra lại', values)).toBe('Cần kiểm tra lại');
    expect(wordsBeside('Ure: 5.1 mmol/L', values)).toBe('Ure: 5.1 mmol/L');
    expect(wordsBeside(null, undefined)).toBe('');
  });
});

describe('phone numbers', () => {
  it('reads the same number however it is written', () => {
    for (const text of ['0912000029', '+84 912 000 029', '0912.000.029']) {
      expect(plainPhone(text)).toBe('0912000029');
      expect(isPhone(text)).toBe(true);
    }
    expect(phoneText('0912000029')).toBe('0912 000 029');
  });

  it('refuses a number that is too short', () => {
    expect(isPhone('091200002')).toBe(false);
    expect(isPhone('')).toBe(false);
  });
});

describe('booking', () => {
  const doctor = (id: string, specialty: string) =>
    ({ id, doctorProfile: { specialties: [specialty] } }) as unknown as BookableDoctor;
  const doctors = [doctor('adults', 'Tim mạch'), doctor('children', 'Nhi khoa')];

  it('puts doctors for children first for a child only', () => {
    expect(doctorsFor(doctors, 8).map(({ id }) => id)).toEqual(['children', 'adults']);
    expect(doctorsFor(doctors, 38).map(({ id }) => id)).toEqual(['adults', 'children']);
    expect(isChild(16)).toBe(false);
    expect(isChild(null)).toBe(false);
  });

  it('follows the longest fast of all services', () => {
    expect(longestFast([{ fastingHours: 8 }, { fastingHours: 12 }, { fastingHours: 0 }])).toBe(12);
    expect(longestFast([])).toBe(0);
  });
});

it('calls somebody by the last two words of a name', () => {
  expect(shortName('Trần Minh Khôi')).toBe('Minh Khôi');
});

it('offers papers only when the record is signed', () => {
  expect(papersOf({ record: null, prescription: null })).toEqual([]);
});
