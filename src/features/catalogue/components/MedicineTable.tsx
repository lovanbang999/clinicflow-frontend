'use client';

import { useTranslations } from 'next-intl';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Badge } from '@/components/core/Badge';
import { useFormat } from '@/hooks/useFormat';
import type { PricedMedicine } from '../api/price-list';

export function MedicineTable({
  rows,
  actions,
}: {
  rows: PricedMedicine[];
  actions: (medicine: PricedMedicine) => React.ReactNode;
}) {
  const t = useTranslations('catalog');
  const format = useFormat();
  const columns: Column<PricedMedicine>[] = [
    {
      key: 'name',
      header: t('columns.medicine'),
      className: '@max-2xl:basis-full',
      cell: ({
        genericName,
        brandName,
        concentration,
        dosageForm,
        kind,
        isActive,
        hasInteractionData,
      }) => (
        <>
          <p className="font-semibold">{[genericName, concentration].filter(Boolean).join(' ')}</p>
          <p className="text-sm text-muted-foreground">
            {[brandName, dosageForm].filter(Boolean).join(', ')}
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5 empty:hidden">
            {!isActive && <Badge variant="warn">{t('stopped')}</Badge>}
            {kind === 'SUPPLEMENT' && <Badge variant="secondary">{t('supplement')}</Badge>}
          </div>
          {kind === 'DRUG' && !hasInteractionData && (
            <p className="text-sm text-muted-foreground">{t('noInteractions')}</p>
          )}
        </>
      ),
    },
    {
      key: 'registration',
      header: t('columns.registration'),
      className: '@max-2xl:hidden',
      cell: ({ registrationNumber }) => registrationNumber ?? '',
    },
    {
      key: 'stock',
      header: t('columns.stock'),
      align: 'right',
      cell: ({ stockQuantity, defaultUnit }) => `${format.number(stockQuantity)} ${defaultUnit}`,
    },
    {
      key: 'price',
      header: t('columns.unitPrice'),
      align: 'right',
      cell: ({ price }) => format.money(price),
    },
    { key: 'actions', header: t('actions.edit'), align: 'right', isAction: true, cell: actions },
  ];
  return <ListTable label={t('tabs.medicines')} columns={columns} rows={rows} />;
}
