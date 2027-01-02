import { test, expect } from '@playwright/test';

// The page only exists in development, which is how the test server runs
for (const width of [1440, 390]) {
  test(`every component fits at ${width}px, light and dark`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/en/dev/ui');
    await expect(page.locator('[data-theme=light]').first()).toBeVisible();
    await expect(page.locator('[data-theme=dark]').first()).toBeAttached();
    await page.evaluate(() => document.fonts.ready);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    await info.attach('components', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
  });
}
