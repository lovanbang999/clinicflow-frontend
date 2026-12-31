import { LICENSED_ROLES, type StaffRole } from '@/lib/auth/permissions';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { withoutAccents } from '@/lib/utils/helpers';
import type { AdminCreateUserDto, User } from '@/types';

export interface StaffFormValues {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  roles: StaffRole[];
  licenseNumber: string;
  licenseIssuedAt: string;
  /** Of a doctor, at the national prescription system. */
  prescriberCode: string;
}

/** Values are keys under `staff.form.errors`. */
export type StaffFormErrors = Partial<Record<keyof StaffFormValues, Exclude<keyof StaffFormValues, 'prescriberCode'> | 'licenseInFuture'>>;

export const EMPTY_STAFF_FORM: StaffFormValues = {
  fullName: '',
  username: '',
  email: '',
  phone: '',
  roles: [],
  licenseNumber: '',
  licenseIssuedAt: '',
  prescriberCode: '',
};

export const toStaffForm = (
  user: Pick<User, 'fullName' | 'email' | 'roles'> & {
    username?: string | null;
    phone?: string | null;
    licenseNumber?: string | null;
    licenseIssuedAt?: string | null;
    prescriberCode?: string | null;
  },
): StaffFormValues => ({
  fullName: user.fullName,
  username: user.username ?? '',
  email: user.email,
  phone: user.phone ?? '',
  roles: user.roles,
  licenseNumber: user.licenseNumber ?? '',
  licenseIssuedAt: user.licenseIssuedAt?.slice(0, 10) ?? '',
  prescriberCode: user.prescriberCode ?? '',
});

export const needsLicense = (roles: readonly StaffRole[]) =>
  roles.some((role) => LICENSED_ROLES.includes(role));

/** The same rules as the backend, so the answer comes next to the field. */
export function validateStaffForm(values: StaffFormValues): StaffFormErrors {
  const errors: StaffFormErrors = {};
  if (!values.fullName.trim()) errors.fullName = 'fullName';
  if (!/^[a-z0-9][a-z0-9._-]{2,49}$/i.test(values.username.trim())) {
    errors.username = 'username';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'email';
  if (values.phone.trim() && !/^(\+84|0)[0-9]{9,10}$/.test(values.phone.trim())) {
    errors.phone = 'phone';
  }
  if (values.roles.length === 0) errors.roles = 'roles';
  if (needsLicense(values.roles)) {
    if (!values.licenseNumber.trim()) errors.licenseNumber = 'licenseNumber';
    if (!values.licenseIssuedAt) errors.licenseIssuedAt = 'licenseIssuedAt';
    else if (values.licenseIssuedAt > getClinicDateString()) {
      errors.licenseIssuedAt = 'licenseInFuture';
    }
  }
  return errors;
}

export const toStaffPayload = (values: StaffFormValues): AdminCreateUserDto => ({
  fullName: values.fullName.trim(),
  username: values.username.trim(),
  email: values.email.trim(),
  phone: values.phone.trim() || undefined,
  roles: values.roles,
  licenseNumber: values.licenseNumber.trim() || undefined,
  licenseIssuedAt: values.licenseIssuedAt || undefined,
  // Empty takes it away
  prescriberCode: values.roles.includes('DOCTOR') ? values.prescriberCode.trim() : undefined,
});

const TITLES = /^((GS|PGS|TS|ThS|BSCK\S*|BS|DS|KTV|\S?D)\.\s*)+/i;

/** Given name, then the first letters of the rest: "Nguyen Thi Huong" is "huong.nt". A number follows when it is taken. */
export function suggestUsername(fullName: string, taken: readonly string[]): string {
  const words = withoutAccents(fullName.trim().replace(TITLES, ''))
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const given = words.pop();
  if (!given) return '';
  const base = words.length ? `${given}.${words.map(([letter]) => letter).join('')}` : given;
  let name = base;
  for (let number = 2; taken.includes(name); number += 1) name = `${base}${number}`;
  return name;
}
