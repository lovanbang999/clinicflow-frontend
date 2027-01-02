import { test, expect } from '@playwright/test';
import { signInAs } from '../fixtures/signed-in';

test('a page without permission says so and offers a way back', async ({ page }) => {
  await signInAs(page, 'CASHIER');
  await page.goto('/vi/staff/team');

  await expect(page).toHaveURL(/\/vi\/staff\/team$/);
  await expect(page.locator('main').getByRole('link').first()).toHaveAttribute('href', '/vi/staff/cashier');
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Nhân viên' })).toHaveCount(0);
});

test('a visitor is sent to the staff sign-in, which has no role picker', async ({ page }) => {
  await page.goto('/en/staff/schedule');

  await expect(page).toHaveURL(/\/en\/staff\/login\?callbackUrl=/);
  await expect(page.locator('input')).toHaveCount(2);
  await expect(page.locator('select, [role=combobox], [role=radio]')).toHaveCount(0);
});

test('an address of the old version leads to the new screen', async ({ page }) => {
  await signInAs(page, 'OWNER');
  await page.goto('/vi/admin/users');
  await expect(page).toHaveURL(/\/vi\/staff\/team$/);
});

const LEAD_ONLY = ['/staff/review', '/staff/report'];
const OWNER_ONLY = ['/staff/overview', '/staff/reports', '/staff/team', '/staff/catalog', '/staff/settings'];

for (const [role, paths] of [
  ['CLINICAL_LEAD', OWNER_ONLY],
  ['OWNER', LEAD_ONLY],
  ['RECEPTIONIST', [...OWNER_ONLY, ...LEAD_ONLY, '/staff/compliance']],
] as const) {
  test(`${role} cannot open the screens of somebody else`, async ({ page }) => {
    const asked: string[] = [];
    await page.route('**/api/**', (route) => {
      asked.push(new URL(route.request().url()).pathname);
      return route.abort();
    });
    await signInAs(page, role);
    for (const path of paths) {
      await page.goto(`/vi${path}`);
      await expect(page.locator('main')).toContainText('ngoài quyền của bạn');
    }
    expect(asked.filter((path) => /management|admin|price-list|review|diseases|compliance/.test(path))).toEqual([]);
  });
}
