'use client';

import { useTranslations } from 'next-intl';
import { FunnelIcon, PlusIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { AdminScheduleSlot } from '@/types';
import { STATUS_STYLES } from './schedule.types';
import { useDoctorName } from '@/hooks/useDoctorName';

export type { VisibleDoctor } from './schedule.types';

type ViewMode = 'week' | 'day';

type Props = {
  viewMode: ViewMode;
  onViewModeChange: (m: ViewMode) => void;
  dateLabel: string;
  isTodayPeriod: boolean;
  filterStatus: string;
  filterDoctorId: string;
  doctors: AdminScheduleSlot['doctor'][];
  onGoBack: () => void;
  onGoNext: () => void;
  onGoToday: () => void;
  onFilterStatusChange: (v: string) => void;
  onFilterDoctorChange: (id: string) => void;
  onAddSlot: () => void;
};

const FILTER_STATUS_VALUES = ['scheduled', 'completed', 'canceled'] as const;

export function ScheduleToolbar({
  viewMode, onViewModeChange,
  dateLabel, isTodayPeriod,
  filterStatus, filterDoctorId, doctors,
  onGoBack, onGoNext, onGoToday,
  onFilterStatusChange, onFilterDoctorChange,
  onAddSlot,
}: Props) {
  const tMs = useTranslations('adminSchedules.masterSchedule');
  const doctorName = useDoctorName();

  return (
    <div className="p-6 border-b border-border flex flex-wrap justify-between items-center gap-3 shrink-0">
      {/* Left: title + view toggle + navigation */}
      <div className="flex items-center gap-3 flex-wrap">
        <h3 className="text-lg font-bold text-foreground">{tMs('title')}</h3>

        {/* View toggle */}
        <div className="flex items-center bg-muted rounded-lg p-1">
          {(['week', 'day'] as ViewMode[]).map((m) => (
            <Button
              key={m}
              variant="ghost"
              size="sm"
              onClick={() => onViewModeChange(m)}
              className={cn(
                'h-7 px-3 rounded-md text-xs font-bold transition-colors cursor-pointer',
                viewMode === m
                  ? 'bg-card shadow-sm text-foreground hover:bg-card hover:text-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-transparent',
              )}
            >
              {tMs(m)}
            </Button>
          ))}
        </div>

        {/* Date navigation */}
        <div className="flex items-center gap-1">
          <button
            onClick={onGoBack}
            title={viewMode === 'week' ? tMs('prevWeek') : tMs('prevDay')}
            className="size-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:bg-surface hover:text-foreground transition-colors cursor-pointer"
          >
            <CaretLeftIcon size={14} />
          </button>
          <button
            onClick={onGoToday}
            disabled={isTodayPeriod}
            className={cn(
              'h-8 px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer',
              isTodayPeriod
                ? 'border-transparent text-muted-foreground cursor-default'
                : 'border-border text-muted-foreground hover:bg-soft hover:text-primary hover:border-primary',
            )}
          >
            {tMs('today')}
          </button>
          <button
            onClick={onGoNext}
            title={viewMode === 'week' ? tMs('nextWeek') : tMs('nextDay')}
            className="size-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:bg-surface hover:text-foreground transition-colors cursor-pointer"
          >
            <CaretRightIcon size={14} />
          </button>
        </div>

        <div className="text-sm font-semibold text-muted-foreground">{dateLabel}</div>
      </div>

      {/* Right: filters + add */}
      <div className="flex gap-2 flex-wrap">
        {/* Doctor filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'h-9 px-4 rounded-xl text-sm font-bold transition-all cursor-pointer',
                filterDoctorId !== 'all'
                  ? 'border-primary text-primary bg-soft hover:bg-soft'
                  : 'text-muted-foreground border-border hover:bg-surface hover:text-foreground',
              )}
            >
              <FunnelIcon size={16} weight={filterDoctorId !== 'all' ? 'fill' : 'regular'} />
              {tMs('filterDoctor')}
              {filterDoctorId !== 'all' && (
                <span className="size-4 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">1</span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="text-xs text-muted-foreground font-medium">
              {tMs('filterDoctor')}
            </DropdownMenuLabel>
            <DropdownMenuCheckboxItem
              checked={filterDoctorId === 'all'}
              onCheckedChange={() => onFilterDoctorChange('all')}
              className="cursor-pointer font-medium"
            >
              {tMs('allDoctors')}
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            {doctors.map((doc) => doc && (
              <DropdownMenuCheckboxItem
                key={doc.id}
                checked={filterDoctorId === doc.id}
                onCheckedChange={() => onFilterDoctorChange(filterDoctorId === doc.id ? 'all' : doc.id)}
                className="cursor-pointer"
              >
                {doctorName(doc.fullName)}
              </DropdownMenuCheckboxItem>
            ))}
            {filterDoctorId !== 'all' && (
              <>
                <DropdownMenuSeparator />
                <button
                  onClick={() => onFilterDoctorChange('all')}
                  className="w-full text-center text-xs text-muted-foreground hover:text-destructive py-1.5 transition-colors cursor-pointer font-medium"
                >
                  {tMs('clearDoctorFilter')}
                </button>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Status filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'h-9 px-4 rounded-xl text-sm font-bold transition-all cursor-pointer',
                filterStatus !== 'all'
                  ? 'border-primary text-primary bg-soft hover:bg-soft'
                  : 'text-muted-foreground border-border hover:bg-surface hover:text-foreground',
              )}
            >
              <FunnelIcon size={16} weight={filterStatus !== 'all' ? 'fill' : 'regular'} />
              {tMs('filter')}
              {filterStatus !== 'all' && (
                <span className="size-4 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">1</span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="text-xs text-muted-foreground font-medium">
              {tMs('status')}
            </DropdownMenuLabel>
            {FILTER_STATUS_VALUES.map((value) => {
              const styles = STATUS_STYLES[value];
              const isActive = filterStatus === value;
              return (
                <DropdownMenuCheckboxItem
                  key={value}
                  checked={isActive}
                  onCheckedChange={() => onFilterStatusChange(isActive ? 'all' : value)}
                  className="cursor-pointer"
                >
                  <span className={cn('inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border', styles.wrapper)}>
                    <span className={cn('size-1.5 rounded-full', styles.dot)} />
                    {tMs(`filterOptions.${value}`)}
                  </span>
                </DropdownMenuCheckboxItem>
              );
            })}
            {filterStatus !== 'all' && (
              <>
                <DropdownMenuSeparator />
                <button
                  onClick={() => onFilterStatusChange('all')}
                  className="w-full text-center text-xs text-muted-foreground hover:text-destructive py-1.5 transition-colors cursor-pointer font-medium"
                >
                  {tMs('clearAll')}
                </button>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Add slot */}
        <Button
          onClick={onAddSlot}
          className="h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 transition-all shadow-md cursor-pointer"
        >
          <PlusIcon size={16} /> {tMs('addSlot')}
        </Button>
      </div>
    </div>
  );
}
