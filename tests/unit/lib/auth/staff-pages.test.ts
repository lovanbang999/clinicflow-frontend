import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import en from '../../../../messages/en/staff.json';
import vi from '../../../../messages/vi/staff.json';
import { landingPath } from '@/lib/auth/landing';
import { STAFF_ROLES } from '@/lib/auth/permissions';
import { canOpenPage, menuFor, STAFF_PAGES, staffHome } from '@/lib/auth/staff-pages';
import { patientUser, staffUser } from '../../../fixtures/users';

const keys = (...roles: Parameters<typeof staffUser>) =>
  menuFor(staffUser(...roles)).map((page) => page.key);

describe('staff pages', () => {
  it('all exist and have a label in both languages', () => {
    for (const { href, key } of STAFF_PAGES) {
      expect(existsSync(`src/app/[locale]/(dashboard)/(staff)${href}/page.tsx`), href).toBe(true);
      expect(vi.nav, key).toHaveProperty(key);
      expect(en.nav, key).toHaveProperty(key);
    }
  });

  it('gives every role a first screen it can open', () => {
    const homes = Object.fromEntries(
      STAFF_ROLES.map((role) => [role, staffHome(staffUser(role))]),
    );
    expect(homes).toEqual({
      RECEPTIONIST: '/receptionist',
      CASHIER: '/receptionist/billing',
      NURSE: '/receptionist/queue',
      DOCTOR: '/doctor',
      TECHNICIAN: '/technician',
      PHARMACIST: '/staff',
      CLINICAL_LEAD: '/admin/patients',
      OWNER: '/admin',
    });
    for (const role of STAFF_ROLES) {
      expect(canOpenPage(staffUser(role), homes[role]), role).toBe(true);
    }
  });

  it('keeps records and money apart', () => {
    expect(canOpenPage(staffUser('OWNER'), '/admin/patients')).toBe(false);
    expect(canOpenPage(staffUser('CLINICAL_LEAD'), '/admin/revenue-report')).toBe(false);
    expect(canOpenPage(staffUser('RECEPTIONIST'), '/receptionist/billing')).toBe(false);
    expect(canOpenPage(staffUser('CASHIER'), '/receptionist/patients')).toBe(false);
    expect(canOpenPage(staffUser('OWNER'), '/staff/access-log')).toBe(false);
  });

  it('judges a page inside another by the longest match, and closes unknown ones', () => {
    expect(canOpenPage(staffUser('CASHIER'), '/receptionist/billing/booking-1')).toBe(true);
    expect(canOpenPage(staffUser('OWNER'), '/adminish')).toBe(false);
    expect(canOpenPage(staffUser('OWNER'), '/patient')).toBe(false);
  });

  it('adds up the menus of several roles without repeating a page', () => {
    const menu = keys('RECEPTIONIST', 'CASHIER');
    expect(menu).toEqual(expect.arrayContaining(['checkIn', 'patients', 'billing', 'invoices']));
    expect(new Set(menu).size).toBe(menu.length);
    expect(keys('DOCTOR', 'CLINICAL_LEAD')).toEqual(
      expect.arrayContaining(['examinations', 'records', 'accessLog']),
    );
  });

  it('shows a doctor one queue and no lab worklist', () => {
    expect(keys('DOCTOR')).not.toEqual(expect.arrayContaining(['queue']));
    expect(keys('DOCTOR')).not.toEqual(expect.arrayContaining(['labWorklist']));
  });
});

describe('landingPath', () => {
  it('returns to the page asked for, without its locale', () => {
    expect(landingPath(staffUser('DOCTOR'), '/en/doctor/schedule?week=2')).toBe('/doctor/schedule?week=2');
    expect(landingPath(patientUser, '/patient/bookings')).toBe('/patient/bookings');
  });

  it('goes home when the page belongs to somebody else', () => {
    expect(landingPath(staffUser('CASHIER'), '/vi/admin/users')).toBe('/receptionist/billing');
    expect(landingPath(patientUser, '/doctor')).toBe('/patient');
    expect(landingPath(staffUser('OWNER'), '/patient')).toBe('/admin');
  });

  it.each(['https://evil.test', '//evil.test', '/\\evil.test', 'javascript:alert(1)'])(
    'does not leave the app for %s',
    (url) => expect(landingPath(staffUser('OWNER'), url)).toBe('/admin'),
  );

  it('asks for a new password first', () => {
    const user = { ...staffUser('DOCTOR'), isPasswordTemp: true };
    expect(landingPath(user, '/doctor/schedule')).toBe('/change-password');
  });
});
