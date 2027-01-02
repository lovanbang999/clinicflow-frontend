import { expect, test } from '@playwright/test';
import { openStaffScreen } from '../fixtures/staff-day';

const openPrice = async (page: Parameters<typeof openStaffScreen>[0]) => {
  const sent = await openStaffScreen(page, 'OWNER', 'catalog', '/staff/catalog');
  await page
    .getByRole('button', { name: /Sửa giá/ })
    .first()
    .click();
  return { sent, box: page.getByLabel('Áp dụng từ ngày') };
};

test('a day is picked from the calendar with the keyboard alone', async ({ page }) => {
  const { box } = await openPrice(page);
  await box.fill('30/12/2026');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Mở lịch' })).toBeFocused();
  await page.keyboard.press('Enter');
  const calendar = page.getByRole('dialog', { name: 'Lịch' });
  await expect(calendar.getByRole('button', { name: /30 tháng 12/ })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(calendar).toBeHidden();
  await expect(box).toHaveValue('07/01/2027');

  // Esc closes the calendar and leaves the form behind it open
  await page.keyboard.press('Enter');
  await expect(calendar).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(calendar).toBeHidden();
  await expect(box).toBeVisible();
  await expect(box).toHaveValue('07/01/2027');
});

test('a day that is too early cannot be picked, and typing it says why', async ({ page }) => {
  const { box } = await openPrice(page);
  await box.click();
  await box.fill('');
  await box.pressSequentially('29122026');
  await expect(box).toHaveValue('29/12/2026');
  await expect(page.getByText('Chọn từ ngày 30/12/2026 trở đi.')).toBeVisible();
  // Sent like this, the price would change today
  await page.getByLabel('Giá mới').fill('90000');
  await page.getByRole('button', { name: 'Lưu giá' }).click();
  await expect(box).toBeFocused();
  await box.fill('31/02/2027');
  await expect(page.getByText('Nhập đúng ngày, ví dụ 28/12/2026.')).toBeVisible();
  // Without a day the price would count from today
  await box.fill('31/1');
  await expect(page.getByRole('button', { name: 'Lưu giá' })).toBeDisabled();

  await page.getByRole('button', { name: 'Mở lịch' }).click();
  const calendar = page.getByRole('dialog', { name: 'Lịch' });
  await expect(calendar.getByRole('button', { name: /29 tháng 12/ })).toBeDisabled();
  await calendar.getByRole('button', { name: 'Hôm nay', exact: true }).click();
  await expect(box).toHaveValue('30/12/2026');
});

test('the day of the calendar page stays while another one is typed', async ({ page }) => {
  await openStaffScreen(page, 'RECEPTIONIST', 'reception', '/staff/calendar');
  const box = page.getByPlaceholder('nn/tt/nnnn');
  await expect(box).toHaveValue('30/12/2026');
  await box.fill('30/1');
  await expect(box).toHaveValue('30/1');
  await box.blur();
  await expect(box).toHaveValue('30/12/2026');
  await box.fill('05/01/2027');
  await expect(page.getByText(/05\/01\/2027/)).toBeVisible();
});

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [667, 375],
])
  test(`the calendar fits on a ${width} x ${height} phone`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openPrice(page);
    await page.getByRole('button', { name: 'Mở lịch' }).click();
    const calendar = page.getByRole('dialog', { name: 'Lịch' });
    await expect(calendar.getByRole('grid')).toBeVisible();
    const size = await calendar.boundingBox();
    expect(size!.x).toBeGreaterThanOrEqual(0);
    expect(size!.x + size!.width).toBeLessThanOrEqual(width);
    expect(size!.y + size!.height).toBeLessThanOrEqual(height);
    await calendar.getByRole('button', { name: 'Hôm nay', exact: true }).click();
    await expect(calendar).toBeHidden();
  });
