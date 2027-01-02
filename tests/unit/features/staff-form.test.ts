import { describe, expect, it } from 'vitest';
import en from '../../../messages/en/staff.json';
import vi from '../../../messages/vi/staff.json';
import { EMPTY_STAFF_FORM, suggestUsername, toStaffPayload, validateStaffForm } from '@/features/users/lib/staff-form';

const valid = { ...EMPTY_STAFF_FORM, fullName: 'Test', username: 'test.nv', email: 'a@b.vn', roles: ['CASHIER' as const] };

describe('staff form', () => {
  it('accepts a cashier without a certificate and a nurse only with one', () => {
    expect(validateStaffForm(valid)).toEqual({});
    expect(validateStaffForm({ ...valid, roles: ['CASHIER', 'NURSE'] })).toEqual({
      licenseNumber: 'licenseNumber',
      licenseIssuedAt: 'licenseIssuedAt',
    });
  });

  it('refuses a certificate from the future', () => {
    const values = { ...valid, roles: ['DOCTOR' as const], licenseNumber: '1', licenseIssuedAt: '2999-01-01' };
    expect(validateStaffForm(values)).toEqual({ licenseIssuedAt: 'licenseInFuture' });
  });

  it('has a message in both languages for every error', () => {
    const errors = validateStaffForm({ ...EMPTY_STAFF_FORM, phone: 'x', roles: [] });
    expect(Object.keys(errors)).toHaveLength(5);
    for (const key of [...Object.values(errors), 'licenseNumber', 'licenseIssuedAt', 'licenseInFuture']) {
      expect(vi.form.errors).toHaveProperty(key);
      expect(en.form.errors).toHaveProperty(key);
    }
  });

  it('leaves empty optional fields out', () => {
    expect(toStaffPayload(valid)).toMatchObject({ phone: undefined, licenseNumber: undefined });
  });
});

describe('the suggested username', () => {
  it('is the given name with the first letters of the rest', () => {
    expect(suggestUsername('Nguyễn Thị Hương', [])).toBe('huong.nt');
    expect(suggestUsername('ThS.BS. Đặng Lan', [])).toBe('lan.d');
    expect(suggestUsername('Madonna', [])).toBe('madonna');
    expect(suggestUsername('  ', [])).toBe('');
  });

  it('gets a number when somebody has it', () => {
    expect(suggestUsername('Nguyễn Thị Hương', ['huong.nt', 'huong.nt2'])).toBe('huong.nt3');
  });
});
