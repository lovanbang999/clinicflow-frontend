import { PatientPortalLayout } from '@/layouts/patient/PatientPortalLayout';

export default function PatientLayout({ children }: { children: React.ReactNode }) {
  return <PatientPortalLayout>{children}</PatientPortalLayout>;
}
