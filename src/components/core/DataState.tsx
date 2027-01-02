'use client';

import { useTranslations } from 'next-intl';
import { CloudSlashIcon } from '@phosphor-icons/react';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { Skeleton } from '@/components/ui/skeleton';

interface DataStateProps<T> {
  /** Undefined or null until the first answer. */
  data: T | null | undefined;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  /** Lists count as empty by themselves. */
  isEmpty?: (data: T) => boolean;
  /** Shown instead of the default "Nothing here yet". */
  empty?: React.ReactNode;
  /** Shown instead of the default grey rows. */
  loading?: React.ReactNode;
  children: (data: T) => React.ReactNode;
}

const isEmptyList = (data: unknown) => Array.isArray(data) && data.length === 0;

/**
 * The four states every screen has: loading, empty, failed with a way to try
 * again, and the data. Data that is already there stays during a reload.
 */
export function DataState<T>({
  data,
  isLoading,
  error,
  onRetry,
  isEmpty = isEmptyList,
  empty,
  loading,
  children,
}: DataStateProps<T>) {
  const t = useTranslations('ui.states');
  const tUi = useTranslations('ui');
  const hasData = data !== null && data !== undefined && !isEmpty(data);

  if (hasData) return children(data);
  if (isLoading) {
    return (
      <div role="status" aria-label={tUi('loading')}>
        {loading ?? <SkeletonRows />}
      </div>
    );
  }
  if (error) {
    return (
      <EmptyState
        tone="error"
        icon={CloudSlashIcon}
        title={t('errorTitle')}
        hint={t('errorHint')}
        action={
          <Button variant="secondary" onClick={onRetry}>
            {t('retry')}
          </Button>
        }
      />
    );
  }
  return empty ?? <EmptyState title={t('emptyTitle')} />;
}

export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <div aria-hidden className="grid gap-4 p-5">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
          <Skeleton className="h-6 w-20 rounded-sm" />
        </div>
      ))}
    </div>
  );
}
