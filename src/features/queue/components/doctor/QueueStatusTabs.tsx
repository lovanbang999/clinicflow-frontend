'use client';

import { useTranslations } from 'next-intl';
import { BookingStatus } from '@/types';

export type FilterType =
  | 'IN_EXAM'
  | 'WAITING_RESULTS'
  | BookingStatus.CHECKED_IN
  | BookingStatus.COMPLETED
  | BookingStatus.NO_SHOW;

interface QueueStatusTabsProps {
  active: FilterType;
  onChange: (id: FilterType) => void;
  stats: {
    waiting: number;
    inExam: number;
    waitingResults: number;
    completed: number;
    noShow: number;
  };
}

export function QueueStatusTabs({ active, onChange, stats }: QueueStatusTabsProps) {
  const t = useTranslations('doctorWorkspace.queueView');
  const tabs = [
    { id: BookingStatus.CHECKED_IN, label: t('stats.waiting'), count: stats.waiting },
    { id: 'IN_EXAM', label: t('stats.inExam'), count: stats.inExam },
    { id: 'WAITING_RESULTS', label: t('stats.waitingResults'), count: stats.waitingResults },
    { id: BookingStatus.COMPLETED, label: t('stats.completed'), count: stats.completed },
    { id: BookingStatus.NO_SHOW, label: t('stats.noShow'), count: stats.noShow },
  ];

  return (
    <div className="flex items-center gap-2 p-1 bg-muted rounded-xl w-fit overflow-x-auto no-scrollbar border border-border">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id as FilterType)}
          className={`cursor-pointer whitespace-nowrap px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transition-all ${active === tab.id ? 'bg-card shadow-md text-primary' : 'text-muted-ink hover:bg-card/50'
            }`}
        >
          {tab.label}
          <span
            className={`flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-md text-xs font-bold ${active === tab.id ? 'bg-primary text-primary-foreground' : 'bg-fill-strong text-muted-ink'
              }`}
          >
            {tab.count}
          </span>
        </button>
      ))}
    </div>
  );
}
