import { expect, test, type Page } from '@playwright/test';
import staffDay from '../fixtures/staff-day.json';
import { answerWith } from '../fixtures/answers';
import { consultPath, openStaffScreen } from '../fixtures/staff-day';

const dialog = (page: Page) => page.getByRole('dialog').last();
const VISIT = consultPath.split('/').pop()!;

const job = {
  id: 'job-1',
  kind: 'SEND_INVOICE',
  refId: 'invoice-1',
  label: 'HD26-0002',
  status: 'REFUSED',
  attempts: 1,
  nextTryAt: '2026-12-30T11:00:00Z',
  problem: 'REFUSED',
  answer: 'Sai mã số thuế',
  createdAt: '2026-12-30T11:00:00Z',
  doneAt: null,
};
const payment = {
  id: 'qr-1',
  code: 'SWD12345678',
  visitId: 'visit-1',
  amount: 400000,
  status: 'WAITING',
  qrText: '00020101021238',
  expiresAt: '2026-12-30T11:35:00Z',
  isExpired: false,
  isSimulated: true,
  receivedAmount: null,
  receivedAt: null,
  receiptId: null,
  problem: null,
  bankRef: null,
};

const cashVisit = Object.keys(staffDay.cashier).find((path) => /^\/visits\/[0-9a-f-]{36}$/.test(path))!;

async function askWithQr(page: Page, later: object) {
  const sent = await openStaffScreen(
    page,
    'CASHIER',
    'cashier',
    '/staff/cashier',
    {},
    {
      '/qr-payments/options': { isConnected: true, isSimulated: true },
      [`POST ${cashVisit}/qr-payments`]: payment,
      '/qr-payments/qr-1': { ...payment, ...later },
    },
  );
  await page
    .getByRole('row', { name: /Trần Hùng Văn/ })
    .getByRole('button', { name: 'Thu tiền' })
    .click();
  await dialog(page).getByText('Chuyển khoản').click();
  await dialog(page).getByRole('button', { name: 'Hiện mã QR' }).click();
  return sent;
}

test('a QR code waits for the bank and closes by itself when the money is there', async ({ page }) => {
  const sent = await askWithQr(page, { status: 'PAID', receiptId: 'receipt-1' });
  await expect(dialog(page).getByRole('img', { name: 'Mã QR để thanh toán' })).toBeVisible();
  await expect(dialog(page)).toContainText('Không có tiền thật');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // Nobody said "received", and a paid code is not cancelled
  expect(sent.map(({ path }) => path.split('/').pop())).toEqual(['qr-payments']);
  expect(sent[0].body).toMatchObject({ amount: 400000 });
});

test('leaving the QR code takes it back', async ({ page }) => {
  const sent = await askWithQr(page, {});
  await dialog(page).getByRole('button', { name: 'Trả cách khác' }).click();
  await expect(dialog(page)).toContainText('Hình thức');
  await expect.poll(() => sent.at(-1)?.path).toBe('/qr-payments/qr-1/cancel');
});

test('the wrong amount stays on the page until somebody writes what was done', async ({ page }) => {
  const wrong = { ...payment, status: 'NEEDS_CHECK', receivedAmount: 300000, problem: 'WRONG_AMOUNT', bankRef: 'FT1' };
  const sent = await openStaffScreen(
    page,
    'CASHIER',
    'cashier',
    '/staff/cashier',
    {},
    {
      '/qr-payments/problems': [
        { ...wrong, visit: { id: 'visit-1', code: 'V-1', patientProfile: { fullName: 'Trần Hùng Văn' } } },
      ],
    },
  );
  await expect(page.locator('main')).toContainText('Nhận 300.000');
  await page.getByRole('button', { name: 'Ghi cách xử lý' }).click();
  const save = dialog(page).getByRole('button', { name: 'Ghi cách xử lý' });
  await expect(save).toBeDisabled();
  await dialog(page).getByLabel('Đã làm gì').fill('Đã chuyển trả lại');
  await save.click();
  await expect
    .poll(() => sent.at(-1))
    .toMatchObject({
      path: '/qr-payments/qr-1/settle',
      body: { note: 'Đã chuyển trả lại' },
    });
});

test('an invoice that was refused says why and can be sent again', async ({ page }) => {
  const invoice = {
    id: 'invoice-1',
    number: 'HD26-0002',
    kind: 'SINGLE',
    status: 'WAITING',
    buyerName: 'Công ty Mẫu',
    amount: 400000,
    original: null,
    reason: null,
    officialNumber: null,
    lines: [],
    corrections: [],
    job,
    isSimulated: true,
  };
  const sent = await openStaffScreen(
    page,
    'CASHIER',
    'cashier',
    '/staff/cashier',
    {},
    { '/tax-invoices': [invoice], 'POST /connections/jobs/job-1/retry': job },
  );
  await page.getByRole('tab', { name: /Hóa đơn/ }).click();
  const row = page.getByRole('row', { name: /HD26-0002/ }).last();
  await expect(row).toContainText('Bị từ chối');
  await expect(row).toContainText('Sai mã số thuế');
  await expect(page.locator('main')).toContainText('không có giá trị về thuế');
  await row.getByRole('button', { name: 'Gửi lại' }).click();
  await expect.poll(() => sent.at(-1)?.path).toBe('/connections/jobs/job-1/retry');
});

test('the owner sees which systems are simulated and what is stuck', async ({ page }) => {
  await openStaffScreen(
    page,
    'OWNER',
    'settings',
    '/staff/settings',
    {},
    {
      '/connections': {
        connections: [
          { name: 'INVOICE', mode: 'SIMULATED', waiting: 0, refused: 1, done: 3, lastDoneAt: '2026-12-30T10:00:00Z' },
          { name: 'MESSAGE', mode: 'NONE', waiting: 0, refused: 0, done: 0, lastDoneAt: null },
        ],
        problems: [job],
      },
    },
  );
  await page.getByRole('tab', { name: 'Kết nối' }).click();
  await expect(page.getByRole('row', { name: /Hóa đơn điện tử/ })).toContainText('Giả lập');
  await expect(page.getByRole('row', { name: /Tin nhắn/ })).toContainText('Chưa kết nối');
  await expect(page.getByRole('button', { name: 'Gửi lại: HD26-0002' })).toBeVisible();
});

test('a signed record offers its signed file and checks one that somebody brings', async ({ page }) => {
  const visit = (staffDay.queue as Record<string, object>)[`/visits/${VISIT}`] as { medicalRecord: object };
  const sent = await openStaffScreen(
    page,
    'DOCTOR',
    'queue',
    `/staff/record/${VISIT}`,
    {},
    {
      [`/visits/${VISIT}`]: {
        ...visit,
        medicalRecord: {
          ...visit.medicalRecord,
          signedAt: '2026-12-30T11:00:00Z',
          signedById: 'doctor',
          addenda: [
            { id: 'add-1', reason: 'Ghi thiếu tiền sử', content: 'x', signedAt: '2026-12-30T12:00:00Z' },
            { id: 'add-2', reason: 'Sửa liều', content: 'y', signedAt: '2026-12-30T13:00:00Z' },
          ],
        },
      },
      [`/visits/${VISIT}/connections`]: {
        documents: [
          { id: 'file-1', kind: 'RECORD', refId: 'r', signerName: 'BS. Mẫu', signedAt: '2026-12-30T11:00:00Z' },
          { id: 'file-2', kind: 'ADDENDUM', refId: 'add-1', signerName: 'BS. Mẫu', signedAt: '2026-12-30T12:00:00Z' },
        ],
        jobs: [{ ...job, id: 'job-2', kind: 'SIGN_ADDENDUM', refId: 'add-2', status: 'WAITING' }],
        signature: 'SIMULATED',
        prescription: 'SIMULATED',
      },
      'POST /connections/check-document': {
        isIntact: false,
        isFromHere: false,
        signerName: 'BS. Mẫu',
        signedAt: '2026-12-30T11:00:00Z',
      },
    },
  );
  await expect(page.getByRole('button', { name: 'Tải về: Bệnh án' })).toBeEnabled();
  // Each addition is a file of its own: one is signed, one is still waiting
  await expect(page.getByRole('button', { name: 'Tải về: Bổ sung 1' })).toBeEnabled();
  await expect(page.getByRole('listitem').filter({ hasText: 'Sửa liều' }).last()).toContainText('Bổ sung 2');
  await expect(page.getByRole('button', { name: 'Tải về: Bổ sung 2' })).toHaveCount(0);
  await expect(page.locator('main')).toContainText('không có giá trị pháp lý');
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'benh-an.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7') });
  await expect(page.locator('main')).toContainText('Đã bị sửa sau khi ký');
  expect(sent.at(-1)?.path).toBe('/connections/check-document');
});

for (const locale of ['vi', 'en'] as const) {
  test(`the developer page changes a simulated system (${locale})`, async ({ page }) => {
    const modes = [
      { service: 'invoices', mode: 'slow' },
      { service: 'payments', mode: 'ok' },
    ];
    const sent = await answerWith(page, {
      '/dev/simulator': { modes, log: [{ at: '2026-12-30T11:00:00Z', path: '/invoices', mode: 'ok', status: 200 }] },
    });
    await page.goto(`/${locale}/dev/connections`);
    await page.getByRole('combobox', { name: locale === 'vi' ? 'Hóa đơn điện tử' : 'E-invoices' }).click();
    await page.getByRole('option', { name: locale === 'vi' ? 'Từ chối' : 'Refuses' }).click();
    await expect.poll(() => sent.at(-1)?.body).toEqual({ service: 'invoices', mode: 'refuse' });
    await expect(page.getByRole('row', { name: /\/invoices/ })).toBeVisible();
  });
}
