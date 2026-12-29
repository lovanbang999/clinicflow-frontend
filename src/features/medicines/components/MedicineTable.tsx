'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import {
  FunnelIcon,
  PlusIcon,
  CircleNotchIcon,
  MagnifyingGlassIcon,
  PencilSimpleIcon,
  TrashIcon,
  ArrowCounterClockwiseIcon,
  EyeIcon,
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
import { type AdminMedicine } from '@/features/medicines/api/admin-medicines';
import { PaginationValue, TablePagination } from '@/components/shared/TablePagination';
import { getPageRange } from '@/lib/utils/pagination';
import { useFormat } from '@/hooks/useFormat';

const COLUMNS = [
  'code',
  'medicine',
  'genericName',
  'brandName',
  'dosageForm',
  'price',
  'stock',
  'status',
  'action',
] as const;
const LIMIT = 10;

type FilterActive = 'all' | 'active' | 'inactive';

type Props = {
  medicines: AdminMedicine[];
  isLoading: boolean;
  page: number;
  onPageChange: (p: number) => void;
  totalPages: number;
  total: number;
  filterActive: FilterActive;
  onFilterChange: (f: FilterActive) => void;
  search: string;
  onSearchChange: (v: string) => void;
  onAddMedicine: () => void;
  onEdit: (medicine: AdminMedicine) => void;
  onDelete: (medicine: AdminMedicine) => void;
  onRestore: (medicine: AdminMedicine) => void;
  onViewDetail: (medicine: AdminMedicine) => void;
};

export function MedicineTable({
  medicines,
  isLoading,
  page,
  onPageChange,
  totalPages,
  total,
  filterActive,
  onFilterChange,
  search,
  onSearchChange,
  onAddMedicine,
  onEdit,
  onDelete,
  onRestore,
  onViewDetail,
}: Props) {
  const tTerm = useTranslations('ui.terms');
  const formats = useFormat();
  const t = useTranslations('adminMedicines.table');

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
          <div className="relative w-72">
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
                  'flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-semibold transition-all cursor-pointer bg-card',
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

          {/* Add button */}
          <button
            onClick={onAddMedicine}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 transition-all shadow-md cursor-pointer"
          >
            <PlusIcon size={16} />
            {t('addMedicine')}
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
            {medicines.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-16 text-center text-muted-foreground text-sm">
                  {t('empty')}
                </td>
              </tr>
            ) : (
              medicines.map((med) => (
                <tr key={med.id} className="group hover:bg-surface transition-colors">
                  {/* Code */}
                  <td className="px-6 py-4 text-sm font-bold text-foreground whitespace-nowrap">
                    {med.code}
                  </td>

                  {/* Medicine Name (Generic + Strength) */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-xl bg-soft text-primary flex items-center justify-center shrink-0 border border-primary/25">
                        {med.imageUrl ? (
                          <Image
                            src={med.imageUrl}
                            alt={med.genericName}
                            width={40}
                            height={40}
                            className="rounded-xl object-cover size-full"
                          />
                        ) : (
                          <span className="text-xs font-medium">
                            {med.genericName.slice(0, 2)}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {med.genericName}
                        </p>
                        {med.concentration && (
                          <p className="text-xs text-muted-foreground font-medium">
                            {med.concentration}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Generic Name */}
                  <td className="px-6 py-4 text-sm font-medium text-foreground">
                    {med.genericName}
                  </td>

                  {/* Brand Name */}
                  <td className="px-6 py-4 text-sm font-medium text-muted-foreground">
                    {med.brandName || '—'}
                  </td>

                  {/* Dosage Form */}
                  <td className="px-6 py-4 text-sm font-medium text-muted-foreground whitespace-nowrap">
                    {med.dosageForm || '—'}
                  </td>

                  {/* Price */}
                  <td className="px-6 py-4 text-sm font-bold text-foreground whitespace-nowrap">
                    {formats.money(med.defaultPrice)}
                  </td>

                  {/* Stock */}
                  <td className="px-6 py-4 text-sm font-medium whitespace-nowrap">
                    <span
                      className={cn(
                        'font-bold',
                        med.stockQuantity === 0 ? 'text-destructive' : 'text-muted-foreground',
                      )}
                    >
                      {med.stockQuantity}
                    </span>{' '}
                    <span className="text-xs text-muted-foreground font-medium">
                      {med.defaultUnit}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border',
                        med.isActive
                          ? 'bg-done-soft text-done border-done/25'
                          : 'bg-muted text-muted-ink border-border',
                      )}
                    >
                      <span className={cn('size-1.5 rounded-full', med.isActive ? 'bg-done' : 'bg-avatar')} />
                      {med.isActive ? t('statusActive') : t('statusInactive')}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        title={t('actions.view')}
                        onClick={() => onViewDetail(med)}
                        className="p-2 hover:bg-soft rounded-lg text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                      >
                        <EyeIcon size={18} />
                      </button>
                      <button
                        title={t('actions.edit')}
                        onClick={() => onEdit(med)}
                        className="p-2 hover:bg-soft rounded-lg text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                      >
                        <PencilSimpleIcon size={18} />
                      </button>
                      {!med.isActive && (
                        <button
                          title={t('actions.restore')}
                          onClick={() => onRestore(med)}
                          className="p-2 hover:bg-done-soft rounded-lg text-muted-foreground hover:text-done transition-colors cursor-pointer"
                        >
                          <ArrowCounterClockwiseIcon size={18} />
                        </button>
                      )}
                      {med.isActive && (
                        <button
                          title={t('actions.delete')}
                          onClick={() => onDelete(med)}
                          className="p-2 hover:bg-destructive-soft rounded-lg text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                        >
                          <TrashIcon size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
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
        {t('showing')} <PaginationValue>{medicines.length > 0 ? `${from}–${to}` : '0'}</PaginationValue>{' '}
        {t('of')} <PaginationValue>{total}</PaginationValue> {t('medicines')}
      </TablePagination>
    </div>
  );
}
