'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { CaretDownIcon, StethoscopeIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import type { PatientHistoryItem, VisitTab } from '@/features/medical-records/types/history.types';
import { VisitLabsTab } from './VisitLabsTab';
import { VisitPrescriptionTab } from './VisitPrescriptionTab';
import { VisitSummaryTab } from './VisitSummaryTab';
import { getVisitLabResults } from '@/features/medical-records/utils/visit-history.utils';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';

const STATUS_BADGE = {
  cancelled: {
    labelKey: 'cancelled',
    className: 'bg-destructive-soft text-destructive border-destructive/25 ',
  },
  completed: {
    labelKey: 'completed',
    className: 'bg-done-soft text-done border-done/25 ',
  },
  inProgress: {
    labelKey: 'inProgress',
    className: 'bg-warn-soft text-warn border-warn/25 ',
  },
} as const;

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
          ? 'border-primary text-primary '
          : 'border-transparent text-muted-foreground hover:text-muted-ink ',
      )}
    >
      {label}
      {count > 0 && (
        <span className={cn('ml-1.5 px-1.5 py-0.5 rounded-full text-xs font-bold', countClassName)}>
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
  const formats = useFormat();
  const doctorName = useDoctorName();
  const [activeTab, setActiveTab] = useState<VisitTab>('summary');
  const labResults = useMemo(() => getVisitLabResults(visit), [visit]);
  const status = getStatusBadge(visit);
  const isCancelled = visit.booking?.status === 'CANCELLED';

  return (
    <div className={`bg-card  border rounded-2xl mb-3 overflow-hidden transition-all duration-350 ${
      isExpanded 
        ? 'border-primary shadow-md ring-1 ring-primary/25' 
        : 'border-border hover:border-input shadow-sm'
    }`}>
      {/* Card Header */}
      <div 
        className="p-4 md:p-5 flex items-center gap-3 md:gap-4 select-none cursor-pointer"
        onClick={onToggle}
      >
        <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
          isCancelled 
            ? 'bg-destructive-soft text-destructive ' 
            : 'bg-soft text-primary '
        }`}>
          <StethoscopeIcon className="w-5 h-5 md:w-6 md:h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm md:text-base font-bold text-foreground leading-tight mb-1 truncate">
            {visit.booking?.service?.name || tEmr('history.generalVisit')}
          </div>
          <div className="text-xs md:text-sm text-muted-foreground truncate flex items-center gap-2">
            <span>{formats.dateTime(visit.createdAt)}</span>
            <span className="w-1 h-1 rounded-full bg-fill-strong"></span>
            <span className="font-semibold text-muted-ink">{doctorName(visit.booking?.doctor?.fullName) || '—'}</span>
          </div>
        </div>
        
        <div className={cn('rounded-full px-2.5 py-1 text-xs md:text-xs font-bold shrink-0 border', status.className)}>
          {t(status.labelKey)}
        </div>
        
        <CaretDownIcon className={`w-4 h-4 md:w-5 md:h-5 shrink-0 transition-transform text-muted-foreground duration-300 ${isExpanded ? 'rotate-180 text-primary' : ''}`} />
      </div>

      {/* Expanded Content with beautiful Tabs */}
      {isExpanded && (
        <div className="border-t border-border bg-surface/20 p-4 md:p-6 space-y-5">
          {/* Tabs Menu */}
          <div className="flex border-b border-border gap-6">
            <TabButton label={t('summary')} isActive={activeTab === 'summary'} onClick={() => setActiveTab('summary')} />
            <TabButton
              label={t('labs')}
              isActive={activeTab === 'labs'}
              onClick={() => setActiveTab('labs')}
              count={labResults.length}
              countClassName="bg-soft text-primary "
            />
            <TabButton
              label={t('prescription')}
              isActive={activeTab === 'prescription'}
              onClick={() => setActiveTab('prescription')}
              count={visit.prescription?.items?.length}
              countClassName="bg-done-soft text-done "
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
