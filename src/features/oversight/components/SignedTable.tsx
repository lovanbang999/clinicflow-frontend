'use client';

import { useTranslations } from 'next-intl';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Pagination } from '@/components/core/Pagination';
import { Button } from '@/components/core/Button';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import type { SignedPage } from '../api/oversight';

type Row = SignedPage['visits'][number];

export function SignedTable({
  data,
  onPageChange,
}: {
  data: SignedPage;
  onPageChange: (page: number) => void;
}) {
  const t = useTranslations('review');
  const format = useFormat();
  const doctorName = useDoctorName();
  const columns: Column<Row>[] = [
    {
      key: 'patient',
      header: t('columns.patient'),
      className: '@max-2xl:basis-full',
      cell: ({ patientProfile, code }) => (
        <>
          <p className="font-semibold">{patientProfile.fullName}</p>
          <p className="text-sm text-muted-foreground">
            {[code, patientProfile.patientCode].join(', ')}
          </p>
        </>
      ),
    },
    {
      key: 'diagnosis',
      header: t('columns.diagnosis'),
      cell: ({ medicalRecord }) =>
        [medicalRecord?.diagnosisCode, medicalRecord?.diagnosisName].filter(Boolean).join(' '),
    },
    {
      key: 'doctor',
      header: t('columns.signedBy'),
      cell: ({ doctor }) => doctorName(doctor.fullName),
    },
    {
      key: 'when',
      header: t('columns.when'),
      className: 'whitespace-nowrap',
      cell: ({ signedAt }) => format.dateTime(signedAt),
    },
    {
      key: 'actions',
      header: t('openRecord'),
      align: 'right',
      isAction: true,
      cell: ({ id, patientProfile }) => (
        <Button asChild size="sm" variant="secondary">
          <Link
            aria-label={`${t('openRecord')}: ${patientProfile.fullName}`}
            href={`/staff/record/${id}`}
          >
            {t('openRecord')}
          </Link>
        </Button>
      ),
    },
  ];
  const { pagination, visits } = data;
  return (
    <>
      <ListTable label={t('tabs.signed')} columns={columns} rows={visits} />
      {pagination.totalPages > 1 && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={onPageChange}
          previousLabel={t('previous')}
          nextLabel={t('next')}
        >
          {t('page', pagination)}
        </Pagination>
      )}
    </>
  );
}
