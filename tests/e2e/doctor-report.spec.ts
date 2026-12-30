import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { openStaffScreen } from '../fixtures/staff-day';

test('a doctor finds a patient who walked in and reads what happened', async ({ page }) => {
  await openStaffScreen(page, 'DOCTOR', 'doctorReport', '/staff/my-patients');
  const table = page.getByRole('table', { name: 'Người bệnh của tôi' });
  await expect(table.getByRole('row', { name: /Ngô Thanh Vân/ })).toContainText('Sốt xuất huyết Dengue');

  const search = page.waitForRequest((request) => /my-patients\?.*search=0903/.test(request.url()));
  await page.getByRole('searchbox').fill('0903');
  await search;

  await table.getByRole('button', { name: 'Xem hồ sơ: Đặng Hải Yến' }).click();
  const history = page.getByRole('dialog');
  await expect(history).toContainText('Đến không hẹn trước');
  await expect(history).toContainText('Đang khám');
});

test('a doctor sees the visits of patients without an appointment', async ({ page }) => {
  await openStaffScreen(page, 'DOCTOR', 'doctorReport', '/staff/my-report');
  const card = (name: string) => page.getByRole('region', { name });
  await expect(page.locator('main')).toContainText('3.470.000');
  await expect(card('Bệnh nhân đến từ đâu').getByRole('listitem').filter({ hasText: 'Đến không hẹn trước' })).toContainText('9');
  await expect(card('Lượt khám tuần này')).toContainText('9');
  await expect(card('Hôm nay').getByRole('listitem')).toHaveCount(9);
  await expect(card('Hôm nay').getByRole('link').first()).toHaveAttribute('href', /\/staff\/record\//);

  const summary = page.waitForRequest((request) => request.url().includes('summary?period=year'));
  await page.getByRole('radio', { name: 'Năm nay' }).click();
  await summary;

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Xuất CSV' }).click();
  const file = await readFile(await (await download).path(), 'utf8');
  expect(file).toContain('"Lượt khám","9","-"');
  expect(file).not.toMatch(/null|undefined|NaN/);
});

test('a card that fails says so instead of showing zero', async ({ page }) => {
  await openStaffScreen(page, 'DOCTOR', 'doctorReport', '/staff/my-report');
  // The last route added is asked first, so this one has to come after the recorded answers
  await page.route('**/api/analytics/doctor/me/weekly-bookings', (route) => route.abort());
  await page.reload();
  await expect(page.getByRole('region', { name: 'Lượt khám tuần này' }).getByRole('alert')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Lượt khám 6 tháng gần nhất' })).toContainText('9');
});
