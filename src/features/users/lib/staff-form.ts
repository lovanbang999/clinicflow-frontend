import { LICENSED_ROLES, type StaffRole } from '@/lib/auth/permissions';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import type { AdminCreateUserDto, User } from '@/types';

export interface StaffFormValues {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  roles: StaffRole[];
  licenseNumber: string;
  licenseIssuedAt: string;
}

/** Values are keys under `staff.form.errors`. */
export type StaffFormErrors = Partial<Record<keyof StaffFormValues, keyof StaffFormValues | 'licenseInFuture'>>;

export const EMPTY_STAFF_FORM: StaffFormValues = {
  fullName: '',
  username: '',
  email: '',
  phone: '',
  roles: [],
  licenseNumber: '',
  licenseIssuedAt: '',
};

export const toStaffForm = (user: User): StaffFormValues => ({
  fullName: user.fullName,
  username: user.username ?? '',
  email: user.email,
  phone: user.phone ?? '',
  roles: user.roles,
  licenseNumber: user.licenseNumber ?? '',
  licenseIssuedAt: user.licenseIssuedAt?.slice(0, 10) ?? '',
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
});
