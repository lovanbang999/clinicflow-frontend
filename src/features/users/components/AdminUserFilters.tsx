'use client';

import { useTranslations } from 'next-intl';
import {
  FunnelIcon,
  PlusIcon,
  XIcon,
  MagnifyingGlassIcon,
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
import { STAFF_ROLES, type StaffRole } from '@/lib/auth/permissions';

type Status = 'Active' | 'Inactive';

const ALL_STATUSES: Status[] = ['Active', 'Inactive'];

const STATUS_STYLES: Record<Status, { wrapper: string; dot: string }> = {
  Active: {
    wrapper: 'bg-done-soft text-done border-done/25',
    dot: 'bg-done',
  },
  Inactive: {
    wrapper: 'bg-destructive-soft text-destructive border-destructive/25',
    dot: 'bg-destructive',
  },
};

interface AdminUserFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  selectedRoles: Set<StaffRole>;
  selectedStatuses: Set<Status>;
  onToggleRole: (role: StaffRole) => void;
  onToggleStatus: (status: Status) => void;
  onClearFilters: () => void;
  onAdd: () => void;
}

export function AdminUserFilters({
  search,
  onSearchChange,
  selectedRoles,
  selectedStatuses,
  onToggleRole,
  onToggleStatus,
  onClearFilters,
  onAdd,
}: AdminUserFiltersProps) {
  const t = useTranslations('adminUsers');
  const tRoles = useTranslations('domain.roles');
  const hasActiveFilters = selectedRoles.size > 0 || selectedStatuses.size > 0;
  const activeFilterCount = selectedRoles.size + selectedStatuses.size;

  return (
    <div className="p-6 border-b border-border flex justify-between items-center gap-4 flex-wrap">
      <div>
        <h3 className="text-lg font-bold text-foreground">{t('table.title')}</h3>
        <p className="text-muted-foreground text-sm font-medium mt-1">
          {t('table.subtitle')}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative w-56">
          <MagnifyingGlassIcon
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            placeholder={t('table.searchPlaceholder')}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-surface border border-border rounded-xl py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all"
          />
        </div>

        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-soft text-primary rounded-lg text-xs font-semibold hover:bg-soft transition-all cursor-pointer"
          >
            <XIcon size={12} />
            {t('table.clear')} ({activeFilterCount})
          </button>
        )}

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
              {hasActiveFilters && (
                <span className="size-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="text-xs text-muted-foreground font-medium">
              {t('table.columns.role')}
            </DropdownMenuLabel>
            {STAFF_ROLES.map((role) => (
              <DropdownMenuCheckboxItem
                key={role}
                checked={selectedRoles.has(role)}
                onCheckedChange={() => onToggleRole(role)}
                className="cursor-pointer"
              >
                {tRoles(role)}
              </DropdownMenuCheckboxItem>
            ))}

            <DropdownMenuSeparator />

            <DropdownMenuLabel className="text-xs text-muted-foreground font-medium">
              {t('table.columns.status')}
            </DropdownMenuLabel>
            {ALL_STATUSES.map((status) => {
              const s = STATUS_STYLES[status];
              return (
                <DropdownMenuCheckboxItem
                  key={status}
                  checked={selectedStatuses.has(status)}
                  onCheckedChange={() => onToggleStatus(status)}
                  className="cursor-pointer"
                >
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border',
                      s.wrapper,
                    )}
                  >
                    <span className={cn('size-1.5 rounded-full', s.dot)} />
                    {t(`table.statuses.${status}`)}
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

        <button
          type="button"
          onClick={onAdd}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <PlusIcon size={18} />
          {t('addUser.button')}
        </button>
      </div>
    </div>
  );
}
