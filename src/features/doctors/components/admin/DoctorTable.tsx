'use client';

import { useTranslations } from 'next-intl';
import { CircleNotchIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { DoctorTableRow } from './DoctorTableRow';
import { DoctorTableToolbar } from './DoctorTableToolbar';
import { type Doctor, type DoctorStatus, type Specialty } from './types';
import { PaginationValue, TablePagination } from '@/components/shared/TablePagination';

const COLUMNS = ['doctor', 'specialty', 'experience', 'fee', 'status', 'action'] as const;

type Props = {
  doctors: Doctor[];
  totalCount: number;
  page: number;
  totalPages: number;
  isLoading: boolean;
  selectedSpecialties: Set<Specialty>;
  selectedStatuses: Set<DoctorStatus>;
  onToggleSpecialty: (sp: Specialty) => void;
  onToggleStatus: (st: DoctorStatus) => void;
  onClearFilters: () => void;
  onPageChange: (page: number) => void;
  onAddDoctor: () => void;
  onEdit?: (doctor: Doctor) => void;
  onMore?: (doctor: Doctor, buttonRef: React.RefObject<HTMLButtonElement | null>) => void;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
};

export function DoctorTable({
  doctors,
  totalCount,
  page,
  totalPages,
  isLoading,
  selectedSpecialties,
  selectedStatuses,
  onToggleSpecialty,
  onToggleStatus,
  onClearFilters,
  onPageChange,
  onAddDoctor,
  onEdit,
  onMore,
  searchValue,
  onSearchChange,
}: Props) {
  const t = useTranslations('adminDoctors');
  const limit = 10;
  const from = doctors.length > 0 ? (page - 1) * limit + 1 : 0;
  const to = (page - 1) * limit + doctors.length;

  return (
    <div className="bg-white rounded-2xl border border-[#e5e7eb] shadow-sm overflow-hidden flex flex-col relative min-h-100">
      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center backdrop-blur-[1px]">
          <CircleNotchIcon size={32} className="text-[#1392ec] animate-spin" />
        </div>
      )}

      {/* Toolbar */}
      <DoctorTableToolbar
        selectedSpecialties={selectedSpecialties}
        selectedStatuses={selectedStatuses}
        onToggleSpecialty={onToggleSpecialty}
        onToggleStatus={onToggleStatus}
        onClearFilters={onClearFilters}
        onAddDoctor={onAddDoctor}
        searchValue={searchValue}
        onSearchChange={onSearchChange}
      />

      {/* Table */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#f8fafc] border-b border-[#e5e7eb]">
              {COLUMNS.map((col) => (
                <th
                  key={col}
                  className={cn(
                    'px-6 py-4 text-xs font-bold text-[#64748b] uppercase tracking-wider',
                    col === 'action' && 'text-right',
                  )}
                >
                  {t(`table.columns.${col}`)}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#e5e7eb]">
            {doctors.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-16 text-center text-[#94a3b8] text-sm">
                  {t('table.empty')}
                </td>
              </tr>
            ) : (
              doctors.map((doctor) => (
                <DoctorTableRow
                  key={doctor.id}
                  doctor={doctor}
                  onEdit={onEdit}
                  onMore={onMore}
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
        previousLabel={t('table.previous')}
        nextLabel={t('table.next')}
      >
        {t('table.showing')} <PaginationValue>{doctors.length > 0 ? `${from}-${to}` : '0'}</PaginationValue>{' '}
        {t('table.of')} <PaginationValue>{totalCount}</PaginationValue> {t('table.doctors')}
      </TablePagination>
    </div>
  );
}
