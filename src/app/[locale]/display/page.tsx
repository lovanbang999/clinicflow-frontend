import type { Metadata } from 'next';
import DisplayPage from '@/features/display/pages/DisplayPage';
import { ScopedMessages } from '@/i18n/ScopedMessages';
import { noIndexMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = noIndexMetadata;

export default function Page() {
  return (
    <ScopedMessages scope="display">
      <DisplayPage />
    </ScopedMessages>
  );
}
