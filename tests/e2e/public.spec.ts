import { expect, test, type Page } from '@playwright/test';
import { answerWith } from '../fixtures/answers';
import recorded from '../fixtures/public-api.json';
import { signInAsPatient } from '../fixtures/signed-in';

const site = recorded.vi;
const [first, second] = site['/public/booking-options'].doctors;
const full = site['/public/booking-options'].doctors.at(-1)!;
const service = (name: RegExp) => site['/services'].find((each) => name.test(each.name))!;

const slot = (time: string, available = true) => ({ time, available });

async function open(
  page: Page,
  path: string,
  slots = [slot('09:00', false), slot('09:30'), slot('10:00')],
) {
  await answerWith(page, { '/schedules/available-slots': { availableSlots: slots } });
  await page.goto(path);
}

test('a visitor picks a doctor, a day and a time on the first page', async ({ page }) => {
  await open(page, '/vi');
  await expect(page).toHaveTitle(/Seedwell Clinic/);
  const bar = page.getByRole('group', { name: 'Đặt lịch khám' });

  await bar.getByRole('button', { name: /^Bác sĩ/ }).click();
  await expect(
    page.getByRole('button', { name: new RegExp(full.fullName.replace('BS. ', '')) }),
  ).toBeDisabled();
  await page.getByRole('button', { name: new RegExp(second.fullName.replace('BS. ', '')) }).click();

  const day = second.days.filter(({ isOpen }) => isOpen)[2].date;
  await bar.getByRole('button', { name: /^Ngày/ }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: new RegExp(day.split('-').reverse().join('/')) })
    .click();

  // The first free time of that day, until another one is chosen
  await expect(bar.getByRole('button', { name: /^Giờ/ })).toContainText('09:30');
  await bar.getByRole('button', { name: /^Giờ/ }).click();
  await expect(page.getByRole('button', { name: '09:00', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: '10:00', exact: true }).click();

  await expect(bar.getByRole('link')).toHaveAttribute(
    'href',
    `/vi/patient/book?doctorId=${second.id}&date=${day}&time=10%3A00`,
  );
});

test('the suggested package chooses all of its services at once', async ({ page }) => {
  await open(page, '/vi');
  const checkup = [/tế bào máu/, /Đường huyết/, /Chức năng gan/, /Siêu âm ổ bụng/].map(service);
  const query = checkup.map(({ id }) => `serviceId=${id}`).join('&');
  const card = page.getByRole('link', { name: /Kiểm tra sức khỏe cơ bản/ });
  await expect(card).toHaveAttribute('href', `/vi/patient/services?${query}`);
  await expect(card).toContainText('720.000');
});

test('the booking bar works with the keyboard alone', async ({ page }) => {
  await open(page, '/vi');
  const time = page
    .getByRole('group', { name: 'Đặt lịch khám' })
    .getByRole('button', { name: /^Giờ/ });
  await expect(time).toContainText('09:30');
  await time.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: '09:30', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(time).toContainText('10:00');
  await expect(time).toBeFocused();
});

test('the price list shows every group and finds words without accents', async ({ page }) => {
  await open(page, '/vi/services');
  for (const name of ['Khám bệnh', 'Xét nghiệm', 'Hình ảnh và đo chức năng', 'Thủ thuật']) {
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  }
  await page
    .getByRole('group', { name: 'Nhóm dịch vụ' })
    .getByRole('button', { name: /^Thủ thuật/ })
    .click();
  await expect(page.getByRole('heading', { name: 'Xét nghiệm', exact: true })).toHaveCount(0);

  await page.getByRole('button', { name: /^Tất cả/ }).click();
  await page.getByRole('searchbox').or(page.getByRole('textbox')).fill('duong huyet');
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1);
  await page.getByRole('main').getByRole('listitem').getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(service(/Đường huyết/).name);
  await expect(page.getByText('Nhịn ăn 8 giờ', { exact: false })).toBeVisible();
});

test('a test can be booked ahead, a procedure cannot', async ({ page }) => {
  const fasting = service(/Đường huyết/);
  await open(page, `/vi/services/${fasting.id}`);
  await expect(page.getByRole('link', { name: 'Đặt dịch vụ này' })).toHaveAttribute(
    'href',
    `/vi/patient/services?serviceId=${fasting.id}`,
  );
  await page.goto(`/vi/services/${site['/services'].find(({ isProcedure }) => isProcedure)!.id}`);
  await expect(page.getByText('Không đặt riêng được.', { exact: false })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Đặt dịch vụ này' })).toHaveCount(0);
});

test('consultations and unknown addresses have no page', async ({ page }) => {
  const consultation = site['/services'].find(({ category }) => category.type === 'SPECIALIST')!;
  await open(page, '/vi');
  for (const path of [`/services/${consultation.id}`, '/services/nothing', '/doctors/nothing']) {
    await page.goto(`/vi${path}`);
    await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
    await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(consultation.name);
  }
});

test('an unknown address says so and leads to real pages', async ({ page }) => {
  for (const [path, title, home] of [
    ['/vi/khong-co-trang-nay', 'Không tìm thấy trang', 'Về trang đầu'],
    ['/en/doctors/nothing', 'Page not found', 'Go to the home page'],
    ['/en/patient/nothing-here', 'Page not found', 'Go to the home page'],
  ]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle(new RegExp(title));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByRole('link', { name: home })).toBeVisible();
  }
  await page.getByRole('main').getByRole('link', { name: 'Book', exact: false }).click();
  await expect(page).toHaveURL(/\/en\/login/);
});

test('everyone who practises is named with a licence number', async ({ page }) => {
  await open(page, '/en/doctors');
  const people = recorded.en['/public/practitioners'];
  const rows = page.getByRole('table').getByRole('row');
  await expect(rows).toHaveCount(people.length + 1);
  for (const { licenseNumber } of people)
    await expect(page.getByRole('table')).toContainText(licenseNumber);
});

test('a free time of a doctor opens the booking page with it', async ({ page }) => {
  await open(page, `/vi/doctors/${first.id}`);
  await expect(page.getByRole('link', { name: '09:30' })).toHaveAttribute(
    'href',
    `/vi/patient/book?doctorId=${first.id}&date=${first.nextFree!.date}&time=09%3A30`,
  );
  await expect(page.getByRole('link', { name: '09:00' })).toHaveCount(0);
});

test('search engines are kept out until the owner lets them in', async ({ page }) => {
  await open(page, '/en');
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/);
  await expect(page.locator('script[type="application/ld+json"], link[hreflang]')).toHaveCount(0);
});

test('the menu of a phone opens, closes and leads to the rules', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, '/vi/about');
  await page.getByRole('button', { name: 'Mở menu' }).click();
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Bác sĩ' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Bác sĩ' })).toBeHidden();

  await page.getByRole('contentinfo').getByRole('link', { name: 'Dữ liệu cá nhân' }).click();
  await expect(page).toHaveURL(/\/vi\/privacy/);
  await expect(page.getByRole('main')).toContainText('Seedwell Clinic');
  await expect(page.getByRole('main')).not.toContainText('{brand}');
});

test('the theme button shows the moon in light and the sun in dark', async ({ page }) => {
  await open(page, '/vi');
  const icons = page.getByRole('button', { name: 'Đổi nền sáng, tối' }).locator('svg');
  const [moon, sun] = [icons.first(), icons.last()];
  await expect(moon).toBeVisible();
  await expect(sun).toBeHidden();

  await page.getByRole('button', { name: 'Đổi nền sáng, tối' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(moon).toBeHidden();
  await expect(sun).toBeVisible();
});

test('a change of language keeps the theme and logs no error', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await open(page, '/vi');
  await page.getByRole('button', { name: 'Đổi nền sáng, tối' }).click();
  await page.getByRole('button', { name: /Tiếng Việt/ }).click();
  await page.getByRole('menuitemradio', { name: 'English' }).click();

  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole('button', { name: 'Switch light or dark' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(errors.filter((text) => text.includes('script tag') || text.includes('hydrat'))).toEqual(
    [],
  );
});

test('on a phone the menu holds the language, the theme and the way to sign in', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, '/vi');
  const header = page.getByRole('banner');
  await expect(header.getByRole('link')).toHaveCount(1);
  await expect(header.getByRole('button')).toHaveCount(1);

  const menu = page.getByRole('dialog', { name: 'Menu' });
  await header.getByRole('button', { name: 'Mở menu' }).click();
  await expect(menu.getByRole('link', { name: 'Đăng nhập' })).toHaveAttribute('href', '/vi/login');
  await expect(menu.getByRole('radiogroup', { name: 'Giao diện' }).getByRole('radio')).toHaveCount(
    2,
  );
  await menu.getByRole('radio', { name: 'Tối' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await menu.getByRole('radio', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en$/);

  await signInAsPatient(page);
  await page.goto('/vi');
  await header.getByRole('button', { name: 'Mở menu' }).click();
  await expect(menu.getByRole('link', { name: 'Trang của tôi' })).toHaveAttribute(
    'href',
    '/vi/patient',
  );
  await expect(menu.getByRole('link', { name: 'Đăng nhập' })).toHaveCount(0);
});
