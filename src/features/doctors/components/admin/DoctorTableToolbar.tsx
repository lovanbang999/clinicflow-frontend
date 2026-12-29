'use client';

import { useTranslations } from 'next-intl';
import { FunnelIcon, UserPlusIcon, XIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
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
  ALL_SPECIALTIES,
  ALL_STATUSES,
  SPECIALTY_STYLES,
  STATUS_STYLES,
  type DoctorStatus,
  type Specialty,
} from './types';

type Props = {
  selectedSpecialties: Set<Specialty>;
  selectedStatuses: Set<DoctorStatus>;
  onToggleSpecialty: (sp: Specialty) => void;
  onToggleStatus: (st: DoctorStatus) => void;
  onClearFilters: () => void;
  onAddDoctor: () => void;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
};

export function DoctorTableToolbar({
  selectedSpecialties,
  selectedStatuses,
  onToggleSpecialty,
  onToggleStatus,
  onClearFilters,
  onAddDoctor,
  searchValue = '',
  onSearchChange,
}: Props) {
  const t = useTranslations('adminDoctors');

  const activeFilterCount = selectedSpecialties.size + selectedStatuses.size;
  const hasActiveFilters = activeFilterCount > 0;

  return (
    <div className="px-6 py-5 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      {/* Title */}
      <div>
        <h3 className="text-lg font-bold text-foreground">{t('table.title')}</h3>
        <p className="text-muted-foreground text-sm font-medium mt-0.5">{t('table.subtitle')}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Search by name */}
        <div className="relative">
          <MagnifyingGlassIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder={t('table.searchPlaceholder')}
            className="pl-9 pr-4 py-2 text-sm border border-border rounded-xl bg-surface focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all w-52"
          />
        </div>
        {/* Clear chip */}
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
              <FunnelIcon size={18} weight={hasActiveFilters ? 'fill' : 'regular'} />
              {t('table.filter')}
              {activeFilterCount > 0 && (
                <span className="size-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            {/* Specialty section */}
            <DropdownMenuLabel className="text-xs text-muted-foreground font-medium">
              {t('table.columns.specialty')}
            </DropdownMenuLabel>
            {ALL_SPECIALTIES.map((sp) => (
              <DropdownMenuCheckboxItem
                key={sp}
                checked={selectedSpecialties.has(sp)}
                onCheckedChange={() => onToggleSpecialty(sp)}
                className="cursor-pointer"
              >
                <span
                  className={cn(
                    'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
                    SPECIALTY_STYLES[sp] ?? 'bg-muted text-muted-ink border-border',
                  )}
                >
                  {t(`specialties.${sp}`)}
                </span>
              </DropdownMenuCheckboxItem>
            ))}

            <DropdownMenuSeparator />

            {/* Status section */}
            <DropdownMenuLabel className="text-xs text-muted-foreground font-medium">
              {t('table.columns.status')}
            </DropdownMenuLabel>
            {ALL_STATUSES.map((st) => {
              const styles = STATUS_STYLES[st];
              return (
                <DropdownMenuCheckboxItem
                  key={st}
                  checked={selectedStatuses.has(st)}
                  onCheckedChange={() => onToggleStatus(st)}
                  className="cursor-pointer"
                >
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border',
                      styles.wrapper,
                    )}
                  >
                    <span className={cn('size-1.5 rounded-full', styles.dot)} />
                    {t(`table.statuses.${st}`)}
                  </span>
                </DropdownMenuCheckboxItem>
              );
            })}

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

        {/* Add Doctor */}
        <button
          onClick={onAddDoctor}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all shadow-sm cursor-pointer"
        >
          <UserPlusIcon size={18} />
          {t('table.addDoctor')}
        </button>
      </div>
    </div>
  );
}
