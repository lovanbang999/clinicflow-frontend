import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SimulatorPage from '@/features/connections/pages/SimulatorPage';
import { ScopedMessages } from '@/i18n/ScopedMessages';
import { noIndexMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = noIndexMetadata;

/** Behaviour of the simulated systems. Only while developing. */
export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return (
    <ScopedMessages scope="dev">
      <SimulatorPage />
    </ScopedMessages>
  );
}
