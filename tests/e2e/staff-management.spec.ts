import { expect, test, type Page } from '@playwright/test';
import { openStaffScreen } from '../fixtures/staff-day';

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
const dialog = (page: Page) => page.getByRole('dialog').last();
const tab = (page: Page, name: string | RegExp) => page.getByRole('tab', { name });

test('the owner approves a discount and a leave, and sees no diagnosis', async ({ page }) => {
  const sent = await openStaffScreen(page, 'OWNER', 'overview', '/staff/overview');
  const approve = page.locator('main').getByRole('button', { name: /^Duyệt/ });
  await expect(approve).toHaveCount(2);
  await expect(page.locator('main')).not.toContainText(/Dengue|A97|chẩn đoán/i);
  await approve.first().click();
  await expect.poll(() => sent.map(({ path }) => path).join()).toMatch(/discount-requests|leaves/);
});

test('every table of the report ends on the same total', async ({ page }) => {
  await openStaffScreen(page, 'OWNER', 'reports', '/staff/reports');
  for (const name of ['Theo ngày', 'Theo tháng', 'Theo bác sĩ', 'Theo dịch vụ', 'Cách trả tiền']) {
    await tab(page, name).click();
    await expect(page.getByRole('table', { name }).getByRole('row').last()).toContainText('3.782.000');
  }
  await tab(page, 'Theo bác sĩ').click();
  await expect(page.getByRole('row', { name: /Thuốc, không tính theo bác sĩ/ })).toContainText('12.000');
});

test('the owner adds a doctor, sees the password once and goes on to the hours', async ({ page }) => {
  const sent = await openStaffScreen(page, 'OWNER', 'team', '/staff/team');
  await button(page, 'Thêm nhân viên').click();
  await dialog(page).getByLabel('Họ và tên').fill('Phan Thu An');
  await expect(dialog(page).getByLabel('Tên đăng nhập')).toHaveValue('an.pt');
  await dialog(page)
    .getByLabel(/^Email/)
    .fill('an@example.com');
  await dialog(page)
    .getByRole('checkbox', { name: /^Bác sĩ/ })
    .click();
  const create = dialog(page).getByRole('button', { name: 'Tạo tài khoản' });
  await expect(create).toBeDisabled();
  await dialog(page).getByLabel('Số giấy phép hành nghề').fill('000099/MAU-GPHN');
  await dialog(page).getByLabel('Ngày cấp').fill('2015-05-05');
  await dialog(page).getByLabel('Chuyên khoa').fill('Nội khoa, Tim mạch');
  await dialog(page).getByLabel('Phí khám').fill('250000');
  await dialog(page).getByLabel('Phòng khám bệnh').click();
  await expect(page.getByRole('option', { name: /Phòng chờ/ })).toHaveCount(0);
  await page.getByRole('option', { name: 'Phòng khám 101' }).click();
  await create.click();

  await expect(page.getByText('Tam-mau-2026')).toBeVisible();
  expect(sent[0]).toMatchObject({
    path: '/admin/users',
    body: { roles: ['DOCTOR'], doctor: { specialties: ['Nội khoa', 'Tim mạch'], fee: 250000 } },
  });
  await button(page, 'Tôi đã ghi lại').click();
  await expect(page.getByText('Tam-mau-2026')).toHaveCount(0);
  await expect(dialog(page)).toContainText('Thứ');
});

test('locking an account asks for a reason', async ({ page }) => {
  const sent = await openStaffScreen(page, 'OWNER', 'team', '/staff/team');
  await button(page, 'Thêm thao tác với Trần Thị Lan').click();
  await page.getByRole('menuitem', { name: 'Khóa' }).click();
  await dialog(page).getByLabel('Lý do').fill('Nghỉ việc');
  await dialog(page).getByRole('button', { name: 'Khóa', exact: true }).click();
  await expect.poll(() => sent[0]?.body).toEqual({ isActive: false, reason: 'Nghỉ việc' });
});

test('a new price can wait for its day', async ({ page }) => {
  const sent = await openStaffScreen(page, 'OWNER', 'catalog', '/staff/catalog');
  await button(page, /Sửa giá/)
    .first()
    .click();
  const save = dialog(page).getByRole('button', { name: 'Lưu giá' });
  await expect(save).toBeDisabled();
  await dialog(page).getByLabel('Giá mới').fill('1300000');
  await dialog(page).getByLabel('Áp dụng từ ngày').fill('2027-01-15');
  await save.click();
  await expect
    .poll(() => sent[0]?.body)
    .toMatchObject({ kind: 'SERVICE', price: 1300000, effectiveFrom: '2027-01-15' });
});

test('the owner changes the flow and closes a room', async ({ page }) => {
  const sent = await openStaffScreen(page, 'OWNER', 'settings', '/staff/settings');
  await page.getByRole('switch', { name: /Thu phí khám trước/ }).click();
  await expect.poll(() => sent[0]?.body).toEqual({ payBefore: false });
  await tab(page, /^Phòng \d/).click();
  await page
    .getByRole('row', { name: /Phòng khám 101/ })
    .getByRole('button', { name: /Đóng phòng/ })
    .click();
  await dialog(page).getByRole('button', { name: 'Đóng phòng' }).click();
  await expect.poll(() => sent.length).toBe(2);
});

test('the clinical lead signs the limits and marks a record as seen', async ({ page }) => {
  const sent = await openStaffScreen(page, 'CLINICAL_LEAD', 'review', '/staff/review');
  await button(page, /^Đã xem/)
    .first()
    .click();
  await expect.poll(() => sent[0]?.path).toBe('/review/findings/reviewed');
  await tab(page, /Ngưỡng/).click();
  await button(page, 'Sửa và ký duyệt').click();
  await dialog(page).getByRole('button', { name: 'Ký duyệt' }).click();
  await expect.poll(() => sent[1]?.path).toBe('/review/limits');
});

test('an incident says what is missing before it closes', async ({ page }) => {
  const sent = await openStaffScreen(page, 'CLINICAL_LEAD', 'incidents', '/staff/incidents');
  await page.locator('main').getByRole('button', { name: /^Mở/ }).first().click();
  await dialog(page).getByLabel('Nguyên nhân').fill('Sàn ướt sau khi lau');
  await dialog(page)
    .getByRole('checkbox', { name: /đóng báo cáo/ })
    .click();
  await dialog(page).getByRole('button', { name: 'Lưu' }).click();
  await expect
    .poll(() => sent.find(({ method }) => method === 'PATCH')?.body)
    .toMatchObject({ close: true, cause: 'Sàn ướt sau khi lau' });
});

test('a case is reported to the health station', async ({ page }) => {
  const sent = await openStaffScreen(page, 'CLINICAL_LEAD', 'report', '/staff/report');
  await expect(page.locator('main')).toContainText(/Còn \d+ giờ/);
  await button(page, /^Báo trạm/)
    .first()
    .click();
  const save = dialog(page).getByRole('button', { name: 'Ghi đã báo' });
  await expect(save).toBeDisabled();
  await dialog(page).getByLabel('Ngày khởi phát').fill('2026-12-28');
  await dialog(page).getByRole('radio', { name: 'Nghi ngờ' }).click();
  await dialog(page).getByLabel('Người ở trạm đã nhận').fill('Chị Mai');
  await save.click();
  await expect.poll(() => sent[0]?.path).toMatch(/\/safety\/diseases\/.+\/reported$/);
});

test('the paperwork is ticked off and the access log is read', async ({ page }) => {
  const sent = await openStaffScreen(page, 'CLINICAL_LEAD', 'compliance', '/staff/compliance');
  await page.getByRole('checkbox').first().click();
  await expect.poll(() => sent[0]?.body).toEqual({ isDone: true });
  await tab(page, /Nhật ký/).click();
  await expect(page.getByRole('table')).toBeVisible();
});
