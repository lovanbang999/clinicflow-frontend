'use client';

import { useTranslations } from 'next-intl';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { Button } from '@/components/core/Button';
import { useAction } from '@/hooks/useAction';
import { useFormat } from '@/hooks/useFormat';
import { connectionsApi, type ConnectionJob } from '../api/connections';

/** Why it is not there yet, in words, with what the other system said. */
export function JobProblem({ job }: { job: ConnectionJob }) {
  const t = useTranslations('connections');
  const format = useFormat();
  const { problem, answer, status, attempts, nextTryAt } = job;
  if (!problem) return null;
  const key = `problems.${problem}` as 'problems.FAILED';
  return (
    <span className="block text-sm text-muted-foreground">
      {t.has(key) ? t(key) : t('problems.FAILED')}
      {answer && ` ${t('answer', { answer })}`}
      {status === 'WAITING' &&
        ` ${t('nextTry', { count: attempts, time: format.time(nextTryAt) })}`}
    </span>
  );
}

interface RetryButtonProps {
  job: ConnectionJob;
  /** Several of these stand in a list. */
  label: string;
  onDone: () => void;
}

/** Sends it now, and says what came of it. */
export function RetryButton({ job, label, onDone }: RetryButtonProps) {
  const t = useTranslations('connections');
  const { run, isBusy } = useAction();
  if (job.status === 'DONE' || !job.problem) return null;
  return (
    <Button
      size="sm"
      variant="secondary"
      disabled={isBusy}
      aria-label={t('retryLabel', { name: label })}
      onClick={() => run(() => connectionsApi.retry(job.id), { then: onDone })}
    >
      {t(isBusy ? 'sending' : 'retry')}
    </Button>
  );
}

export function JobStatus({ job }: { job: ConnectionJob }) {
  return (
    <>
      <StatusBadge kind="job" status={job.status} />
      <JobProblem job={job} />
    </>
  );
}
