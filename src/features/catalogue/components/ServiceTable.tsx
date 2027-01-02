'use client';

import { useTranslations } from 'next-intl';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Badge } from '@/components/core/Badge';
import { Switch } from '@/components/core/Switch';
import { useFormat } from '@/hooks/useFormat';
import type { PricedService } from '../api/price-list';

interface ServiceTableProps {
  label: string;
  rows: PricedService[];
  isProcedure: boolean;
  isBusy: boolean;
  onOnline: (service: PricedService, isOnline: boolean) => void;
  actions: (service: PricedService) => React.ReactNode;
}

/** Tests and procedures, with what matters when somebody orders one. */
export function ServiceTable({
  label,
  rows,
  isProcedure,
  isBusy,
  onOnline,
  actions,
}: ServiceTableProps) {
  const t = useTranslations('catalog');
  const format = useFormat();

  const about: Column<PricedService>[] = isProcedure
    ? [
        {
          key: 'consent',
          header: t('columns.consent'),
          cell: ({ invasive }) => t(invasive ? 'yes' : 'no'),
        },
        {
          key: 'observe',
          header: t('columns.observe'),
          cell: ({ observeMinutes }) =>
            observeMinutes ? t('minutes', { count: observeMinutes }) : t('no'),
        },
      ]
    : [
        {
          key: 'online',
          header: t('columns.online'),
          cell: (service) =>
            service.radiation ? (
              <span className="text-muted-foreground">{t('onlyOrdered')}</span>
            ) : (
              <span className="inline-flex items-center gap-2.5">
                <Switch
                  aria-label={t('online', { name: service.name })}
                  checked={service.bookableOnline}
                  disabled={isBusy || !service.isActive}
                  onCheckedChange={(isOnline) => onOnline(service, isOnline)}
                />
                <span aria-hidden>{t(service.bookableOnline ? 'onlineOn' : 'onlineOff')}</span>
              </span>
            ),
        },
      ];

  const columns: Column<PricedService>[] = [
    {
      key: 'name',
      header: t(isProcedure ? 'columns.procedure' : 'columns.service'),
      className: '@max-2xl:basis-full',
      cell: ({ name, fastingHours, isActive }) => (
        <>
          <p className="font-semibold">{name}</p>
          {!isProcedure && (
            <p className="text-sm text-muted-foreground">
              {fastingHours ? t('fasting', { count: fastingHours }) : t('noFasting')}
            </p>
          )}
          {!isActive && (
            <Badge variant="warn" className="mt-1">
              {t('stopped')}
            </Badge>
          )}
        </>
      ),
    },
    {
      key: 'category',
      header: t('columns.category'),
      className: '@max-2xl:hidden',
      cell: ({ category }) => category?.name ?? '',
    },
    ...about,
    {
      key: 'price',
      header: t('columns.price'),
      align: 'right',
      cell: ({ price }) => format.money(price),
    },
    { key: 'actions', header: t('actions.edit'), align: 'right', isAction: true, cell: actions },
  ];

  return <ListTable label={label} columns={columns} rows={rows} />;
}
