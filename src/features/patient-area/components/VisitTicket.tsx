'use client';

import { useTranslations } from 'next-intl';
import { Surface } from '@/components/core/Surface';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { cn } from '@/lib/utils';
import type { MyVisit, VisitNow } from '../api/types';

/** Steps where the patient has to get up and do something. */
const ACTS = new Set<VisitNow>(['CALLED_ABSENT', 'PAY_FIRST', 'PAY_TESTS', 'PAY_REST', 'PHARMACY']);

/** The last part of the visit code is the number that is called out. */
export const queueNumber = (code: string) => code.split('-').at(-1);

/** The number to listen for, and what to do now. */
export function VisitTicket({ visit, className }: { visit: MyVisit; className?: string }) {
  const t = useTranslations('portal.now');
  const format = useFormat();
  const doctorName = useDoctorName();
  const { code, now, patientName, currentDoctor, ahead, dueAmount } = visit;
  if (!now) return null;
  const room = currentDoctor.doctorProfile?.room?.name;
  const values = { count: ahead ?? 0, amount: format.money(dueAmount), room: room ?? '' };
  return (
    <Surface padding="none" className={cn('flex h-full flex-col overflow-hidden', className)}>
      <div className="p-5">
        <p className="text-sm text-muted-foreground">{t('number')}</p>
        <p className="text-[52px] font-bold leading-none tracking-[-0.04em]">{queueNumber(code)}</p>
        <p className="mt-2.5 font-semibold">{patientName}</p>
        <p className="text-muted-foreground">
          {[doctorName(currentDoctor.fullName), room].filter(Boolean).join(', ')}
        </p>
      </div>
      <div
        aria-live="polite"
        className={cn(
          'flex-1 px-5 py-4',
          now === 'CALLED_ABSENT'
            ? 'bg-destructive-soft text-destructive'
            : ACTS.has(now)
              ? 'bg-warn-soft text-warn'
              : 'bg-soft text-primary',
        )}
      >
        <p className="text-[17px] font-semibold">{t(`${now}.title`, values)}</p>
        <p>{t(`${now}.text`, values)}</p>
      </div>
    </Surface>
  );
}
