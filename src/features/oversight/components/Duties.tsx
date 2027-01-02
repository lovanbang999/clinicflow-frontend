'use client';

import { useTranslations } from 'next-intl';
import { CheckField } from '@/components/core/fields';
import { Facts } from '@/components/core/Facts';
import { Panel } from '@/components/core/Panel';
import { Button } from '@/components/core/Button';
import { useAction } from '@/hooks/useAction';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { oversightApi, type ComplianceOverview } from '../api/oversight';

const MOST_NAMES = 5;

/** The paperwork no software can do, ticked off by whoever did it, and what is still missing here. */
export function Duties({ data, onDone }: { data: ComplianceOverview; onDone: () => void }) {
  const t = useTranslations('compliance');
  const format = useFormat();
  const doctorName = useDoctorName();
  const { run, isBusy } = useAction();
  const { duties, daysLeft, deadline, incomplete, clinic } = data;
  const names = incomplete.patients.slice(0, MOST_NAMES);

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1fr_330px]">
      <Panel
        title={t('duties.title')}
        actions={
          <span className="text-sm text-muted-foreground">
            {t('duties.count', {
              done: duties.filter(({ doneAt }) => doneAt).length,
              all: duties.length,
            })}
          </span>
        }
      >
        <ul className="divide-y divide-border">
          {duties.map(({ key, doneAt, doneBy }) => (
            <li
              key={key}
              className="grid items-start gap-x-6 gap-y-1 py-3.5 lg:grid-cols-[1fr_auto] first:pt-0 last:pb-0"
            >
              <CheckField
                className="min-w-0"
                checked={!!doneAt}
                disabled={isBusy}
                onCheckedChange={(isDone) =>
                  run(() => oversightApi.setDuty(key, isDone), {
                    done: t('duties.saved'),
                    then: onDone,
                  })
                }
                label={<span className="font-semibold">{t(`duties.${key}.title`)}</span>}
                hint={
                  <>
                    {t(`duties.${key}.text`)}
                    {doneAt && (
                      <span className="block">
                        {t('duties.doneBy', { name: doneBy ?? '', date: format.date(doneAt) })}
                      </span>
                    )}
                  </>
                }
              />
              <p className="text-sm text-muted-foreground max-lg:pl-8 lg:w-52 lg:text-right">
                <span className="block font-medium text-foreground">{t(`duties.${key}.law`)}</span>
                {t(`duties.${key}.article`)}
              </p>
            </li>
          ))}
        </ul>
      </Panel>
      <div className="grid gap-4">
        <Panel title={t('deadline.title')}>
          <p
            className={daysLeft < 0 ? 'text-2xl font-bold text-destructive' : 'text-2xl font-bold'}
          >
            {daysLeft < 0
              ? t('deadline.over', { count: -daysLeft })
              : t('deadline.days', { count: daysLeft })}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('deadline.text', { date: format.date(deadline) })}
          </p>
        </Panel>
        <Panel title={t('incomplete.title')}>
          {names.length > 0 ? (
            <>
              <ul className="grid gap-3">
                {names.map(({ id, fullName, missing }) => (
                  <li key={id} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{fullName}</p>
                      <p className="text-sm text-muted-foreground">
                        {t('incomplete.missing', { count: missing.length })}
                      </p>
                    </div>
                    <Button asChild size="sm" variant="secondary">
                      <Link
                        aria-label={`${t('incomplete.fill')}: ${fullName}`}
                        href={`/staff/patients?id=${id}`}
                      >
                        {t('incomplete.fill')}
                      </Link>
                    </Button>
                  </li>
                ))}
              </ul>
              {incomplete.count > names.length && (
                <p className="mt-3 text-sm text-muted-foreground">
                  {t('incomplete.more', { count: incomplete.count - names.length })}
                </p>
              )}
            </>
          ) : (
            <p className="text-muted-foreground">
              {incomplete.count
                ? t('incomplete.count', { count: incomplete.count })
                : t('incomplete.none')}
            </p>
          )}
        </Panel>
        <Panel title={t('clinic.title')}>
          <Facts
            facts={[
              [t('clinic.name'), clinic.name],
              [
                t('clinic.license'),
                clinic.licenseNumber || <span className="text-warn">{t('clinic.missing')}</span>,
              ],
              [
                t('clinic.code'),
                clinic.facilityCode || <span className="text-warn">{t('clinic.missing')}</span>,
              ],
              [
                t('clinic.lead'),
                clinic.lead ? (
                  [doctorName(clinic.lead.fullName), clinic.lead.licenseNumber]
                    .filter(Boolean)
                    .join(', ')
                ) : (
                  <span className="text-warn">{t('clinic.missing')}</span>
                ),
              ],
            ]}
          />
        </Panel>
      </div>
    </div>
  );
}
