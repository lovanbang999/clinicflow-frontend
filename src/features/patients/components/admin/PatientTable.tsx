'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import {
  EyeIcon,
  ClipboardTextIcon,
  PencilSimpleIcon,
} from '@phosphor-icons/react';
import { getInitials } from '@/lib/utils/helpers';
import type { Gender } from '@/types/user';

export type PatientRow = {
  id: string;
  fullName: string;
  email?: string | null;
  avatar?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  phone?: string | null;
  bloodType?: string | null;
  lastVisit?: string | null;
  nextAppointment?: string | null;
  assignedDoctor?: string | null;
  isActive: boolean;
  status?: 'active' | 'inactive' | 'pending';
};

type PatientTableProps = {
  patients: PatientRow[];
  loading?: boolean;
  onViewProfile?: (patient: PatientRow) => void;
  onMedicalHistory?: (patient: PatientRow) => void;
  onEdit?: (patient: PatientRow) => void;
};

function StatusBadge({
  status,
  isActive,
}: {
  status?: 'active' | 'inactive' | 'pending';
  isActive: boolean;
}) {
  const t = useTranslations('adminPatients');
  const resolved = status ?? (isActive ? 'active' : 'inactive');

  const styles = {
    active:
      'bg-done-soft text-done border border-done/25',
    inactive:
      'bg-muted text-muted-foreground border border-border',
    pending:
      'bg-warn-soft text-warn border border-warn/25',
  };

  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${styles[resolved]}`}
    >
      {t(`table.statuses.${resolved}`)}
    </span>
  );
}

export function PatientTable({
  patients,
  loading,
  onViewProfile,
  onMedicalHistory,
  onEdit,
}: PatientTableProps) {
  const tGender = useTranslations('domain.gender');
  const t = useTranslations('adminPatients');

  const columns = [
    t('table.columns.patient'),
    t('table.columns.dob'),
    t('table.columns.gender'),
    t('table.columns.phone'),
    t('table.columns.blood'),
    t('table.columns.lastVisit'),
    t('table.columns.nextAppt'),
    t('table.columns.doctor'),
    t('table.columns.status'),
    t('table.columns.actions'),
  ];

  return (
    <div className="overflow-x-auto flex-1">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface/70">
            {columns.map((col, i) => (
              <th
                key={col}
                className={`px-4 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider whitespace-nowrap ${i === columns.length - 1 ? 'text-right' : ''
                  }`}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <tr key={i} className="animate-pulse">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-full bg-fill-strong shrink-0" />
                    <div className="h-4 bg-fill-strong rounded w-28" />
                  </div>
                </td>
                {Array.from({ length: 8 }).map((_, j) => (
                  <td key={j} className="px-4 py-4">
                    <div className="h-4 bg-fill-strong rounded w-20" />
                  </td>
                ))}
                <td className="px-4 py-4">
                  <div className="h-4 bg-fill-strong rounded w-28 ml-auto" />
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
                        <div className="size-10 rounded-full flex items-center justify-center font-bold text-sm border shrink-0 bg-soft text-primary border-primary/25">
                          {getInitials(patient.fullName)}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm whitespace-nowrap">
                        {patient.fullName}
                      </p>
                      {patient.email && (
                        <p className="text-xs text-muted-foreground whitespace-nowrap">{patient.email}</p>
                      )}
                    </div>
                  </div>
                </td>

                {/* DOB */}
                <td className="px-4 py-4 text-sm text-muted-foreground whitespace-nowrap">
                  {patient.dateOfBirth ?? '—'}
                </td>

                {/* Gender */}
                <td className="px-4 py-4 text-sm text-muted-foreground">
                  {patient.gender ? tGender(patient.gender as Gender) : '—'}
                </td>

                {/* Phone */}
                <td className="px-4 py-4 text-sm text-muted-foreground whitespace-nowrap">
                  {patient.phone ?? '—'}
                </td>

                {/* Blood type */}
                <td className="px-4 py-4 text-sm text-muted-foreground">
                  {patient.bloodType ?? '—'}
                </td>

                {/* Last visit */}
                <td className="px-4 py-4 text-sm text-muted-foreground whitespace-nowrap">
                  {patient.lastVisit ?? '—'}
                </td>

                {/* Next appointment */}
                <td className="px-4 py-4 text-sm text-muted-foreground whitespace-nowrap">
                  {patient.nextAppointment ?? '—'}
                </td>

                {/* Doctor */}
                <td className="px-4 py-4 text-sm text-muted-foreground whitespace-nowrap">
                  {patient.assignedDoctor ?? '—'}
                </td>

                {/* Status */}
                <td className="px-4 py-4">
                  <StatusBadge
                    status={patient.status}
                    isActive={patient.isActive}
                  />
                </td>

                {/* Actions */}
                <td className="px-4 py-4">
                  <div className="flex items-center opacity-0 group-hover:opacity-100 justify-end gap-0.5">
                    <button
                      onClick={() => onViewProfile?.(patient)}
                      title={t('table.actions.viewProfile')}
                      className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-soft cursor-pointer"
                    >
                      <EyeIcon size={18} />
                    </button>
                    <button
                      onClick={() => onMedicalHistory?.(patient)}
                      title={t('table.actions.medicalHistory')}
                      className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-soft cursor-pointer"
                    >
                      <ClipboardTextIcon size={18} />
                    </button>
                    <button
                      onClick={() => onEdit?.(patient)}
                      title={t('table.actions.edit')}
                      className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-soft cursor-pointer"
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
