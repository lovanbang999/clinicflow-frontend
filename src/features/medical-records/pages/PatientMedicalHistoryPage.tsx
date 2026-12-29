'use client';

import { useTranslations } from 'next-intl';
import { MagnifyingGlassIcon, StethoscopeIcon } from '@phosphor-icons/react';
import { HistoryPagination } from '@/features/medical-records/components/history/HistoryPagination';
import type { VisitStatusFilter } from '@/features/medical-records/types/history.types';
import { VisitCard } from '@/features/medical-records/components/history/VisitCard';
import { Skeleton } from '@/components/ui/skeleton';
import { usePatientHistory } from '@/features/medical-records/hooks/usePatientHistory';

const STATUS_FILTERS: { labelKey: 'all' | 'completed' | 'pending' | 'cancelled'; value: VisitStatusFilter }[] = [
  { labelKey: 'all', value: 'ALL' },
  { labelKey: 'completed', value: 'COMPLETED' },
  { labelKey: 'pending', value: 'PENDING' },
  { labelKey: 'cancelled', value: 'CANCELLED' },
];

function FilterChip({ label, isActive, onClick }: { label: string; isActive: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all active:scale-[0.97] cursor-pointer ${
        isActive
          ? 'bg-primary border-primary text-primary-foreground shadow-sm'
          : 'bg-card text-muted-ink border-border hover:bg-surface '
      }`}
    >
      {label}
    </button>
  );
}

export default function PatientMedicalHistoryPage() {
  const t = useTranslations('patientOverview.medicalHistory');
  const tOverview = useTranslations('patientOverview');
  const tGreeting = useTranslations('booking');

  const hour = new Date().getHours();
  let greetingKey: 'pageGreetingMorning' | 'pageGreetingAfternoon' | 'pageGreetingEvening' = 'pageGreetingMorning';
  if (hour >= 12 && hour < 18) greetingKey = 'pageGreetingAfternoon';
  else if (hour >= 18 || hour < 5) greetingKey = 'pageGreetingEvening';
  
  const {
    groupedVisits,
    isEmpty,
    isLoading,
    total,
    totalPages,
    currentPage,
    setCurrentPage,
    activeFilter,
    setActiveFilter,
    searchTerm,
    setSearchTerm,
    expandedVisitId,
    toggleVisit,
  } = usePatientHistory();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs sm:text-sm text-primary font-medium">{tGreeting(greetingKey)}</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground leading-none">{t('title')}</h1>
          <p className="text-xs text-muted-foreground font-medium mt-1">
            {isLoading ? null : total > 0 ? t('subtitle', { count: total }) : t('noHistory')}
          </p>
        </div>
      </div>

      {/* Control panel: MagnifyingGlassIcon & Filters Card */}
      <div className="bg-card rounded-2xl border border-border p-4 md:p-5 shadow-xs space-y-4">
        {/* MagnifyingGlassIcon Field */}
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs md:text-sm rounded-xl border border-border bg-surface/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:bg-card transition-all outline-none"
          />
        </div>

        {/* Status Chips Row */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground block">
            {tOverview('filters.statusLabel')}
          </span>
          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map(({ labelKey, value }) => (
              <FilterChip
                key={value}
                label={t(`filters.${labelKey}`)}
                isActive={activeFilter === value}
                onClick={() => setActiveFilter(value)}
              />
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
      ) : isEmpty ? (
        <div className="bg-card rounded-2xl border border-border p-12 text-center shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <StethoscopeIcon size={32} className="text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-muted-ink mb-1">
            {t('emptyTitle')}
          </h3>
          <p className="text-sm text-muted-foreground max-w-[260px] leading-relaxed mx-auto">
            {t('emptyDesc')}
          </p>
        </div>
      ) : (
        <div className="-mx-4 sm:mx-0">
          <div className="px-4 sm:px-0 pt-2 pb-6 space-y-6">
            {Object.entries(groupedVisits).map(([monthKey, visits]) => (
              <div key={monthKey}>
                <div className="text-xs text-muted-foreground font-medium mb-3.5 pl-0.5 first-letter:uppercase">
                  {monthKey}
                </div>
                
                {visits.map((visit) => (
                  <VisitCard
                    key={visit.id}
                    visit={visit}
                    isExpanded={expandedVisitId === visit.id}
                    onToggle={() => toggleVisit(visit.id)}
                  />
                ))}
              </div>
            ))}
          </div>

          <HistoryPagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </div>
      )}
    </div>
  );
}
