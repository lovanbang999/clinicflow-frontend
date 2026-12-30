import { expect, test, type Page } from '@playwright/test';
import { consultPath, openStaffScreen } from '../fixtures/staff-day';

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
const dialog = (page: Page) => page.getByRole('dialog').last();

test('reception checks a known patient in', async ({ page }) => {
  const sent = await openStaffScreen(page, 'RECEPTIONIST', 'reception', '/staff/reception');
  await button(page, 'Tiếp đón khách mới').click();
  const submit = dialog(page).getByRole('button', { name: 'Tiếp đón', exact: true });
  await expect(submit).toBeDisabled();

  await dialog(page).getByPlaceholder(/Tên, số điện thoại/).fill('Bùi');
  await dialog(page).getByRole('option').first().click();
  await dialog(page).getByRole('combobox').last().click();
  await page.getByRole('option', { name: /Hoàng Quý/ }).click();
  await dialog(page).getByLabel('Lý do khám').fill('Ho khan 3 ngày');
  await dialog(page).getByText('Người bệnh đã tự nói').click();
  await submit.click();

  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0]).toMatchObject({ method: 'POST', path: expect.stringMatching(/visits/) });
  expect(JSON.stringify(sent[0].body)).toContain('Ho khan 3 ngày');
});

test('the cashier takes cash and sees the change', async ({ page }) => {
  const sent = await openStaffScreen(page, 'CASHIER', 'cashier', '/staff/cashier');
  await page.getByRole('row', { name: /Trần Hùng Văn/ }).getByRole('button', { name: 'Thu tiền' }).click();
  await dialog(page).getByLabel('Khách đưa').fill('500000');
  await expect(dialog(page)).toContainText('100.000');
  await dialog(page).getByRole('button', { name: /Đã nhận/ }).click();

  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0].path).toMatch(/\/receipts$/);
  expect(sent[0].body).toMatchObject({ amount: 400000, method: 'CASH', cashGiven: 500000 });
});

test('the nurse asks about allergies before the vital signs are saved', async ({ page }) => {
  const sent = await openStaffScreen(page, 'NURSE', 'vitals', '/staff/vitals');
  await button(page, 'Đo').first().click();
  const save = dialog(page).getByRole('button', { name: 'Lưu sinh hiệu' });
  await dialog(page).getByText('Người bệnh đã tự nói').click();
  for (const [label, value] of [
    ['Huyết áp tâm thu', '120'],
    ['Huyết áp tâm trương', '80'],
    ['Mạch', '76'],
    ['Nhiệt độ', '36,7'],
    ['SpO2', '98'],
    ['Nhịp thở', '16'],
    ['Cân nặng', '52'],
    ['Chiều cao', '158'],
  ]) {
    await dialog(page).getByLabel(label).fill(value);
  }
  await expect(save).toBeDisabled();
  await dialog(page).getByText('Không dị ứng').click();
  await save.click();

  await expect.poll(() => sent.map(({ path }) => path.split('/').pop())).toEqual(['allergies', 'vitals']);
});

test('a doctor with a patient in the room cannot take a second one', async ({ page }) => {
  const sent = await openStaffScreen(page, 'DOCTOR', 'queue', '/staff/doctor');
  await page.getByText('Gọi', { exact: true }).first().click();
  await expect(button(page, 'Vào phòng')).toBeDisabled();
  await expect(button(page, 'Vào phòng')).toHaveAttribute('title', /đang khám/);
  await button(page, 'Vắng').click();
  await expect.poll(() => sent.length).toBe(1);
});

test('the doctor writes, prescribes and hears about an allergy', async ({ page }) => {
  const sent = await openStaffScreen(page, 'DOCTOR', 'queue', consultPath, {
    prescription: {
      messageCode: 'PRESCRIPTION.ALLERGY',
      params: { substance: 'Penicillin', medicine: 'Amoxicillin 500mg' },
    },
  });
  await page.getByLabel('Quá trình bệnh lý').fill('Đau họng, sốt nhẹ');
  await expect.poll(() => JSON.stringify(sent)).toContain('Đau họng, sốt nhẹ');

  await page.getByPlaceholder('Tìm thuốc để kê').fill('parace');
  await page.getByRole('option').first().click();
  await dialog(page).getByLabel('Mỗi lần').fill('1 viên');
  await dialog(page).getByLabel('Đường dùng').click();
  await page.getByRole('option', { name: 'Uống', exact: true }).click();
  await dialog(page).getByLabel('Số lần').click();
  await page.getByRole('option', { name: 'Ngày 2 lần' }).click();
  await dialog(page).getByLabel('Số ngày').fill('5');
  await expect(dialog(page).getByLabel('Tổng số')).toHaveValue('10');
  await dialog(page).getByRole('button', { name: 'Lưu' }).click();

  await expect(dialog(page)).toContainText('Bệnh nhân dị ứng Penicillin');
  await expect(dialog(page).getByLabel('Vì sao vẫn kê dù dị ứng?')).toBeVisible();
  const prescription = sent.find(({ path }) => path.endsWith('/prescription'));
  expect(JSON.stringify(prescription?.body)).toMatch(/"medicineId":"[0-9a-f-]{36}"/);
});

test('the laboratory sends a result to be approved', async ({ page }) => {
  const sent = await openStaffScreen(page, 'TECHNICIAN', 'lab', '/staff/lab');
  await button(page, 'Nhập kết quả').first().click();
  const send = dialog(page).getByRole('button', { name: 'Gửi duyệt' });
  await expect(send).toBeDisabled();
  await dialog(page).getByLabel('Glucose').fill('5,2');
  await send.click();
  await expect.poll(() => sent.length).toBeGreaterThan(0);
  expect(JSON.stringify(sent)).toContain('5.2');
});

test('no procedure starts before consent', async ({ page }) => {
  await openStaffScreen(page, 'NURSE', 'procedures', '/staff/procedures');
  await button(page, 'Làm').first().click();
  await expect(dialog(page)).toContainText('Đồng ý trước khi làm');
  await expect(dialog(page).getByRole('button', { name: 'Đã làm, bắt đầu theo dõi' })).toBeDisabled();
});

test('the pharmacy hands out the medicines after checking the receiver', async ({ page }) => {
  const sent = await openStaffScreen(page, 'PHARMACIST', 'pharmacy', '/staff/pharmacy');
  await button(page, 'Mở đơn').first().click();
  const give = dialog(page).getByRole('button', { name: 'Giao thuốc' });
  await expect(give).toBeDisabled();
  await dialog(page).getByText('Đúng người nhận').click();
  await give.click();
  await expect.poll(() => sent.length).toBe(1);
});

test('reception confirms a request made online', async ({ page }) => {
  const sent = await openStaffScreen(page, 'RECEPTIONIST', 'requests', '/staff/requests');
  await button(page, 'Xác nhận').first().click();
  await dialog(page).getByRole('button', { name: 'Xác nhận' }).click();
  await expect.poll(() => sent.length).toBe(1);
});

test('a call is written down with the keyboard alone', async ({ page }) => {
  const sent = await openStaffScreen(page, 'RECEPTIONIST', 'calls', '/staff/calls');
  await button(page, 'Ghi cuộc gọi').first().focus();
  await page.keyboard.press('Enter');
  await dialog(page).getByRole('combobox').focus();
  await page.keyboard.press('Enter');
  await page.getByRole('option', { name: 'Không nghe máy' }).press('Enter');
  await dialog(page).getByRole('button', { name: 'Lưu' }).press('Enter');
  await expect.poll(() => sent.length).toBe(1);
});

for (const [from, to] of [
  ['/receptionist', '/staff/reception'],
  ['/doctor', '/staff/doctor'],
  ['/technician', '/staff/lab'],
]) {
  test(`the old address ${from} leads to ${to}`, async ({ request }) => {
    const answer = await request.get(`/en${from}`, { maxRedirects: 0 });
    expect(answer.status()).toBe(307);
    expect(answer.headers().location).toContain(`/en${to}`);
  });
}
