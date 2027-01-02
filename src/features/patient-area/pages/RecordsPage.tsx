'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ClipboardTextIcon, FlaskIcon } from '@phosphor-icons/react';
import { CountTabs } from '@/components/core/CountTabs';
import { Panel } from '@/components/core/Panel';
import { Badge } from '@/components/core/Badge';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { SearchBox } from '@/components/core/SearchBox';
import { useApiData } from '@/hooks/useApiData';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { withoutAccents } from '@/lib/utils/helpers';
import { meApi } from '../api/me';
import type { FamilyMember, LatestResult, MyVisit } from '../api/types';
import { ClosedNote, WhoFilter } from '../components/Family';
import { PatientPage, Section } from '../components/PatientPage';
import { ResultCard } from '../components/ResultCard';
import { Row, Rows } from '../components/Rows';
import { useWho } from '../hooks/useWho';

interface Records {
  people: FamilyMember[];
  visits: MyVisit[];
  results: LatestResult[];
}

/** Signed records only, by month, and the newest result of every test. */
export default function RecordsPage() {
  const t = useTranslations('portalRecords.list');
  const records = useApiData<Records | null>(async () => {
    const [people, visits, results] = await Promise.all([
      meApi.people(),
      meApi.visits(),
      meApi.results(),
    ]);
    return { people, visits: visits.filter(({ isSigned }) => isSigned), results };
  }, null);
  return (
    <PatientPage title={t('title')}>
      <DataState {...records} onRetry={records.refetch}>
        {(found) => <Lists {...found} />}
      </DataState>
    </PatientPage>
  );
}

function Lists({ people, visits, results }: Records) {
  const t = useTranslations('portalRecords.list');
  const [tab, setTab] = useState<'visits' | 'results'>('visits');
  const { ofWho } = useWho(people);
  const myVisits = ofWho(visits);
  const myResults = ofWho(results);
  return (
    <>
      <WhoFilter people={people} />
      <ClosedNote people={people} />
      <CountTabs
        label={t('title')}
        value={tab}
        onValueChange={setTab}
        tabs={[
          { value: 'visits', label: t('visits'), count: myVisits.length },
          { value: 'results', label: t('results'), count: myResults.length },
        ]}
      >
        {tab === 'visits' ? <Visits visits={myVisits} /> : <Results results={myResults} />}
      </CountTabs>
    </>
  );
}

function Visits({ visits }: { visits: MyVisit[] }) {
  const t = useTranslations('portalRecords.list');
  const format = useFormat();
  const doctorName = useDoctorName();
  const [search, setSearch] = useState('');
  const term = withoutAccents(search.trim());
  const found = visits.filter(({ diagnosisName, patientName, doctor, resultNames }) =>
    withoutAccents(
      [
        diagnosisName,
        patientName,
        doctor.fullName,
        ...resultNames.map(({ serviceName }) => serviceName),
      ].join(' '),
    ).includes(term),
  );
  const months = Map.groupBy(found, ({ visitDate }) => visitDate.slice(0, 7));

  if (!visits.length) {
    return (
      <EmptyState icon={ClipboardTextIcon} title={t('noVisits')} hint={t('noVisitsHint')} isCard />
    );
  }
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <SearchBox
        label={t('search')}
        value={search}
        onValueChange={setSearch}
        className="w-full max-w-md"
      />
      {!found.length && <p className="text-muted-foreground">{t('noMatch')}</p>}
      {[...months].map(([month, rows]) => (
        <Section key={month} title={format.monthYear(rows[0].visitDate)}>
          <Rows>
            {rows.map((visit) => (
              <VisitRow
                key={visit.id}
                visit={visit}
                end={
                  <>
                    {visit.resultNames.length > 0 && (
                      <Badge variant={visit.hasNews ? 'live' : 'secondary'}>
                        {t('resultCount', { count: visit.resultNames.length })}
                      </Badge>
                    )}
                    {visit.hasPrescription && (
                      <Badge variant="secondary">{t('prescription')}</Badge>
                    )}
                  </>
                }
                detail={`${visit.patientName}, ${doctorName(visit.doctor.fullName)}`}
              />
            ))}
          </Rows>
        </Section>
      ))}
    </div>
  );
}

const VisitRow = ({
  visit,
  detail,
  end,
}: {
  visit: MyVisit;
  detail: string;
  end: React.ReactNode;
}) => (
  <Row
    href={`/patient/visits/${visit.id}`}
    date={visit.visitDate}
    title={visit.diagnosisName ?? visit.code}
    detail={detail}
    end={end}
  />
);

function Results({ results }: { results: LatestResult[] }) {
  const t = useTranslations('portalRecords');
  const format = useFormat();
  if (!results.length) {
    return (
      <EmptyState
        icon={FlaskIcon}
        title={t('list.noResults')}
        hint={t('list.noResultsHint')}
        isCard
      />
    );
  }
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-2">
        {results.map((result) => (
          <Panel key={result.id}>
            <p className="mb-2 text-sm text-muted-foreground">
              {result.patientName}, {format.date(result.visitDate)}
            </p>
            <ResultCard
              result={result}
              footer={
                <Link
                  href={`/patient/visits/${result.visitId}`}
                  className="focus-ring justify-self-start rounded-md py-1 font-medium text-primary hover:underline"
                >
                  {t('list.openVisit')}
                </Link>
              }
            />
          </Panel>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">{t('result.outOfRange')}</p>
    </>
  );
}
