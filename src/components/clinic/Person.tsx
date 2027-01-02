'use client';

import { useTranslations } from 'next-intl';
import { SirenIcon } from '@phosphor-icons/react';
import { Avatar } from '@/components/core/Avatar';
import { Badge } from '@/components/core/Badge';
import { Icon } from '@/components/core/Icon';
import { useFormat } from '@/hooks/useFormat';
import { ageOf } from '@/lib/utils/patient.utils';
import { cn } from '@/lib/utils';
import type { AllergyStatus, PriorityReason, VisitPatient } from '@/types';

type Known = Pick<VisitPatient, 'fullName' | 'dateOfBirth' | 'gender'>;

/** "Male, 38 years, born 04/04/1988" */
export function usePatientLine() {
  const t = useTranslations('domain');
  const format = useFormat();
  return ({ gender, dateOfBirth }: Omit<Known, 'fullName'>, { withBirth = true } = {}) => {
    const age = ageOf(dateOfBirth);
    return [
      gender && t(`gender.${gender}`),
      age && t(`age.${age.unit}`, { count: age.count }),
      withBirth && dateOfBirth && t('patient.born', { date: format.date(dateOfBirth) }),
    ]
      .filter(Boolean)
      .join(', ');
  };
}

interface PersonProps {
  patient: Known;
  /** Before the age, for example the number of the visit. */
  code?: string;
  withAvatar?: boolean;
  withBirth?: boolean;
  /** Badges under the name. */
  children?: React.ReactNode;
  className?: string;
}

export function Person({
  patient,
  code,
  withAvatar = false,
  withBirth,
  children,
  className,
}: PersonProps) {
  const line = usePatientLine();
  return (
    <div className={cn('flex min-w-0 items-start gap-3', className)}>
      {withAvatar && <Avatar name={patient.fullName} size="sm" />}
      <div className="min-w-0">
        <p className="font-semibold">{patient.fullName}</p>
        <p className="text-sm text-muted-foreground">
          {[code, line(patient, { withBirth })].filter(Boolean).join(', ')}
        </p>
        {children && <div className="mt-1 flex flex-wrap gap-1.5 empty:hidden">{children}</div>}
      </div>
    </div>
  );
}

/** Why somebody goes first. */
export function PriorityBadge({
  urgent,
  priorityReason,
}: {
  urgent: boolean;
  priorityReason: PriorityReason | null;
}) {
  const t = useTranslations('care.priority');
  if (urgent) {
    return (
      <Badge variant="destructive">
        <Icon icon={SirenIcon} active size={15} />
        {t('URGENT')}
      </Badge>
    );
  }
  return priorityReason && <Badge variant="prio">{t(priorityReason)}</Badge>;
}

/** What PatientBanner and AllergyBadge want: null when nobody has asked. */
export const allergiesOf = ({
  allergyStatus,
  allergyList,
}: {
  allergyStatus?: AllergyStatus;
  allergyList?: { substance: string }[];
}) =>
  !allergyStatus || allergyStatus === 'UNKNOWN'
    ? null
    : (allergyList ?? []).map(({ substance }) => substance);
