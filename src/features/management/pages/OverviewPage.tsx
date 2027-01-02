'use client';

import { useTranslations } from 'next-intl';
import { CheckCircleIcon, MoneyIcon, UsersIcon, WalletIcon } from '@phosphor-icons/react';
import { FigureTile } from '@/components/core/FigureTile';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Badge } from '@/components/core/Badge';
import { DataState } from '@/components/core/DataState';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import { managementApi, type Overview } from '../api/management';
import { Approvals } from '../components/Approvals';
import { Shifts } from '../components/Shifts';

/** Fewer than this many left and the badge turns red. */
const NEARLY_GONE = 30;

function Waits({ stations }: Pick<Overview, 'stations'>) {
  const t = useTranslations('overview');
  const longest = Math.max(1, ...stations.map(({ minutes }) => minutes));
  return (
    <Panel title={t('waits.title')}>
      <ul className="grid gap-3.5">
        {stations.map(({ station, count, minutes }) => (
          <li
            key={station}
            className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 sm:grid-cols-[150px_1fr_130px] sm:items-center"
          >
            <span className="font-medium">{t(`stations.${station}`)}</span>
            <span
              aria-hidden
              className="h-2 overflow-hidden rounded-full bg-fill max-sm:order-last max-sm:col-span-2"
            >
              <span
                className={
                  count > 0 && minutes === longest
                    ? 'block h-full rounded-full bg-primary'
                    : 'block h-full rounded-full bg-bar'
                }
                style={{ width: `${(minutes / longest) * 100}%` }}
              />
            </span>
            <span className="text-right whitespace-nowrap text-muted-foreground tabular-nums">
              {count ? (
                <>
                  <b className="font-semibold text-foreground">
                    {t('waits.minutes', { count: minutes })}
                  </b>
                  , {t('waits.people', { count })}
                </>
              ) : (
                t('waits.nobody')
              )}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Doctors({ doctors }: Pick<Overview, 'doctors'>) {
  const t = useTranslations('overview.doctors');
  const format = useFormat();
  const doctorName = useDoctorName();
  const specialtyName = useSpecialtyName();

  const columns: Column<Overview['doctors'][number]>[] = [
    {
      key: 'doctor',
      header: t('doctor'),
      className: '@max-2xl:basis-full',
      cell: ({ fullName, specialties, worksToday }) => (
        <>
          <span className="font-semibold">{doctorName(fullName)}</span>
          <span className="block text-sm text-muted-foreground">
            {worksToday ? specialties.map(specialtyName).join(', ') : t('off')}
          </span>
        </>
      ),
    },
    ...(['waiting', 'seen', 'collected'] as const).map((key) => ({
      key,
      header: t(key),
      align: 'right' as const,
      className: 'tabular-nums whitespace-nowrap',
      cell: (doctor: Overview['doctors'][number]) => (
        <>
          <span className="text-muted-foreground @2xl:hidden">{t(key)} </span>
          {key === 'collected' ? format.money(doctor.collected) : doctor[key]}
        </>
      ),
    })),
  ];

  return (
    <Panel title={t('title')} isFlush>
      {doctors.length ? (
        <ListTable label={t('title')} columns={columns} rows={doctors} />
      ) : (
        <p className="px-5 pb-5 text-muted-foreground">{t('none')}</p>
      )}
    </Panel>
  );
}

/** The clinic today in numbers, and what only the owner can decide. Never a diagnosis or a patient's name. */
export default function OverviewPage() {
  const t = useTranslations('overview');
  const tReason = useTranslations('care.discountReasons');
  const format = useFormat();
  const board = useBoard(() => managementApi.overview());
  const at = board.data?.at;

  return (
    <StaffPage
      title={t('title')}
      subtitle={at && t('subtitle', { date: format.longDate(at), time: format.time(at) })}
    >
      <DataState {...board} onRetry={board.reload}>
        {({ collected, due, here, finished, stations, doctors, discounts, lowStock }) => (
          <>
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
              <FigureTile
                label={t('figures.collected')}
                value={format.money(collected)}
                icon={MoneyIcon}
                colour="green"
              />
              <FigureTile
                label={t('figures.due')}
                value={format.money(due)}
                icon={WalletIcon}
                colour="orange"
              />
              <FigureTile
                label={t('figures.here')}
                value={format.number(here)}
                icon={UsersIcon}
                colour="blue"
              />
              <FigureTile
                label={t('figures.finished')}
                value={format.number(finished)}
                icon={CheckCircleIcon}
                colour="violet"
              />
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
              <div className="grid grid-cols-[minmax(0,1fr)] gap-5 max-xl:order-last">
                <Waits stations={stations} />
                <Doctors doctors={doctors} />
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
                <Approvals onChange={() => void board.reload()} />
                <Shifts />
                <Panel title={t('given.title')}>
                  {discounts.length ? (
                    <ul className="divide-y divide-border">
                      {discounts.map(
                        ({ visitId, visitCode, percent, reasonCode, givenBy, saved }) => (
                          <li
                            key={visitId}
                            className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold">
                                {t('approve.discountOff', { code: visitCode, percent })}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {[
                                  reasonCode && tReason(reasonCode),
                                  givenBy && t('given.by', { name: givenBy }),
                                ]
                                  .filter(Boolean)
                                  .join('. ')}
                              </p>
                            </div>
                            <span className="whitespace-nowrap tabular-nums">
                              {format.money(saved)}
                            </span>
                          </li>
                        ),
                      )}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground">{t('given.none')}</p>
                  )}
                </Panel>
                <Panel title={t('stock.title')}>
                  {lowStock.length ? (
                    <ul className="divide-y divide-border">
                      {lowStock.map(({ id, genericName, concentration, defaultUnit, left }) => (
                        <li
                          key={id}
                          className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                        >
                          <span className="min-w-0">
                            {[genericName, concentration].filter(Boolean).join(' ')}
                          </span>
                          <Badge variant={left < NEARLY_GONE ? 'destructive' : 'warn'}>
                            {t('stock.left', { count: left, unit: defaultUnit })}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground">{t('stock.none')}</p>
                  )}
                </Panel>
              </div>
            </div>
          </>
        )}
      </DataState>
    </StaffPage>
  );
}
