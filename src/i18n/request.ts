import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { CLINIC_TIMEZONE } from '@/lib/utils/clinic-date';
import { withBrand } from './brand';
import { MESSAGE_FILES, type AppMessages } from './messages';
import { pseudoMessages } from './pseudo';
import { PSEUDO_LOCALE, routing } from './routing';

export async function loadMessages(locale: string): Promise<AppMessages> {
  const folder = locale === PSEUDO_LOCALE ? 'en' : locale;
  const groups = await Promise.all(
    Object.entries(MESSAGE_FILES).map(async ([group, file]) => {
      const texts = await import(`../../messages/${folder}/${file}.json`);
      return [group, texts.default];
    }),
  );
  const messages = withBrand(Object.fromEntries(groups)) as AppMessages;
  return locale === PSEUDO_LOCALE ? pseudoMessages(messages) : messages;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  return { locale, timeZone: CLINIC_TIMEZONE, messages: await loadMessages(locale) };
});
