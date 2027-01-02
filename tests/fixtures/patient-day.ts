import type { Page } from '@playwright/test';
import type { User } from '../../src/types/user';
import { answerWith, type Refusals } from './answers';
import day from './patient-day.json';
import { signInAsPatient } from './signed-in';

export const patientDay = day;

/** Opens a patient screen with answers recorded from the real backend (`yarn db:seed` people). */
export async function openPatientScreen(
  page: Page,
  path: string,
  { locale = 'vi', refuse, answers }: { locale?: string; refuse?: Refusals; answers?: Record<string, unknown> } = {},
) {
  await page.clock.setFixedTime(new Date(day.now));
  const sent = await answerWith(page, { ...day.answers, ...answers }, refuse);
  await signInAsPatient(page, day.user as unknown as User);
  await page.goto(`/${locale}/patient${path}`);
  return sent;
}
