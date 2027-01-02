import { LANGUAGES, routing } from '@/i18n/routing';
import { apiClient } from './client';

type Language = (typeof LANGUAGES)[number];

const isLanguage = (value: unknown): value is Language =>
  LANGUAGES.some((language) => language === value);

const CHOSEN_KEY = 'sclinic-language';

/** The language the clinic writes to this person in, by email and in the app. */
export async function saveLanguage(locale: string): Promise<void> {
  if (isLanguage(locale)) await apiClient.patch('/users/me/locale', { locale });
}

/** Before signing in there is no profile to save to: remember the choice for this visit. */
export function rememberChoice(locale: string) {
  sessionStorage.setItem(CHOSEN_KEY, locale);
}

/**
 * The language right after signing in: the one just chosen, which is then saved,
 * otherwise the one in the profile.
 */
export function languageAfterSignIn(saved: string | undefined, current: string) {
  const chosen = sessionStorage.getItem(CHOSEN_KEY);
  sessionStorage.removeItem(CHOSEN_KEY);
  if (isLanguage(chosen)) {
    if (chosen !== saved) void saveLanguage(chosen).catch(() => {});
    return chosen;
  }
  if (isLanguage(saved)) return saved;
  return isLanguage(current) ? current : routing.defaultLocale;
}
