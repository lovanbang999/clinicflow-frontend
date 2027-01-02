'use client';

import { useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { PrinterIcon } from '@phosphor-icons/react';
import { PaperFrame } from '@/components/clinic/PaperFrame';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { Icon } from '@/components/core/Icon';
import { SegmentedControl } from '@/components/core/SegmentedControl';
import { Skeleton } from '@/components/ui/skeleton';
import { useApiData } from '@/hooks/useApiData';
import { useFormat } from '@/hooks/useFormat';
import { printHtml } from '@/lib/utils/print-html';
import { meApi } from '../api/me';
import type { MyVisitDetail } from '../api/types';
import { PatientPage } from '../components/PatientPage';
import { papersOf } from '../utils/papers';

/** The papers of a visit as they are printed. The browser saves them as a PDF. */
export default function DocumentPage() {
  const { id } = useParams<{ id: string }>();
  const visit = useApiData<MyVisitDetail | null>(() => meApi.visit(id), null, [id]);
  return (
    <DataState
      {...visit}
      onRetry={visit.refetch}
      loading={<Skeleton className="h-140 rounded-2xl" />}
    >
      {(found) => <Papers visit={found} />}
    </DataState>
  );
}

function Papers({ visit }: { visit: MyVisitDetail }) {
  const t = useTranslations('portalRecords');
  const format = useFormat();
  const asked = useSearchParams().get('kind');
  const papers = papersOf(visit);
  const [kind, setKind] = useState(papers.find((paper) => paper === asked) ?? 'RECORD');
  const html = useApiData<string | null>(
    async () => (papers.length ? meApi.document(visit.id, kind) : ''),
    null,
    [visit.id, kind],
  );

  return (
    <PatientPage
      title={t(`visit.paper.${kind}`)}
      subtitle={`${visit.patientName}, ${format.date(visit.visitDate)}`}
      back={{ href: `/patient/visits/${visit.id}`, label: t('document.back') }}
      actions={
        <Button disabled={!html.data} onClick={() => html.data && printHtml(html.data)}>
          <Icon icon={PrinterIcon} size={18} />
          {t('document.print')}
        </Button>
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        <SegmentedControl
          label={t('visit.papers')}
          value={kind}
          onValueChange={setKind}
          options={papers.map((value) => ({ value, label: t(`visit.paper.${value}`) }))}
        />
        <DataState
          {...html}
          onRetry={html.refetch}
          isEmpty={(text) => !text}
          loading={<Skeleton className="h-140 rounded-2xl" />}
        >
          {(text) => <PaperFrame html={text} title={t(`visit.paper.${kind}`)} />}
        </DataState>
        <p className="text-sm text-muted-foreground">{t('document.pdfHint')}</p>
      </div>
    </PatientPage>
  );
}
