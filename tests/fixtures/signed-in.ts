import type { Page } from '@playwright/test';
import type { StaffRole } from '../../src/lib/auth/permissions';
import { staffUser } from './users';

/** Signs a staff member in without a backend: the page restores the session itself. */
export async function signInAs(page: Page, ...roles: StaffRole[]) {
  const user = staffUser(...roles);
  const token = `h.${btoa(JSON.stringify({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 900 }))}.s`;
  await page.addInitScript(
    (session) =>
      localStorage.setItem('auth-storage', JSON.stringify({ state: { session }, version: 1 })),
    { userId: user.id, accountType: user.accountType },
  );

  // The page and the API are on different ports, so cookies need these headers
  const answer = (path: string, data: unknown) =>
    page.route(path, (route) =>
      route.fulfill({
        json: { data },
        headers: {
          'access-control-allow-origin': route.request().headers().origin ?? '*',
          'access-control-allow-credentials': 'true',
          'access-control-allow-headers': 'authorization,content-type,accept-language',
        },
      }),
    );
  await answer('**/api/auth/refresh', { accessToken: token });
  await answer('**/api/auth/profile', user);
}
