import { describe, expect, it } from 'vitest';
import { NAV_ITEMS as ADMIN_ITEMS } from '@/layouts/admin/AdminSidebar';
import { NAV_ITEMS_DOCTOR } from '@/layouts/doctor/DoctorDashboardSidebar';
import { findActiveNavItem } from '@/layouts/shared/navigation';

describe('findActiveNavItem', () => {
  it.each([
    ['/admin', 'dashboard'],
    ['/vi/admin', 'dashboard'],
    ['/vi/admin/users', 'userManagement'],
    ['/en/admin/invoices/123', 'billingManagement'],
  ])('matches %s to %s', (pathname, key) => {
    expect(findActiveNavItem(ADMIN_ITEMS, pathname)?.key).toBe(key);
  });

  it('returns nothing for routes outside the menu', () => {
    expect(findActiveNavItem(NAV_ITEMS_DOCTOR, '/vi/doctor/notifications')).toBeUndefined();
  });
});
