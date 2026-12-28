
import { RouteGuard } from '@/features/auth/components/RouteGuard';
import { DoctorDashboardLayout } from '@/layouts/doctor/DoctorDashboardLayout';

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RouteGuard allowedRoles={['DOCTOR']}>
      <DoctorDashboardLayout>{children}</DoctorDashboardLayout>
    </RouteGuard>
  );
}
