'use client';

import { BaseNotificationPage } from '@/features/notifications/components/BaseNotificationPage';

export default function AdminNotificationsPage() {
  return <BaseNotificationPage role="ADMIN" dashboardPath="/admin" />;
}
