'use client';

import { useTranslations } from 'next-intl';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  FunnelIcon,
  DownloadSimpleIcon,
  XIcon,
} from '@phosphor-icons/react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import {
  ALL_GENDERS,
  ALL_STATUSES,
  ALL_BLOOD_TYPES,
  GENDER_STYLES,
  STATUS_STYLES,
  BLOOD_TYPE_STYLES,
  type PatientGender,
  type PatientStatus,
  type BloodType,
} from './types';

type PatientFiltersProps = {
  search: string;
  onSearchChange: (val: string) => void;
  selectedGenders: Set<PatientGender>;
  selectedStatuses: Set<PatientStatus>;
  selectedBloodTypes: Set<BloodType>;
  onToggleGender: (g: PatientGender) => void;
  onToggleStatus: (s: PatientStatus) => void;
  onToggleBloodType: (bt: BloodType) => void;
  onClearFilters: () => void;
  onAddPatient?: () => void;
  onExport?: () => void;
};

export function PatientFilters({
  search,
  onSearchChange,
  selectedGenders,
  selectedStatuses,
  selectedBloodTypes,
  onToggleGender,
  onToggleStatus,
  onToggleBloodType,
  onClearFilters,
  onAddPatient,
  onExport,
}: PatientFiltersProps) {
  const t = useTranslations('adminPatients');

  const activeFilterCount =
    selectedGenders.size + selectedStatuses.size + selectedBloodTypes.size;
  const hasActiveFilters = activeFilterCount > 0;

  return (
    <div className="px-6 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      {/* Table title */}
      <h3 className="font-bold text-foreground text-base shrink-0">
        {t('table.title')}
      </h3>

      {/* Right side: search + action buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative">
          <MagnifyingGlassIcon
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('table.searchPlaceholder')}
            className="pl-9 pr-4 py-2 bg-surface border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary w-64 transition-all"
          />
        </div>

        {/* Clear chip — appears when filters are active */}
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-soft text-primary rounded-lg text-xs font-semibold hover:bg-soft transition-all cursor-pointer"
          >
            <XIcon size={12} />
            {t('table.clear')} ({activeFilterCount})
          </button>
        )}

        {/* Filter dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                'flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-semibold transition-all cursor-pointer',
                hasActiveFilters
                  ? 'border-primary text-primary bg-soft hover:bg-soft'
                  : 'border-border text-muted-foreground hover:bg-surface hover:text-foreground',
              )}
            >
              <FunnelIcon size={16} weight={hasActiveFilters ? 'fill' : 'regular'} />
              {t('table.filter')}
              {activeFilterCount > 0 && (
                <span className="size-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-52">
            {/* Gender */}
            <DropdownMenuLabel className="text-xs text-muted-foreground font-medium">
              {t('table.columns.gender')}
            </DropdownMenuLabel>
            {ALL_GENDERS.map((g) => (
              <DropdownMenuCheckboxItem
                key={g}
                checked={selectedGenders.has(g)}
                onCheckedChange={() => onToggleGender(g)}
                className="cursor-pointer"
              >
                <span
                  className={cn(
                    'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
                    GENDER_STYLES[g],
                  )}
                >
                  {t(`table.genders.${g}`)}
                </span>
              </DropdownMenuCheckboxItem>
            ))}

            <DropdownMenuSeparator />

            {/* Status */}
            <DropdownMenuLabel className="text-xs text-muted-foreground font-medium">
              {t('table.columns.status')}
            </DropdownMenuLabel>
            {ALL_STATUSES.map((s) => {
              const styles = STATUS_STYLES[s];
              return (
                <DropdownMenuCheckboxItem
                  key={s}
                  checked={selectedStatuses.has(s)}
                  onCheckedChange={() => onToggleStatus(s)}
                  className="cursor-pointer"
                >
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border',
                      styles.wrapper,
                    )}
                  >
                    <span className={cn('size-1.5 rounded-full', styles.dot)} />
                    {t(`table.statuses.${s}`)}
                  </span>
                </DropdownMenuCheckboxItem>
              );
            })}

            <DropdownMenuSeparator />

            {/* Blood Type */}
            <DropdownMenuLabel className="text-xs text-muted-foreground font-medium">
              {t('table.columns.blood')}
            </DropdownMenuLabel>
            {ALL_BLOOD_TYPES.map((bt) => (
              <DropdownMenuCheckboxItem
                key={bt}
                checked={selectedBloodTypes.has(bt)}
                onCheckedChange={() => onToggleBloodType(bt)}
                className="cursor-pointer"
              >
                <span
                  className={cn(
                    'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
                    BLOOD_TYPE_STYLES[bt],
                  )}
                >
                  {bt}
                </span>
              </DropdownMenuCheckboxItem>
            ))}

            {hasActiveFilters && (
              <>
                <DropdownMenuSeparator />
                <button
                  onClick={onClearFilters}
                  className="w-full text-center text-xs text-muted-foreground hover:text-destructive py-1.5 transition-colors cursor-pointer font-medium"
                >
                  {t('table.clearAll')}
                </button>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Add Patient */}
        <button
          onClick={onAddPatient}
          className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold rounded-xl transition-all shadow-sm cursor-pointer"
        >
          <PlusIcon size={16} />
          {t('table.addPatient')}
        </button>

        {/* Export */}
        <button
          onClick={onExport}
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted-foreground border border-border rounded-xl hover:bg-surface transition-colors cursor-pointer"
        >
          <DownloadSimpleIcon size={16} />
          {t('table.export')}
        </button>
      </div>
    </div>
  );
}
