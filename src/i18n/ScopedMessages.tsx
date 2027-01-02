import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import type { AppMessages } from './messages';
import { MESSAGE_SCOPES, type MessageScope } from './scopes';

/** Gives the client components below it the texts of one part of the app. */
export async function ScopedMessages({
  scope,
  children,
}: {
  scope: MessageScope;
  children: React.ReactNode;
}) {
  const all = await getMessages();
  const texts = Object.fromEntries(
    MESSAGE_SCOPES[scope].map((group) => [group, all[group]]),
  ) as Partial<AppMessages>;
  return <NextIntlClientProvider messages={texts}>{children}</NextIntlClientProvider>;
}
