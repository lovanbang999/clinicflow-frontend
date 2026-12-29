'use client';

import { useDoctorName } from '@/hooks/useDoctorName';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import { useRef } from 'react';
import { useTranslations } from 'next-intl';
import {
  PencilSimpleIcon,
  DotsThreeVerticalIcon,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { SPECIALTY_STYLES, STATUS_STYLES, type Doctor } from './types';
import { BackendUser } from '@/types';
import { getInitials } from '@/lib/utils/helpers';
import { useFormat } from '@/hooks/useFormat';

type Props = {
  doctor: Doctor;
  backendDoctor?: BackendUser;
  onEdit?: (doctor: Doctor) => void;
  onMore?: (doctor: Doctor, buttonRef: React.RefObject<HTMLButtonElement | null>) => void;
};

export function DoctorTableRow({ doctor, onEdit, onMore }: Props) {
  const t = useTranslations('adminDoctors');
  const formats = useFormat();
  const doctorName = useDoctorName();
  const moreButtonRef = useRef<HTMLButtonElement | null>(null);

  const statusStyles = STATUS_STYLES[doctor.status];
  const specialtyName = useSpecialtyName();
  const specialtyStyle =
    SPECIALTY_STYLES[doctor.specialty] ?? 'bg-muted text-muted-ink border-border';

  return (
    <tr className="group hover:bg-soft transition-colors">
      {/* Doctor info */}
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center gap-4">
          {doctor.avatar ? (
            <div
              className="size-10 rounded-full bg-cover bg-center shrink-0 border border-border"
              style={{ backgroundImage: `url("${doctor.avatar}")` }}
            />
          ) : (
            <div className="size-10 rounded-full flex items-center justify-center font-bold text-sm border shrink-0 bg-soft text-primary border-primary/25">
              {getInitials(doctor.fullName)}
            </div>
          )}
          <div>
            <p className="text-sm font-bold text-foreground">{doctorName(doctor.fullName)}</p>
            <p className="text-xs text-muted-foreground">{doctor.email}</p>
          </div>
        </div>
      </td>

      {/* Specialty */}
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex flex-col gap-1">
          <span
            className={cn(
              'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border w-max',
              specialtyStyle,
            )}
          >
            {specialtyName(doctor.specialty) || '—'}
          </span>
          {doctor.roomName && (
            <span className="text-xs text-muted-foreground font-semibold flex items-center gap-1">
              {doctor.roomName}
            </span>
          )}
        </div>
      </td>

      {/* Experience */}
      <td className="px-6 py-4 whitespace-nowrap">
        <p className="text-sm font-medium text-foreground">
          {t('table.years', { count: doctor.experience })}
        </p>
      </td>

      {/* Fee */}
      <td className="px-6 py-4 whitespace-nowrap">
        {doctor.consultationFee && doctor.consultationFee > 0 ? (
          <p className="text-sm font-bold text-primary">
            {formats.money(doctor.consultationFee)}
          </p>
        ) : (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-done-soft text-done">
            {t('table.free')}
          </span>
        )}
      </td>

      {/* Status */}
      <td className="px-6 py-4 whitespace-nowrap">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border',
            statusStyles.wrapper,
          )}
        >
          <span className={cn('size-1.5 rounded-full', statusStyles.dot)} />
          {t(`table.statuses.${doctor.status}`)}
        </span>
      </td>

      {/* Actions */}
      <td className="px-6 py-4 whitespace-nowrap text-right">
        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            title={t('table.actions.edit')}
            onClick={() => onEdit?.(doctor)}
            className="p-2 text-muted-foreground hover:text-primary hover:bg-soft rounded-lg transition-colors cursor-pointer"
          >
            <PencilSimpleIcon size={20} />
          </button>
          <button
            ref={moreButtonRef}
            title={t('table.actions.more')}
            onClick={() => onMore?.(doctor, moreButtonRef)}
            className="p-2 text-muted-foreground hover:text-primary hover:bg-soft rounded-lg transition-colors cursor-pointer"
          >
            <DotsThreeVerticalIcon size={20} />
          </button>
        </div>
      </td>
    </tr>
  );
}
