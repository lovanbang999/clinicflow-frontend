import type { Page } from '@playwright/test';
import type { StaffRole } from '../../src/lib/auth/permissions';
import doctorDay from './doctor-day.json';
import management from './management-day.json';
import staffDay from './staff-day.json';
import { signInAs } from './signed-in';

export interface Sent {
  method: string;
  path: string;
  body: Record<string, unknown>;
}

const day = { ...staffDay, ...management, ...doctorDay };

/** The moment the demo day was recorded, so waiting times and "today" stay right. */
const NOW = new Date('2026-12-30T11:20:00Z');

/**
 * Opens a screen with answers recorded from the real backend (`yarn db:seed` data).
 * Returns what the screen sent, to check the main path without a backend.
 */
export async function openStaffScreen(
  page: Page,
  role: StaffRole,
  desk: keyof typeof day,
  path: string,
  refuse: Record<string, { messageCode: string; params?: Record<string, string> }> = {},
) {
  const sent: Sent[] = [];
  const answers: Record<string, unknown> = {
    '/notifications/me': { notifications: [], unreadCount: 0 },
    '/safety/alerts': { critical: [], diseases: [], severeIncidents: [] },
    ...day[desk],
  };
  await page.clock.setFixedTime(NOW);
  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const place = url.pathname.replace(/^.*?\/api/, '');
    const headers = {
      'access-control-allow-origin': request.headers().origin ?? '*',
      'access-control-allow-credentials': 'true',
      'access-control-allow-headers': 'authorization,content-type,accept-language',
      'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE',
    };
    if (request.method() === 'GET') {
      return route.fulfill({ json: { data: answers[place] ?? [] }, headers });
    }
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    sent.push({ method: request.method(), path: place, body: request.postDataJSON() ?? {} });
    const refusal = refuse[place.split('/').pop() ?? ''];
    if (refusal) return route.fulfill({ status: 422, json: { statusCode: 422, ...refusal }, headers });
    const visit = /^\/visits\/[^/]+/.exec(place)?.[0] ?? '';
    return route.fulfill({ json: { data: answers[`${request.method()} ${place}`] ?? answers[visit] ?? {} }, headers });
  });
  await signInAs(page, role);
  await page.goto(`/vi${path}`);
  return sent;
}

export const consultPath = `/staff/consult/${Object.keys(day.queue)
  .find((path) => /^\/visits\/[0-9a-f-]{36}$/.test(path))!
  .split('/')
  .pop()}`;
