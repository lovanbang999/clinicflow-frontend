import { PatientPortalLayout } from '@/layouts/patient/PatientPortalLayout';
import { RouteGuard } from '@/features/auth/components/RouteGuard';

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RouteGuard allowedRoles={['PATIENT']}>
      <PatientPortalLayout>{children}</PatientPortalLayout>
    </RouteGuard>
  );
}
