import type { Page } from '@playwright/test';
import type { StaffRole } from '../../src/lib/auth/permissions';
import doctorDay from './doctor-day.json';
import management from './management-day.json';
import staffDay from './staff-day.json';
import { answerWith, type Refusals } from './answers';
import { signInAs } from './signed-in';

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
  refuse: Refusals = {},
  /** On top of what was recorded. */
  more: Record<string, unknown> = {},
) {
  const answers = {
    '/notifications/me': { notifications: [], unreadCount: 0 },
    '/safety/alerts': { critical: [], diseases: [], severeIncidents: [] },
    ...day[desk],
    ...more,
  };
  await page.clock.setFixedTime(NOW);
  const sent = await answerWith(page, answers, refuse);
  await signInAs(page, role);
  await page.goto(`/vi${path}`);
  return sent;
}

export const consultPath = `/staff/consult/${Object.keys(day.queue)
  .find((path) => /^\/visits\/[0-9a-f-]{36}$/.test(path))!
  .split('/')
  .pop()}`;
