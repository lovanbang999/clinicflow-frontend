import { useTranslations } from 'next-intl';
import { ClipboardTextIcon, ClockIcon, TimerIcon } from '@phosphor-icons/react';
import type { TaskStyle } from './DoctorQueueCardStyles';
import { calcAge, formatGender } from '@/lib/utils/patient.utils';
import { useFormat } from '@/hooks/useFormat';

export function Avatar({
  initials,
  style,
  isNoShow,
}: {
  initials: string;
  style: TaskStyle;
  isNoShow: boolean;
}) {
  return (
    <div className="relative shrink-0">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg border ${style.avatarBg}`}>
        {initials}
      </div>
      {!isNoShow && (
        <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-card ${style.dotBg}`} />
      )}
    </div>
  );
}

export function PatientDetails({
  serviceName,
  dateOfBirth,
  gender,
  isPreBooked,
  scheduledTime,
  createdAt,
  patientNotes,
}: {
  serviceName?: string;
  dateOfBirth?: string;
  gender?: string | null;
  isPreBooked?: boolean;
  scheduledTime?: string | null;
  createdAt?: string | Date;
  patientNotes?: string | null;
}) {
  const t = useTranslations('doctorWorkspace.queueView');
  const formats = useFormat();
  
  const age = calcAge(dateOfBirth);
  const genderStr = formatGender(gender || undefined, {
    male: t('gender.male'),
    female: t('gender.female'),
    other: t('gender.other'),
  });

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-ink text-sm">
        <div className="flex items-center gap-1.5">
          <ClipboardTextIcon size={16} className="text-primary" weight="fill" />
          <span className="font-semibold">{serviceName || t('generalExam')}</span>
        </div>
        {age !== null && (
          <>
            <span className="text-muted-foreground">•</span>
            <p>
              {age} {t('age')}
            </p>
          </>
        )}
        <span className="text-muted-foreground">•</span>
        <p>{genderStr}</p>

        {isPreBooked && scheduledTime && (
          <>
            <span className="text-muted-foreground">•</span>
            <div className="flex items-center gap-1 text-primary font-medium">
              <ClockIcon size={14} weight="fill" />
              {scheduledTime}
            </div>
          </>
        )}
        {!isPreBooked && createdAt && (
          <>
            <span className="text-muted-foreground">•</span>
            <div className="flex items-center gap-1 text-muted-ink">
              <ClockIcon size={14} />
              {formats.time(createdAt)}
            </div>
          </>
        )}
      </div>

      {patientNotes && (
        <div className="flex items-start gap-1.5 text-xs text-muted-ink bg-surface border border-border rounded-lg px-2.5 py-1.5 max-w-xl transition-all duration-200 hover:border-border">
          <span className="font-bold text-foreground shrink-0">{t('reasonForVisit')}:</span>
          <span className="italic truncate select-all">{"\""}{patientNotes}{"\""}</span>
        </div>
      )}
    </div>
  );
}

export function ClinicalTags({
  allergies,
  chronicConditions,
}: {
  allergies?: string | null;
  chronicConditions?: string | null;
}) {
  const t = useTranslations('doctorWorkspace.queueView');
  if (!allergies && !chronicConditions) return null;
  return (
    <div className="flex flex-wrap gap-2 mt-2.5">
      {allergies && (
        <span className="px-2 py-0.5 rounded bg-destructive-soft text-destructive text-xs font-medium">
          {t('tags.allergy')}: {allergies}
        </span>
      )}
      {chronicConditions && (
        <span className="px-2 py-0.5 rounded bg-muted text-foreground text-xs font-medium border border-input">
          {chronicConditions}
        </span>
      )}
    </div>
  );
}

export function WaitTime({ minutes, isUrgent }: { minutes?: number | null; isUrgent: boolean }) {
  const t = useTranslations('doctorWorkspace.queueView');
  return (
    <div className="text-right hidden sm:block">
      <div className={`flex items-center gap-1.5 text-xs font-bold ${isUrgent ? 'text-destructive' : 'text-muted-ink'}`}>
        <TimerIcon size={14} weight={isUrgent ? 'fill' : 'regular'} />
        {minutes || 0} {t('minutes')}
      </div>
      <p className="text-xs text-muted-ink font-medium mt-1">{t('estimatedWait')}</p>
    </div>
  );
}
