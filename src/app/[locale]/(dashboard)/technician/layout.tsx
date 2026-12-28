import { RouteGuard } from '@/features/auth/components/RouteGuard';
import { TechnicianDashboardLayout } from '@/layouts/technician/TechnicianDashboardLayout';

export default function TechnicianLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RouteGuard allowedRoles={['TECHNICIAN']}>
      <TechnicianDashboardLayout>{children}</TechnicianDashboardLayout>
    </RouteGuard>
  );
}
