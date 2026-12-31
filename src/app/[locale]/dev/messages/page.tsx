import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import InboxPage from '@/features/dev-messages/pages/InboxPage';
import { ScopedMessages } from '@/i18n/ScopedMessages';
import { noIndexMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = noIndexMetadata;

/** Simulated text messages. Only while developing. */
export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return (
    <ScopedMessages scope="auth">
      <InboxPage />
    </ScopedMessages>
  );
}
