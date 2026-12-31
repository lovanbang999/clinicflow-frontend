'use client';

import { BaseNotificationPage } from '@/features/notifications/components/BaseNotificationPage';
import { PatientPage } from '@/features/patient-area/components/PatientPage';

export default function PatientNotificationsPage() {
  return <BaseNotificationPage Frame={PatientPage} />;
}
