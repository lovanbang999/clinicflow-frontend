'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { TablePagination } from '@/components/shared/TablePagination';
import { accessApi, type EmergencyAccess } from '@/features/access/api/access';
import { useApiHandler } from '@/hooks/useApiHandler';
import { useAuthStore } from '@/lib/store/authStore';
import type { PaginatedResult } from '@/types';
import { useFormat } from '@/hooks/useFormat';

const PAGE_SIZE = 10;

export default function EmergencyReviewPage() {
  const t = useTranslations('staff.emergencyReview');

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6 sm:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('title')}</h1>
        <p className="mt-1.5 text-sm text-muted-ink">{t('subtitle')}</p>
      </div>
      <Tabs defaultValue="waiting">
        <TabsList>
          <TabsTrigger value="waiting" className="cursor-pointer px-4">{t('waiting')}</TabsTrigger>
          <TabsTrigger value="done" className="cursor-pointer px-4">{t('done')}</TabsTrigger>
        </TabsList>
        <TabsContent value="waiting" className="mt-4">
          <EmergencyList reviewed={false} />
        </TabsContent>
        <TabsContent value="done" className="mt-4">
          <EmergencyList reviewed />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EmergencyList({ reviewed }: { reviewed: boolean }) {
  const t = useTranslations('staff');
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<PaginatedResult<EmergencyAccess> | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const refresh = () => setReload((count) => count + 1);

  useEffect(() => {
    let isStale = false;
    accessApi
      .getEmergencies({ reviewed, page, limit: PAGE_SIZE })
      .then((data) => {
        if (isStale) return;
        setHasFailed(false);
        // The last one of a page was just reviewed
        if (data.items.length === 0 && page > 1) return setPage(page - 1);
        setResult(data);
      })
      .catch(() => {
        if (!isStale) setHasFailed(true);
      });
    return () => {
      isStale = true;
    };
  }, [reviewed, page, reload]);

  if (hasFailed) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-4 text-sm text-muted-ink">
        {t('loadError')}
        <Button variant="outline" size="sm" onClick={refresh}>
          {t('retry')}
        </Button>
      </div>
    );
  }
  if (!result) return <Skeleton className="h-40 w-full rounded-2xl" />;
  if (result.items.length === 0) {
    return (
      <p className="text-sm text-muted-ink">
        {t(reviewed ? 'emergencyReview.emptyDone' : 'emergencyReview.emptyWaiting')}
      </p>
    );
  }

  const { pagination } = result;
  return (
    <div className="space-y-4">
      {result.items.map((access) => (
        <EmergencyItem key={access.id} access={access} onReviewed={refresh} />
      ))}
      {pagination.totalPages > 1 && (
        <TablePagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
          previousLabel={t('accessLog.previous')}
          nextLabel={t('accessLog.next')}
        >
          {t('accessLog.showing', { ...pagination })}
        </TablePagination>
      )}
    </div>
  );
}

function EmergencyItem({ access, onReviewed }: { access: EmergencyAccess; onReviewed: () => void }) {
  const formats = useFormat();
  const t = useTranslations('staff.emergencyReview');
  const tErrors = useTranslations('errors.ACCESS.EMERGENCY');
  const viewerId = useAuthStore((state) => state.user?.id);
  const { execute, isLoading } = useApiHandler();
  const [note, setNote] = useState('');
  const noteId = `note-${access.id}`;
  const isOwn = access.user.id === viewerId;

  const handleReview = () =>
    execute(() => accessApi.reviewEmergency(access.id, note.trim()), {
      onSuccessMsg: t('confirmed'),
      onSuccess: onReviewed,
      // Somebody else may have been faster: show the list as it is now
      onError: onReviewed,
    });

  return (
    <article className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-base font-bold text-foreground">
        {access.patientProfile.fullName} ({access.patientProfile.patientCode})
      </h2>
      <p className="mt-0.5 text-sm text-muted-ink">
        {t('opened', { name: access.user.fullName, time: formats.dateTime(access.createdAt) })}
      </p>
      <p className="mt-3 text-sm text-foreground">
        <span className="font-semibold">{t('reason')}:</span> {access.reason}
      </p>

      {access.reviewedAt ? (
        <div className="mt-3 border-t border-border pt-3 text-sm text-muted-ink">
          {t('reviewedBy', {
            name: access.reviewer?.fullName ?? '',
            time: formats.dateTime(access.reviewedAt),
          })}
          {access.reviewNote && <p className="mt-1 text-foreground">{access.reviewNote}</p>}
        </div>
      ) : isOwn ? (
        <p className="mt-3 text-sm text-muted-ink">{tErrors('OWN_REVIEW')}</p>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="space-y-2">
            <Label htmlFor={noteId}>{t('note')}</Label>
            <Textarea
              id={noteId}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={1000}
              rows={2}
            />
          </div>
          <Button
            onClick={() => void handleReview()}
            disabled={isLoading}
            className="bg-primary hover:bg-primary/90"
          >
            {isLoading ? t('confirming') : t('confirm')}
          </Button>
        </div>
      )}
    </article>
  );
}
