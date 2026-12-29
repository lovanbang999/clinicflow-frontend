'use client';

import { useTranslations } from 'next-intl';
import {
  FunnelIcon,
  PlusIcon,
  CircleNotchIcon,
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
import { type Service } from './types';
import { ServiceTableRow } from './ServiceTableRow';
import { useAdminCategories } from '@/features/services/hooks/useAdminCategories';
import { useEffect } from 'react';
import { PaginationValue, TablePagination } from '@/components/shared/TablePagination';
import { getPageRange } from '@/lib/utils/pagination';

const COLUMNS = ['service', 'price', 'duration', 'slots', 'status', 'action'] as const;
const LIMIT = 10;

type FilterActive = 'all' | 'active' | 'inactive';

type Props = {
  services: Service[];
  isLoading: boolean;
  page: number;
  onPageChange: (p: number) => void;
  totalPages: number;
  total: number;
  filterActive: FilterActive;
  onFilterChange: (f: FilterActive) => void;
  filterCategory: string;
  onCategoryChange: (c: string) => void;
  search: string;
  onSearchChange: (v: string) => void;
  onAddService: () => void;
  onEdit: (service: Service) => void;
  onDelete: (service: Service) => void;
  onRestore: (service: Service) => void;
};

export function ServiceTable({
  services,
  isLoading,
  page,
  onPageChange,
  totalPages,
  total,
  filterActive,
  onFilterChange,
  filterCategory,
  onCategoryChange,
  search,
  onSearchChange,
  onAddService,
  onEdit,
  onDelete,
  onRestore,
}: Props) {
  const tTerm = useTranslations('ui.terms');
  const t = useTranslations('adminServices.table');
  const { categories, fetchCategories } = useAdminCategories();

  useEffect(() => {
    fetchCategories({ limit: 1000 });
  }, [fetchCategories]);

  const { from, to } = getPageRange(page, LIMIT, total);

  const FILTER_OPTIONS: { value: 'active' | 'inactive'; label: string }[] = [
    { value: 'active', label: t('statusActive') },
    { value: 'inactive', label: t('statusInactive') },
  ];

  const STATUS_STYLES = {
    active: { wrapper: 'bg-done-soft text-done border-done/25', dot: 'bg-done' },
    inactive: { wrapper: 'bg-surface text-muted-ink border-border', dot: 'bg-avatar' },
  };

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden relative min-h-[360px]">
      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-card z-10 flex items-center justify-center backdrop-blur-[1px]">
          <CircleNotchIcon size={32} className="text-primary animate-spin" />
        </div>
      )}

      {/* Toolbar */}
      <div className="p-6 border-b border-border flex flex-wrap gap-3 justify-between items-center">
        <h3 className="text-lg font-bold text-foreground">{t('title')}</h3>
        <div className="flex flex-1 items-center gap-3 justify-end">
          {/* Search */}
          <div className="relative w-56">
            <MagnifyingGlassIcon
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-surface border border-border rounded-xl py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all"
            />
          </div>
          {/* Filter Status */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={cn(
                  'flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-semibold transition-all cursor-pointer',
                  filterActive !== 'all'
                    ? 'border-primary text-primary bg-soft hover:bg-soft'
                    : 'border-border text-muted-foreground hover:bg-surface hover:text-foreground',
                )}
              >
                <FunnelIcon size={18} weight={filterActive !== 'all' ? 'fill' : 'regular'} />
                {t('filter')}
                {filterActive !== 'all' && (
                  <span className="size-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                    1
                  </span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="text-xs text-muted-foreground font-medium">
                {t('columns.status')}
              </DropdownMenuLabel>
              {FILTER_OPTIONS.map(({ value, label }) => {
                const styles = STATUS_STYLES[value];
                const isActive = filterActive === value;
                return (
                  <DropdownMenuCheckboxItem
                    key={value}
                    checked={isActive}
                    onCheckedChange={() => onFilterChange(isActive ? 'all' : value)}
                    className="cursor-pointer"
                  >
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border',
                        styles.wrapper,
                      )}
                    >
                      <span className={cn('size-1.5 rounded-full', styles.dot)} />
                      {label}
                    </span>
                  </DropdownMenuCheckboxItem>
                );
              })}
              {filterActive !== 'all' && (
                <>
                  <DropdownMenuSeparator />
                  <button
                    onClick={() => onFilterChange('all')}
                    className="w-full text-center text-xs text-muted-foreground hover:text-destructive py-1.5 transition-colors cursor-pointer font-medium"
                  >
                    {tTerm('clearStatus')}
                  </button>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Filter Category */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={cn(
                  'flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-semibold transition-all cursor-pointer',
                  filterCategory !== 'all'
                    ? 'border-primary text-primary bg-soft hover:bg-soft'
                    : 'border-border text-muted-foreground hover:bg-surface hover:text-foreground',
                )}
              >
                <FunnelIcon size={18} weight={filterCategory !== 'all' ? 'fill' : 'regular'} />
                {filterCategory !== 'all' ? (categories.find(c => c.id === filterCategory)?.name || t('filterCategory')) : t('filterCategory')}
                {filterCategory !== 'all' && (
                  <span className="size-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                    1
                  </span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="text-xs text-muted-foreground font-medium">
                {t('categoriesLabel')}
              </DropdownMenuLabel>
              {categories.map((cat) => (
                <DropdownMenuCheckboxItem
                  key={cat.id}
                  checked={filterCategory === cat.id}
                  onCheckedChange={() => onCategoryChange(filterCategory === cat.id ? 'all' : cat.id)}
                  className="cursor-pointer"
                >
                  {cat.name}
                </DropdownMenuCheckboxItem>
              ))}
              {filterCategory !== 'all' && (
                <>
                  <DropdownMenuSeparator />
                  <button
                    onClick={() => onCategoryChange('all')}
                    className="w-full text-center text-xs text-muted-foreground hover:text-destructive py-1.5 transition-colors cursor-pointer font-medium"
                  >
                    {t('clearCategoryFilter')}
                  </button>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Add button */}
          <button
            onClick={onAddService}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 transition-all shadow-md cursor-pointer"
          >
            <PlusIcon size={16} />
            {t('addService')}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface border-b border-border">
              {COLUMNS.map((col) => (
                <th
                  key={col}
                  className={cn(
                    'px-6 py-4 text-xs font-medium text-muted-foreground',
                    col === 'action' && 'text-right',
                  )}
                >
                  {t(`columns.${col}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {services.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-16 text-center text-muted-foreground text-sm">
                  {t('empty')}
                </td>
              </tr>
            ) : (
              services.map((svc, idx) => (
                <ServiceTableRow
                  key={svc.id}
                  service={svc}
                  index={(page - 1) * LIMIT + idx}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onRestore={onRestore}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      <TablePagination
        page={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
        previousLabel={t('previous')}
        nextLabel={t('next')}
        className="p-4"
      >
        {t('showing')} <PaginationValue>{services.length > 0 ? `${from}–${to}` : '0'}</PaginationValue>{' '}
        {t('of')} <PaginationValue>{total}</PaginationValue> {t('services')}
      </TablePagination>
    </div>
  );
}
