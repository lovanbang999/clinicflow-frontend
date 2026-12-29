import { test, expect } from '@playwright/test';
import { signInAs } from '../fixtures/signed-in';

test('a page without permission says so and offers a way back', async ({ page }) => {
  await signInAs(page, 'CASHIER');
  await page.goto('/vi/admin/users');

  await expect(page).toHaveURL(/\/vi\/admin\/users$/);
  await expect(page.locator('main').getByRole('link').first()).toHaveAttribute('href', '/vi/receptionist/billing');
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Nhân viên' })).toHaveCount(0);
});

test('a visitor is sent to the staff sign-in, which has no role picker', async ({ page }) => {
  await page.goto('/en/doctor/schedule');

  await expect(page).toHaveURL(/\/en\/staff\/login\?callbackUrl=/);
  await expect(page.locator('input')).toHaveCount(2);
  await expect(page.locator('select, [role=combobox], [role=radio]')).toHaveCount(0);
});
