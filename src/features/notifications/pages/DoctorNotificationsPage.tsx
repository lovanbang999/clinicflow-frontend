'use client';

import { BaseNotificationPage } from '@/features/notifications/components/BaseNotificationPage';

export default function DoctorNotificationsPage() {
  return <BaseNotificationPage role="DOCTOR" dashboardPath="/doctor" />;
}
