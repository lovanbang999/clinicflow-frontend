import { describe, expect, it } from 'vitest';
import { hasPaymentDue } from '@/features/billing/utils/payment-due';
import { evaluateValue } from '@/features/lab/utils/evaluate-value';
import { resultSummary } from '@/features/lab/utils/result-summary';
import { getQueueTab } from '@/features/queue/utils/queue-tab';
import { formatDoctorName } from '@/lib/utils/helpers';
import { calcAge } from '@/lib/utils/patient.utils';

describe('calcAge', () => {
  it('counts completed years only', () => {
    const now = new Date(2026, 11, 28);
    expect(calcAge('1990-12-28', now)).toBe(36);
    expect(calcAge('1990-12-29', now)).toBe(35);
    expect(calcAge('2026-05-01', now)).toBe(0);
  });

  it('gives no age when the date of birth is missing or wrong', () => {
    expect(calcAge(null)).toBeNull();
    expect(calcAge('not a date')).toBeNull();
  });
});

describe('formatDoctorName', () => {
  it('shows the title once, in the chosen language', () => {
    expect(formatDoctorName('BS. Lê Thị Bình', 'BS.')).toBe('BS. Lê Thị Bình');
    expect(formatDoctorName('BS. Lê Thị Bình', 'Dr.')).toBe('Dr. Lê Thị Bình');
    expect(formatDoctorName('Lê Thị Bình', 'BS.')).toBe('BS. Lê Thị Bình');
  });

  it('keeps a higher title and accepts an empty name', () => {
    expect(formatDoctorName('ThS. BS. Lê Thị Bình', 'BS.')).toBe('ThS. BS. Lê Thị Bình');
    expect(formatDoctorName(undefined, 'BS.')).toBe('');
  });
});

describe('evaluateValue', () => {
  it('compares a value with its range, limits included', () => {
    expect(evaluateValue('3.9', '4.0 – 10.0')).toBe('low');
    expect(evaluateValue('4.0', '4.0 – 10.0')).toBe('normal');
    expect(evaluateValue(10.1, '4.0 – 10.0')).toBe('high');
  });

  it('gives no answer without a number or a full range', () => {
    expect(evaluateValue('', '4.0 – 10.0')).toBeUndefined();
    expect(evaluateValue('5', undefined)).toBeUndefined();
  });
});

describe('hasPaymentDue', () => {
  it('includes ordered tests that have no invoice yet', () => {
    expect(hasPaymentDue({ pendingAmount: 0, unbilledOrderCount: 1 })).toBe(true);
    expect(hasPaymentDue({ pendingAmount: 200000, unbilledOrderCount: 0 })).toBe(true);
    expect(hasPaymentDue({ pendingAmount: 0, unbilledOrderCount: 0 })).toBe(false);
  });
});

describe('resultSummary', () => {
  it('never shows raw structured data', () => {
    expect(resultSummary('{"results":[],"conclusion":"Normal"}')).toBe('Normal');
    expect(resultSummary('{"results":[]}')).toBe('');
    expect(resultSummary('No fracture')).toBe('No fracture');
  });
});

describe('getQueueTab', () => {
  const tab = (status: string, visitStep?: string) =>
    getQueueTab({ booking: { status, medicalRecord: visitStep ? { visitStep } : null } } as never);

  it('keeps a patient in the exam until tests are ordered', () => {
    expect(tab('IN_PROGRESS')).toBe('IN_EXAM');
    expect(tab('IN_PROGRESS', 'SYMPTOMS_TAKEN')).toBe('IN_EXAM');
    expect(tab('IN_PROGRESS', 'SERVICES_ORDERED')).toBe('WAITING_RESULTS');
    expect(tab('AWAITING_RESULTS', 'AWAITING_RESULTS')).toBe('WAITING_RESULTS');
    expect(tab('IN_PROGRESS', 'PRESCRIBED')).toBe('IN_EXAM');
    expect(tab('CHECKED_IN')).toBe('CHECKED_IN');
  });
});
