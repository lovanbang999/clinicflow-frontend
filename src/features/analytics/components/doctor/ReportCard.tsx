'use client';

import { useTranslations } from 'next-intl';
import { Panel } from '@/components/clinic/StaffPage';
import { DataState, SkeletonRows } from '@/components/ui/data-state';
import { useApiData } from '@/hooks/useApiData';

interface CardProps<T> {
  title: string;
  hint?: string | ((data: T) => string);
  isEmpty?: (data: T) => boolean;
  /** Instead of "No data yet". */
  empty?: string;
  children: (data: T) => React.ReactNode;
}

interface AnswerCardProps<T> extends CardProps<T> {
  answer: Pick<ReturnType<typeof useApiData<T | null>>, 'data' | 'isLoading' | 'error' | 'refetch'>;
}

/** One question of the report, with an answer that is loaded elsewhere. */
export function AnswerCard<T>({
  title,
  hint,
  answer,
  isEmpty = (data) => Array.isArray(data) && data.length === 0,
  empty,
  children,
}: AnswerCardProps<T>) {
  const t = useTranslations('doctorWorkspace');
  const line = typeof hint === 'function' ? answer.data !== null && hint(answer.data) : hint;

  return (
    <Panel aria-label={title}>
      <h2 className="text-[18px] font-semibold tracking-[-0.018em]">{title}</h2>
      {line && <p className="text-sm text-muted-foreground">{line}</p>}
      <div className="mt-4">
        <DataState
          {...answer}
          onRetry={answer.refetch}
          isEmpty={isEmpty}
          empty={<p className="py-6 text-center text-muted-foreground">{empty ?? t('noData')}</p>}
          loading={<SkeletonRows rows={3} />}
        >
          {children}
        </DataState>
      </div>
    </Panel>
  );
}

/** Loads its answer and fails on its own, so a gap never looks like a zero. */
export function ReportCard<T>({ load, ...card }: CardProps<T> & { load: () => Promise<T> }) {
  return <AnswerCard {...card} answer={useApiData<T | null>(load, null)} />;
}
