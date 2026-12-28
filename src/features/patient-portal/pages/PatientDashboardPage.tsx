'use client';

import { useDashboard } from '@/features/analytics/hooks/useDashboard';
import { PatientWelcomeBanner } from '@/features/patient-portal/components/PatientWelcomeBanner';
import { PatientStatsGrid } from '@/features/patient-portal/components/PatientStatsGrid';
import { NextAppointmentCard } from '@/features/patient-portal/components/NextAppointmentCard';
import { RecentActivityList } from '@/features/patient-portal/components/RecentActivityList';
import { QuickActionBar } from '@/features/patient-portal/components/QuickActionBar';
import { PatientVisitTrendChart } from '@/features/analytics/components/PatientVisitTrendChart';
import { PatientTopDiseasesChart } from '@/features/analytics/components/PatientTopDiseasesChart';
import { PatientSpendingCard } from '@/features/analytics/components/PatientSpendingCard';
import { ChatWidget } from '@/features/chat/components/ChatWidget';
import { RecentInvoicesWidget } from '@/features/billing/components/patient/RecentInvoicesWidget';

export default function PatientDashboardPage() {
  const { data } = useDashboard();

  return (
    <div className="space-y-6 md:space-y-10 pb-10">
      <PatientWelcomeBanner />
      
      <QuickActionBar />

      <PatientStatsGrid />

      {/* Analytics: Visit Trend + Top Diseases + Spending */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <PatientVisitTrendChart />
        </div>
        <PatientSpendingCard />
      </section>

      <PatientTopDiseasesChart />

      <NextAppointmentCard nextBooking={data?.nextBooking} />

      {/* Two columns: Recent Activity & Recent Invoices */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        <RecentActivityList />
        <RecentInvoicesWidget />
      </section>

      {/* Chat Widget */}
      <ChatWidget />
    </div>
  );
}
