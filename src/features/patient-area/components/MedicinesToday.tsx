'use client';

import { useTranslations } from 'next-intl';
import type { Course, DayPart } from '../api/types';
import { shortName } from '../utils/person';

const PARTS: readonly DayPart[] = ['MORNING', 'NOON', 'EVENING', 'AS_NEEDED', 'OTHER'];

/** What to take in the morning, at noon and in the evening. */
export function MedicinesToday({ courses }: { courses: readonly Course[] }) {
  const t = useTranslations('portal.dayPart');
  if (!courses.length) return <p className="text-muted-foreground">{t('none')}</p>;
  return (
    <dl className="grid gap-4">
      {PARTS.map((part) => {
        const taken = courses.filter(({ dayParts }) => dayParts.includes(part));
        return (
          taken.length > 0 && (
            <div key={part} className="grid grid-cols-[76px_minmax(0,1fr)] gap-3">
              <dt className="text-sm text-muted-foreground">{t(part)}</dt>
              <dd className="grid gap-2">
                {taken.map(({ id, medicineName, dosage, patientName }) => (
                  <div key={id}>
                    <p className="font-semibold">{medicineName}</p>
                    <p className="text-sm text-muted-foreground">
                      {[dosage, shortName(patientName)].filter(Boolean).join(', ')}
                    </p>
                  </div>
                ))}
              </dd>
            </div>
          )
        );
      })}
    </dl>
  );
}
