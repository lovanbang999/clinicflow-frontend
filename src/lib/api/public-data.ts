import { API_BASE_URL } from '@/lib/api/base-url';
import type { WeekdayCode } from '@/lib/weekdays';

/** Same address as the public pages show, and what the assistant says. */
export interface PublicClinic {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  licenseNumber?: string;
  openDays?: WeekdayCode[];
  openTime?: string;
  closeTime?: string;
  hasAssistant: boolean;
  medicalLead: { fullName: string; licenseNumber: string | null } | null;
}

/** The server can have a shorter way to the backend than the browser has. */
const SERVER_API_URL = process.env.API_INTERNAL_URL || API_BASE_URL;

/**
 * For the public pages, which the server writes. An answer is used again for
 * some seconds. Null when the backend does not answer: the page still opens.
 */
export async function publicData<T>(path: string, locale: string, seconds = 300): Promise<T | null> {
  try {
    const response = await fetch(`${SERVER_API_URL}${path}`, {
      headers: { 'Accept-Language': locale.split('-')[0] },
      next: { revalidate: seconds },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return null;
    return ((await response.json()) as { data?: T }).data ?? null;
  } catch {
    return null;
  }
}
