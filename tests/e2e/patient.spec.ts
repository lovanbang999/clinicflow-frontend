import { test, expect } from '@playwright/test';
import { answerWith } from '../fixtures/answers';
import { openPatientScreen, patientDay } from '../fixtures/patient-day';
import recorded from '../fixtures/patient-day.json';
import { signInAs, signInAsPatient } from '../fixtures/signed-in';

const time = /^\d\d:\d\d$/;

test('a parent books a visit for a child', async ({ page }) => {
  const sent = await openPatientScreen(page, '/book', {
    answers: { 'POST /me/appointments': patientDay.answers[`/me/appointments/${patientDay.booking}` as never] },
  });
  const save = page.getByRole('button', { name: 'Đặt lịch', exact: true });
  await expect(save).toBeDisabled();

  await page.locator('label', { hasText: 'Trần Minh Khôi' }).click();
  await page.locator('label', { hasText: 'Đặng Minh Thư' }).click();
  await page.locator('label:has(input[name=day]:enabled)').nth(3).click();
  await page.locator('label:has(input[name=time])').filter({ hasText: time }).first().click();
  await page.getByLabel('Lý do khám').fill('Sốt nhẹ');
  await save.click();

  await expect(page).toHaveURL(new RegExp(`/patient/bookings/${patientDay.booking}`));
  const child = patientDay.answers['/me/people'].find(({ fullName }) => fullName === 'Trần Minh Khôi');
  expect(sent.find(({ path }) => path === '/me/appointments')?.body).toMatchObject({
    patientProfileId: child?.id,
    reason: 'Sốt nhẹ',
    startTime: expect.stringMatching(time),
  });
});

test('a request for services warns about symptoms and is sent after both agreements', async ({ page }) => {
  const sent = await openPatientScreen(page, '/services', {
    answers: { 'POST /service-requests': { id: 'request-1', booking: { id: patientDay.booking } } },
  });
  const next = page.getByRole('button', { name: 'Tiếp tục' });
  await expect(next).toBeDisabled();
  await page.getByRole('checkbox', { name: /Đường huyết/ }).check();
  await next.click();

  const answer = (question: RegExp, name: string) =>
    page.getByRole('radiogroup', { name: question }).getByRole('radio', { name, exact: true }).click();
  await answer(/triệu chứng/, 'Có');
  await expect(page.getByText('Nên khám bác sĩ trước')).toBeVisible();
  await answer(/triệu chứng/, 'Không');
  await answer(/có thai/, 'Không');
  await answer(/tiểu đường/, 'Không');
  await next.click();

  await page.locator('label', { hasText: 'Lê Thị Bình' }).click();
  await page.locator('label:has(input[name=day]:enabled)').nth(3).click();
  await page.locator('label:has(input[name=time])').first().click();
  await next.click();

  const send = page.getByRole('button', { name: 'Gửi yêu cầu' });
  await expect(send).toBeDisabled();
  await page.getByRole('checkbox', { name: /Tôi hiểu/ }).check();
  await page.getByRole('checkbox', { name: /Tôi đồng ý/ }).check();
  await send.click();

  await expect(page).toHaveURL(new RegExp(`/patient/bookings/${patientDay.booking}`));
  expect(sent.find(({ path }) => path === '/service-requests')?.body).toMatchObject({
    hasSymptoms: false,
    hasDiabetes: false,
    serviceIds: [expect.any(String)],
  });
});

test('a package from the first page arrives with all of its services chosen', async ({ page }) => {
  const names = [/Đường huyết/, /Siêu âm ổ bụng/];
  const ids = names.map(
    (name) => recorded.answers['/me/booking-options'].services.find((each) => name.test(each.name))!.id,
  );
  await openPatientScreen(page, `/services?${ids.map((id) => `serviceId=${id}`).join('&')}`);
  for (const name of names) await expect(page.getByRole('checkbox', { name })).toBeChecked();
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(names.length);
});

test('an appointment is cancelled only with a reason', async ({ page }) => {
  const sent = await openPatientScreen(page, `/bookings/${patientDay.booking}`);
  await page.getByRole('button', { name: 'Hủy lịch' }).click();
  const dialog = page.getByRole('dialog');
  const confirm = dialog.getByRole('button', { name: 'Hủy lịch hẹn' });
  await expect(confirm).toBeDisabled();
  await dialog.getByLabel('Lý do').click();
  await page.getByRole('option', { name: 'Đã đỡ' }).click();
  await confirm.click();
  await expect
    .poll(() => sent.at(-1))
    .toMatchObject({
      path: `/me/appointments/${patientDay.booking}/cancel`,
      body: { reason: 'FEELS_BETTER' },
    });
});

test('a visit shows the diagnosis, the results and the papers', async ({ page }) => {
  await openPatientScreen(page, `/visits/${patientDay.visit}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Viêm phế quản cấp');
  await expect(page.getByText('Lời dặn của bác sĩ')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Đơn thuốc' })).toHaveAttribute('href', /document\?kind=PRESCRIPTION/);
});

test('an allergy reported at home reaches the clinic', async ({ page }) => {
  const sent = await openPatientScreen(page, '/meds');
  await page.getByRole('button', { name: 'Báo dị ứng' }).click();
  await page.getByRole('dialog').getByLabel('Dị ứng với').fill('Tôm');
  await page.getByRole('dialog').getByRole('button', { name: 'Gửi' }).click();
  await expect.poll(() => sent.at(-1)).toMatchObject({ path: '/me/allergies', body: { substance: 'Tôm' } });
});

test('a consent is withdrawn with one switch', async ({ page }) => {
  const sent = await openPatientScreen(page, '/account');
  await page.getByRole('switch', { name: 'Nhắn tin nhắc lịch' }).click();
  await expect.poll(() => sent.at(-1)).toMatchObject({ method: 'PUT', path: '/me/consents' });
});

test('reminders come by Zalo when the patient chooses it', async ({ page }) => {
  const sent = await openPatientScreen(page, '/account');
  await page.getByRole('combobox', { name: 'Nhận tin qua' }).click();
  await page.getByRole('option', { name: 'Zalo' }).click();
  await expect
    .poll(() => sent.at(-1))
    .toMatchObject({ path: '/me/consents', body: { allowsReminders: true, messageChannel: 'ZALO' } });
});

test('a relative whose papers nobody has seen stays closed', async ({ page }) => {
  await openPatientScreen(page, '/records');
  await expect(page.getByText('Chưa mở hồ sơ của Nguyễn Thị Hoa')).toBeVisible();
});

test('signing in takes a phone number, then a code', async ({ page }) => {
  const sent = await answerWith(page, {
    'POST /auth/phone/code': { sentTo: '09** *** 456', minutes: 5, resendSeconds: 30, isSimulated: true },
    'POST /auth/phone/login': { ticket: 'ticket-1' },
  });
  await page.goto('/vi/login');
  await page.getByLabel('Số điện thoại').fill('0912 000 456');
  await page.getByRole('button', { name: 'Gửi mã' }).click();
  await page.getByLabel('Mã 6 số').fill('123456');
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tạo tài khoản');
  expect(sent.map(({ path }) => path)).toEqual(['/auth/phone/code', '/auth/phone/login']);
});

test('old addresses lead to the new screens', async ({ page }) => {
  await openPatientScreen(page, '');
  for (const [old, now] of [
    ['/patient/history', '/patient/records'],
    ['/patient/profile', '/patient/account'],
  ]) {
    await page.goto(`/vi${old}`);
    await expect(page).toHaveURL(new RegExp(`/vi${now}$`));
  }
});

test('staff cannot open the patient area, and patients cannot open staff screens', async ({ page, browser }) => {
  await answerWith(page, {});
  await signInAs(page, 'RECEPTIONIST');
  await page.goto('/vi/patient/records');
  await expect(page).toHaveURL(/\/vi\/staff\/reception$/, { timeout: 20_000 });

  const other = await browser.newPage();
  await answerWith(other, {});
  await signInAsPatient(other);
  await other.goto(new URL('/vi/staff/reception', page.url()).href);
  await expect(other).toHaveURL(/\/vi\/patient$/);
  await other.close();
});
