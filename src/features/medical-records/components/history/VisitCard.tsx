'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ChevronDown, Stethoscope } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PatientHistoryItem, VisitTab } from '@/features/medical-records/types/history.types';
import { VisitLabsTab } from './VisitLabsTab';
import { VisitPrescriptionTab } from './VisitPrescriptionTab';
import { VisitSummaryTab } from './VisitSummaryTab';
import { formatVisitDate, getVisitLabResults } from '@/features/medical-records/utils/visit-history.utils';
import { useDoctorName } from '@/hooks/useDoctorName';

const STATUS_BADGE = {
  cancelled: {
    labelKey: 'cancelled',
    className: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400 border-red-100 dark:border-red-900/20',
  },
  completed: {
    labelKey: 'completed',
    className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/20',
  },
  inProgress: {
    labelKey: 'inProgress',
    className: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border-amber-100 dark:border-amber-900/20',
  },
};

function getStatusBadge(visit: PatientHistoryItem) {
  if (visit.booking?.status === 'CANCELLED') return STATUS_BADGE.cancelled;
  if (visit.visitStep === 'COMPLETED' || visit.booking?.status === 'COMPLETED') return STATUS_BADGE.completed;
  return STATUS_BADGE.inProgress;
}

interface TabButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
  count?: number;
  countClassName?: string;
}

function TabButton({ label, isActive, onClick, count = 0, countClassName }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'pb-2.5 text-xs md:text-sm font-bold border-b-2 transition-all relative cursor-pointer',
        isActive
          ? 'border-blue-500 text-blue-600 dark:text-blue-400'
          : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300',
      )}
    >
      {label}
      {count > 0 && (
        <span className={cn('ml-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-black', countClassName)}>
          {count}
        </span>
      )}
    </button>
  );
}

interface VisitCardProps {
  visit: PatientHistoryItem;
  isExpanded: boolean;
  onToggle: () => void;
}

export function VisitCard({ visit, isExpanded, onToggle }: VisitCardProps) {
  const tEmr = useTranslations('emr');
  const t = useTranslations('emr.history.tabs');
  const doctorName = useDoctorName();
  const locale = useLocale();
  const [activeTab, setActiveTab] = useState<VisitTab>('summary');
  const labResults = useMemo(() => getVisitLabResults(visit), [visit]);
  const status = getStatusBadge(visit);
  const isCancelled = visit.booking?.status === 'CANCELLED';

  return (
    <div className={`bg-white dark:bg-slate-900 border rounded-2xl mb-3 overflow-hidden transition-all duration-350 ${
      isExpanded 
        ? 'border-blue-400 dark:border-blue-500/50 shadow-md ring-1 ring-blue-400/20' 
        : 'border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700 shadow-sm'
    }`}>
      {/* Card Header */}
      <div 
        className="p-4 md:p-5 flex items-center gap-3 md:gap-4 select-none cursor-pointer"
        onClick={onToggle}
      >
        <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
          isCancelled 
            ? 'bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400' 
            : 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400'
        }`}>
          <Stethoscope className="w-5 h-5 md:w-6 md:h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[14px] md:text-base font-bold text-slate-850 dark:text-white leading-tight mb-1 truncate">
            {visit.booking?.service?.name || tEmr('history.generalVisit')}
          </div>
          <div className="text-[11px] md:text-sm text-slate-500 truncate flex items-center gap-2">
            <span>{formatVisitDate(visit.createdAt, locale)}</span>
            <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700"></span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">{doctorName(visit.booking?.doctor?.fullName) || '—'}</span>
          </div>
        </div>
        
        <div className={cn('rounded-full px-2.5 py-1 text-[10px] md:text-xs font-bold shrink-0 border', status.className)}>
          {t(status.labelKey)}
        </div>
        
        <ChevronDown className={`w-4 h-4 md:w-5 md:h-5 shrink-0 transition-transform text-slate-400 duration-300 ${isExpanded ? 'rotate-180 text-blue-500' : ''}`} />
      </div>

      {/* Expanded Content with beautiful Tabs */}
      {isExpanded && (
        <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10 p-4 md:p-6 space-y-5">
          {/* Tabs Menu */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
            <TabButton label={t('summary')} isActive={activeTab === 'summary'} onClick={() => setActiveTab('summary')} />
            <TabButton
              label={t('labs')}
              isActive={activeTab === 'labs'}
              onClick={() => setActiveTab('labs')}
              count={labResults.length}
              countClassName="bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
            />
            <TabButton
              label={t('prescription')}
              isActive={activeTab === 'prescription'}
              onClick={() => setActiveTab('prescription')}
              count={visit.prescription?.items?.length}
              countClassName="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
            />
          </div>

          {activeTab === 'summary' && <VisitSummaryTab visit={visit} />}
          {activeTab === 'labs' && <VisitLabsTab results={labResults} />}
          {activeTab === 'prescription' && <VisitPrescriptionTab prescription={visit.prescription} />}
        </div>
      )}
    </div>
  );
}
