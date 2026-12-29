'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import {
  EyeIcon,
  PencilSimpleIcon,
} from '@phosphor-icons/react';
import { getInitials } from '@/lib/utils/helpers';
import { User } from '@/types';
import type { Gender } from '@/types/user';

type PatientTableProps = {
  patients: User[];
  loading?: boolean;
  onView?: (patient: User) => void;
  onEdit?: (patient: User) => void;
};

export function PatientTable({
  patients,
  loading,
  onView,
  onEdit,
}: PatientTableProps) {
  const t = useTranslations('receptionistPatients');
  const tGender = useTranslations('domain.gender');

  const columns = [
    t('table.patient'),
    t('table.code'),
    t('table.contact'),
    t('table.gender'),
    t('table.status'),
    t('table.actions'),
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface/70">
            {columns.map((col, i) => (
              <th
                key={col}
                className={`px-4 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider whitespace-nowrap ${
                  i === columns.length - 1 ? 'text-right' : ''
                }`}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="animate-pulse">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-full bg-fill-strong shrink-0" />
                    <div className="h-4 bg-fill-strong rounded w-28" />
                  </div>
                </td>
                {Array.from({ length: 4 }).map((_, j) => (
                  <td key={j} className="px-4 py-4">
                    <div className="h-4 bg-fill-strong rounded w-20" />
                  </td>
                ))}
                <td className="px-4 py-4">
                  <div className="h-4 bg-fill-strong rounded w-24 ml-auto" />
                </td>
              </tr>
            ))
          ) : patients.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-16 text-center text-sm text-muted-foreground"
              >
                {t('table.empty')}
              </td>
            </tr>
          ) : (
            patients.map((patient) => (
              <tr
                key={patient.id}
                className="hover:bg-surface/50 transition-colors group"
              >
                {/* Patient */}
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-full bg-muted shrink-0 overflow-hidden flex items-center justify-center">
                      {patient.avatar ? (
                        <Image
                          src={patient.avatar}
                          alt={patient.fullName}
                          width={36}
                          height={36}
                          className="object-cover size-full"
                        />
                      ) : (
                        <div className="size-9 rounded-full flex items-center justify-center font-medium text-xs border shrink-0 bg-soft text-primary border-primary/25">
                          {getInitials(patient.fullName)}
                        </div>
                      )}
                    </div>
                    <div>
                      <span className="block font-medium text-foreground text-sm whitespace-nowrap">
                        {patient.fullName}
                      </span>
                      {patient.patientProfile?.isGuest && (
                        <span className="text-xs text-warn font-medium bg-warn-soft px-1.5 py-0.5 rounded">
                          {t('table.guest')}
                        </span>
                      )}
                    </div>
                  </div>
                </td>

                {/* Code */}
                <td className="px-4 py-4 text-sm text-muted-foreground font-mono whitespace-nowrap">
                  {patient.patientProfile?.patientCode || '—'}
                </td>

                {/* Contact */}
                <td className="px-4 py-4">
                  <div className="text-sm text-foreground">{patient.phone || '—'}</div>
                  <div className="text-xs text-muted-foreground truncate max-w-[150px]">
                    {patient.email || '—'}
                  </div>
                </td>

                {/* Gender */}
                <td className="px-4 py-4 text-sm text-muted-foreground">
                  {patient.gender ? tGender(patient.gender as Gender) : '—'}
                </td>

                {/* Status */}
                <td className="px-4 py-4">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                    patient.isActive 
                      ? 'bg-done-soft text-done border border-done/25'
                      : 'bg-muted text-muted-foreground border border-border'
                  }`}>
                    {patient.isActive ? t('table.statusActive') : t('table.statusInactive')}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-4 py-4">
                  <div className="flex items-center opacity-0 group-hover:opacity-100 justify-end gap-1 transition-opacity">
                    <button
                      onClick={() => onView?.(patient)}
                      className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-soft cursor-pointer"
                      title={t('actions.viewDetail')}
                    >
                      <EyeIcon size={18} />
                    </button>
                    <button
                      onClick={() => onEdit?.(patient)}
                      className="p-1.5 text-muted-foreground hover:text-warn transition-colors rounded-lg hover:bg-warn-soft cursor-pointer"
                      title={t('actions.edit')}
                    >
                      <PencilSimpleIcon size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
