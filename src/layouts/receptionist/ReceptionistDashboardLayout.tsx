'use client';

import { ReceptionistDashboardSidebar } from './ReceptionistDashboardSidebar';
import { ReceptionistDashboardHeader } from './ReceptionistDashboardHeader';

interface ReceptionistDashboardLayoutProps {
  children: React.ReactNode;
}

export function ReceptionistDashboardLayout({
  children,
}: ReceptionistDashboardLayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-[#f6f7f8]">
      <ReceptionistDashboardSidebar />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <ReceptionistDashboardHeader />
        <div className="flex-1 overflow-y-auto">{children}</div>
      </main>
    </div>
  );
}
