import { ReceptionistDashboardLayout } from '@/layouts/receptionist/ReceptionistDashboardLayout';
import { RouteGuard } from '@/features/auth/components/RouteGuard';

export default function ReceptionistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RouteGuard allowedRoles={['RECEPTIONIST']}>
      <ReceptionistDashboardLayout>{children}</ReceptionistDashboardLayout>
    </RouteGuard>
  );
}
