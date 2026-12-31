import { test, expect, type Page, type TestInfo } from '@playwright/test';
import type { StaffRole } from '../../src/lib/auth/permissions';
import { signInAs, signInAsPatient } from '../fixtures/signed-in';

// en-XA is English made 40% longer. It only exists in development, like the test server
const LOCALES = ['vi', 'en', 'en-XA'] as const;
const VIETNAMESE = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
/** The currency sign is Vietnamese in every language. */
const withoutCurrency = (text: string) => text.replace(/\d\sđ/g, '');

const PUBLIC_PAGES = [
  '',
  '/services',
  '/doctors',
  '/about',
  '/privacy',
  '/booking-rules',
  '/terms',
  '/login',
  '/staff/login',
  '/display',
];
const STAFF_PAGES: [StaffRole, string][] = [
  ['RECEPTIONIST', '/staff/reception'],
  ['RECEPTIONIST', '/staff/requests'],
  ['RECEPTIONIST', '/staff/calendar'],
  ['RECEPTIONIST', '/staff/calls'],
  ['RECEPTIONIST', '/staff/schedule'],
  ['RECEPTIONIST', '/staff/patients'],
  ['CASHIER', '/staff/cashier'],
  ['NURSE', '/staff/vitals'],
  ['NURSE', '/staff/procedures'],
  ['DOCTOR', '/staff/doctor'],
  ['TECHNICIAN', '/staff/lab'],
  ['PHARMACIST', '/staff/pharmacy'],
  ['DOCTOR', '/staff/my-patients'],
  ['DOCTOR', '/staff/my-report'],
  ['DOCTOR', '/staff/profile'],
  ['OWNER', '/staff/overview'],
  ['OWNER', '/staff/reports'],
  ['OWNER', '/staff/team'],
  ['OWNER', '/staff/catalog'],
  ['OWNER', '/staff/settings'],
  ['OWNER', '/staff/compliance'],
  ['CLINICAL_LEAD', '/staff/review'],
  ['CLINICAL_LEAD', '/staff/incidents'],
  ['CLINICAL_LEAD', '/staff/report'],
];

/** Every page says that this is no real clinic. */
const LEARNING = { vi: /Dự án học tập/, en: /Learning project/, 'en-XA': null };

const PATIENT_PAGES = [
  '',
  '/book',
  '/services',
  '/bookings',
  '/records',
  '/meds',
  '/invoices',
  '/account',
  '/chat',
  '/notifications',
];

/** Nothing is wider than the page, and no button cuts its own text. */
async function expectNothingCut(page: Page) {
  const problems = await page.evaluate(() => {
    const found: string[] = [];
    const root = document.documentElement;
    if (root.scrollWidth > root.clientWidth + 1) found.push(`page is ${root.scrollWidth}px wide`);
    for (const button of document.querySelectorAll<HTMLElement>('button, [role=button], [role=tab]')) {
      const isMeantToCut = button.matches('.truncate, .sr-only') || button.querySelector('.truncate, .sr-only');
      if (button.offsetWidth && !isMeantToCut && button.scrollWidth > button.clientWidth + 1) {
        found.push(`button "${button.innerText.trim()}"`);
      }
    }
    return found;
  });
  expect(problems).toEqual([]);
}

async function attachScreenshot(page: Page, info: TestInfo) {
  await info.attach(info.title, { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
}

/** The API stays silent, so the only text on the page is the interface's own. */
async function open(page: Page, path: string) {
  // The development server can fail while it builds several pages at once
  await expect(async () => {
    expect((await page.goto(path))?.status()).toBe(200);
  }).toPass({ timeout: 20_000 });
  await expect(page.locator('main, form').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

for (const locale of LOCALES) {
  test.describe(locale, () => {
    test.beforeEach(({ page }) => page.route('**/api/**', (route) => route.abort()));

    for (const width of [1440, 390]) {
      for (const path of PUBLIC_PAGES) {
        test(`${path || '/'} fits at ${width}px`, async ({ page }, info) => {
          await page.setViewportSize({ width, height: 900 });
          await open(page, `/${locale}${path}`);
          await expect(page.locator('html')).toHaveAttribute('lang', locale);
          await expectNothingCut(page);
          const learning = LEARNING[locale];
          if (learning) await expect(page.getByText(learning).first()).toBeVisible();
          await attachScreenshot(page, info);
        });
      }
    }

    for (const width of [1440, 390]) {
      for (const path of PATIENT_PAGES) {
        test(`/patient${path} fits at ${width}px`, async ({ page }, info) => {
          await page.setViewportSize({ width, height: 900 });
          await signInAsPatient(page);
          await open(page, `/${locale}/patient${path}`);
          await expectNothingCut(page);
          if (locale === 'en') expect(withoutCurrency(await page.locator('main').innerText())).not.toMatch(VIETNAMESE);
          await attachScreenshot(page, info);
        });
      }
    }

    for (const width of [1440, 390]) {
      for (const [role, path] of STAFF_PAGES) {
        test(`${path} fits for ${role} at ${width}px`, async ({ page }, info) => {
          await page.setViewportSize({ width, height: 900 });
          await signInAs(page, role);
          await open(page, `/${locale}${path}`);
          await expectNothingCut(page);
          if (locale === 'en') expect(withoutCurrency(await page.locator('main').innerText())).not.toMatch(VIETNAMESE);
          await attachScreenshot(page, info);
        });
      }
    }
  });
}

test('switching the language keeps the page and what was typed', async ({ page }) => {
  await page.goto('/vi/staff/login');
  await page.locator('input').first().fill('letan.huong');
  await page.getByRole('button', { name: /ngôn ngữ/i }).click();
  await page
    .getByRole('menuitemradio', { name: 'English' })
    .or(page.getByRole('menuitem', { name: 'English' }))
    .click();

  await expect(page).toHaveURL(/\/en\/staff\/login/);
  await expect(page.locator('input').first()).toHaveValue('letan.huong');
});
