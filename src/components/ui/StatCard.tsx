'use client';

import type React from 'react';

interface StatCardProps {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value: React.ReactNode;
  borderClass?: string;
}

/**
 * Reusable stat card component for dashboard panels.
 * Eliminates DRY violations in DoctorStatsPanel and similar grids.
 */
export function StatCard({ icon, iconBg, label, value, borderClass = '' }: StatCardProps) {
  return (
    <div
      className={`flex items-center gap-3 rounded-2xl bg-card p-4 shadow-card ${borderClass}`}
    >
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
        {icon}
      </div>
      <div>
        <p className="text-xl font-bold leading-none">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
