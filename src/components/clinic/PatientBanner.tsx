'use client';

import { useTranslations } from 'next-intl';
import { QuestionIcon, WarningIcon } from '@phosphor-icons/react';
import { Surface } from '@/components/core/Surface';
import { Avatar } from '@/components/core/Avatar';
import { Badge } from '@/components/core/Badge';
import { Icon } from '@/components/core/Icon';
import { useFormat } from '@/hooks/useFormat';
import { ageOf } from '@/lib/utils/patient.utils';
import { cn } from '@/lib/utils';
import type { Gender } from '@/types/user';

/** `null`: nobody asked yet. An empty list: asked, and there are none. */
export type Allergies = readonly string[] | null;

interface PatientBannerProps {
  name: string;
  dateOfBirth?: string | null;
  gender?: Gender | null;
  code?: string | null;
  allergies: Allergies;
  /** Buttons or a status on the right. */
  children?: React.ReactNode;
  className?: string;
}

/** Who this is, above everything done to them. "Not asked" never looks like "none". */
export function PatientBanner({
  name,
  dateOfBirth,
  gender,
  code,
  allergies,
  children,
  className,
}: PatientBannerProps) {
  const t = useTranslations('domain');
  const format = useFormat();
  const age = ageOf(dateOfBirth);
  const facts = [
    gender && t(`gender.${gender}`),
    age && t(`age.${age.unit}`, { count: age.count }),
    dateOfBirth && t('patient.born', { date: format.date(dateOfBirth) }),
    code && t('patient.code', { code }),
  ].filter(Boolean);

  return (
    <Surface
      as="section"
      padding="none"
      aria-label={name}
      className={cn('flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4', className)}
    >
      <Avatar name={name} size="xl" />
      <div className="min-w-0 flex-1 basis-56">
        <p className="text-[18px] font-semibold leading-snug tracking-[-0.018em]">{name}</p>
        <p className="text-sm text-muted-foreground">{facts.join(', ')}</p>
      </div>
      <AllergyBadge allergies={allergies} />
      {children}
    </Surface>
  );
}

export function AllergyBadge({ allergies }: { allergies: Allergies }) {
  const t = useTranslations('domain.allergy');
  if (allergies === null) {
    return (
      <Badge variant="warn">
        <Icon icon={QuestionIcon} active size={15} />
        {t('notAsked')}
      </Badge>
    );
  }
  if (allergies.length === 0) return <Badge variant="secondary">{t('none')}</Badge>;
  return (
    <Badge variant="destructive" className="whitespace-normal font-semibold">
      <Icon icon={WarningIcon} active size={15} />
      {t('known', { list: allergies.join(', ') })}
    </Badge>
  );
}
