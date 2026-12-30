import { describe, expect, it } from 'vitest';
import { notificationHref } from '@/features/notifications/utils/notification-href';
import { patientUser, staffUser } from '../../fixtures/users';

const open = (code: string, metadata: Record<string, unknown>, ...roles: Parameters<typeof staffUser>) =>
  notificationHref({ code, metadata }, staffUser(...roles));

describe('where a notification leads', () => {
  it('opens the exact patient or visit', () => {
    expect(open('RESULT_CRITICAL', { visitId: 'v1' }, 'DOCTOR')).toBe('/staff/consult/v1');
    expect(open('RESULT_ESCALATED', { visitId: 'v1' }, 'CLINICAL_LEAD')).toBe('/staff/record/v1');
    expect(open('DISCOUNT_APPROVED', { visitId: 'v1' }, 'CASHIER')).toBe('/staff/cashier?visit=v1');
  });

  it('sends one message to the desk of whoever reads it', () => {
    expect(open('PRESCRIPTION_NEW', { visitId: 'v1' }, 'PHARMACIST')).toBe('/staff/pharmacy?visit=v1');
    expect(open('PRESCRIPTION_NEW', { visitId: 'v1' }, 'CASHIER')).toBe('/staff/cashier?visit=v1');
  });

  it('takes the clinical lead to what waits for them', () => {
    expect(open('DISEASE_DUE', {}, 'CLINICAL_LEAD')).toBe('/staff/report');
    expect(open('INCIDENT_SEVERE', {}, 'CLINICAL_LEAD')).toBe('/staff/incidents');
    expect(open('EMERGENCY_OPENED_LEAD', {}, 'CLINICAL_LEAD')).toBe('/staff/review');
    expect(open('DISCOUNT_REQUESTED', {}, 'OWNER')).toBe('/staff/overview');
  });

  it('never leads to a closed page', () => {
    expect(open('MEDICINE_RECALLED', { batchId: 'b1' }, 'CLINICAL_LEAD')).toBeNull();
    expect(open('RESULT_CRITICAL', { visitId: 'v1' }, 'RECEPTIONIST')).toBeNull();
    expect(notificationHref({ code: 'REQUEST_NEW', metadata: {} }, patientUser)).toBeNull();
  });

  it('copes with old notifications that say nothing', () => {
    expect(open('RESULTS_READY_DOCTOR', { bookingId: 'b1' }, 'DOCTOR')).toBe('/staff/doctor');
    expect(notificationHref({ code: null }, staffUser('DOCTOR'))).toBeNull();
  });
});
