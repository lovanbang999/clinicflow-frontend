import { ScopedMessages } from '@/i18n/ScopedMessages';
import { PatientPortalLayout } from '@/layouts/patient/PatientPortalLayout';

export default function PatientLayout({ children }: { children: React.ReactNode }) {
  return (
    <ScopedMessages scope="patient">
      <PatientPortalLayout>{children}</PatientPortalLayout>
    </ScopedMessages>
  );
}
