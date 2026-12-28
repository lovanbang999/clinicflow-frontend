'use client';

import { BaseNotificationPage } from '@/features/notifications/components/BaseNotificationPage';

export default function PatientNotificationsPage() {
  return <BaseNotificationPage role="PATIENT" dashboardPath="/patient" />;
}
