'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Person } from '@/components/clinic/Person';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Pagination } from '@/components/core/Pagination';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { SearchBox } from '@/components/core/SearchBox';
import { myPatientsApi } from '@/features/doctors/api/my-patients';
import { DoctorPatientDrawer } from '@/features/medical-records/components/DoctorPatientDrawer';
import { useApiData } from '@/hooks/useApiData';
import { useDebounce } from '@/hooks/useDebounce';
import { useFormat } from '@/hooks/useFormat';
import type { DoctorPatientSummary } from '@/types';

const PAGE_SIZE = 10;

/** Everybody the doctor has seen, with or without an appointment. */
export default function DoctorPatientsPage() {
  const t = useTranslations('doctorPatients');
  const tCommon = useTranslations('common');
  const format = useFormat();
  const [query, setQuery] = useState('');
  const search = useDebounce(query.trim(), 300);
  // A page belongs to its search: another search starts at the first one
  const [place, setPlace] = useState({ search: '', page: 1 });
  const page = place.search === search ? place.page : 1;
  const [opened, setOpened] = useState<DoctorPatientSummary | null>(null);

  const list = useApiData<Awaited<ReturnType<typeof myPatientsApi.list>> | null>(
    () => myPatientsApi.list({ page, limit: PAGE_SIZE, search: search || undefined }),
    null,
    [page, search],
  );

  const columns: Column<DoctorPatientSummary>[] = [
    {
      key: 'patient',
      header: t('columns.patient'),
      className: '@max-2xl:basis-full',
      cell: (patient) => <Person patient={patient} code={patient.patientCode} />,
    },
    {
      key: 'phone',
      header: t('columns.phone'),
      className: 'whitespace-nowrap',
      cell: ({ phone }) => phone || <span className="text-muted-foreground">{t('noPhone')}</span>,
    },
    {
      key: 'visits',
      header: t('columns.visits'),
      className: 'whitespace-nowrap',
      cell: ({ totalVisits }) => t('visits', { count: totalVisits }),
    },
    {
      key: 'lastVisit',
      header: t('columns.lastVisit'),
      className: '@max-2xl:basis-3/5',
      cell: ({ lastVisitDate, lastDiagnosis }) => (
        <>
          {format.date(lastVisitDate)}
          <span className="block text-sm text-muted-foreground">
            {lastDiagnosis ?? t('noDiagnosis')}
          </span>
        </>
      ),
    },
    {
      key: 'actions',
      header: t('columns.actions'),
      align: 'right',
      isAction: true,
      cell: (patient) => (
        <Button
          size="sm"
          variant="secondary"
          aria-label={`${t('view')}: ${patient.fullName}`}
          onClick={() => setOpened(patient)}
        >
          {t('view')}
        </Button>
      ),
    },
  ];

  return (
    <StaffPage
      title={t('title')}
      subtitle={
        !search && list.data ? t('description', { count: list.data.pagination.total }) : undefined
      }
    >
      <SearchBox
        label={t('search')}
        value={query}
        onValueChange={setQuery}
        className="sm:max-w-md"
      />
      <Panel isFlush>
        <DataState
          {...list}
          onRetry={list.refetch}
          isEmpty={(data) => data?.patients.length === 0}
          empty={
            search ? (
              <EmptyState title={t('noMatch')} hint={t('noMatchHint')} />
            ) : (
              <EmptyState title={t('none')} />
            )
          }
        >
          {(data) =>
            data && (
              <>
                <ListTable
                  label={t('title')}
                  columns={columns}
                  rows={data.patients}
                  onSelect={setOpened}
                />
                {data.pagination.totalPages > 1 && (
                  <Pagination
                    page={page}
                    totalPages={data.pagination.totalPages}
                    onPageChange={(next) => setPlace({ search, page: next })}
                    previousLabel={tCommon('previous')}
                    nextLabel={tCommon('next')}
                  >
                    {t('page', {
                      page,
                      totalPages: data.pagination.totalPages,
                      total: data.pagination.total,
                    })}
                  </Pagination>
                )}
              </>
            )
          }
        </DataState>
      </Panel>
      <DoctorPatientDrawer
        patient={opened}
        open={!!opened}
        onOpenChange={(isOpen) => !isOpen && setOpened(null)}
      />
    </StaffPage>
  );
}
