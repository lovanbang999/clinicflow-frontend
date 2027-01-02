'use client';

import { useTranslations } from 'next-intl';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Avatar } from '@/components/core/Avatar';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import type { PricedDoctor } from '../api/price-list';

export function FeeTable({
  rows,
  onPrice,
}: {
  rows: PricedDoctor[];
  onPrice: (doctor: PricedDoctor) => void;
}) {
  const t = useTranslations('catalog');
  const format = useFormat();
  const doctorName = useDoctorName();
  const specialtyName = useSpecialtyName();
  const columns: Column<PricedDoctor>[] = [
    {
      key: 'name',
      header: t('columns.doctor'),
      className: '@max-2xl:basis-full',
      cell: ({ fullName, specialties, licenseNumber, hasHours }) => (
        <div className="flex items-center gap-3">
          <Avatar name={fullName} />
          <div className="min-w-0">
            <p className="font-semibold">{doctorName(fullName)}</p>
            <p className="text-sm text-muted-foreground">
              {[
                ...specialties.map(specialtyName),
                licenseNumber && t('license', { number: licenseNumber }),
              ]
                .filter(Boolean)
                .join(', ')}
            </p>
            {!hasHours && (
              <Badge variant="warn" className="mt-1">
                {t('noHours')}
              </Badge>
            )}
          </div>
        </div>
      ),
    },
    { key: 'room', header: t('columns.room'), cell: ({ room }) => room?.name ?? '' },
    {
      key: 'fee',
      header: t('columns.fee'),
      align: 'right',
      cell: ({ price }) =>
        price ? format.money(price) : <span className="text-muted-foreground">{t('noFee')}</span>,
    },
    {
      key: 'actions',
      header: t('actions.price'),
      align: 'right',
      isAction: true,
      cell: (doctor) => (
        <Button
          size="sm"
          variant="secondary"
          aria-label={`${t('actions.price')}: ${doctor.fullName}`}
          onClick={() => onPrice(doctor)}
        >
          {t('actions.price')}
        </Button>
      ),
    },
  ];
  return <ListTable label={t('tabs.doctors')} columns={columns} rows={rows} />;
}
