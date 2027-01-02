import { ScopedMessages } from '@/i18n/ScopedMessages';
import { PatientPortalLayout } from '@/layouts/patient/PatientPortalLayout';
import { publicData, type PublicClinic } from '@/lib/api/public-data';

interface PatientLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function PatientLayout({ children, params }: PatientLayoutProps) {
  const clinic = await publicData<PublicClinic>('/public/clinic', (await params).locale, 60);
  return (
    <ScopedMessages scope="patient">
      <PatientPortalLayout hasAssistant={clinic?.hasAssistant ?? true}>{children}</PatientPortalLayout>
    </ScopedMessages>
  );
}
