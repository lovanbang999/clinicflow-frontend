'use client';

import { useTranslations } from 'next-intl';
import { Panel, StaffPage } from '@/components/clinic/StaffPage';
import { Button } from '@/components/ui/button';
import { DataState } from '@/components/ui/data-state';
import { EmptyState } from '@/components/ui/empty-state';
import { visitsApi } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { useFormat } from '@/hooks/useFormat';

/** The owner answers here when a cashier wants to give more than they may. */
export default function ApprovalsPage() {
  const t = useTranslations('cashier.approvals');
  const tReason = useTranslations('care.discountReasons');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const board = useBoard(() => visitsApi.waitingDiscounts());

  const decide = (id: string, approve: boolean) =>
    run(() => visitsApi.decideDiscount(id, approve), {
      done: t(approve ? 'approved' : 'refused'),
      then: () => void board.reload(),
    });

  return (
    <StaffPage title={t('title')} subtitle={t('subtitle')}>
      <Panel>
        <DataState {...board} onRetry={board.reload} empty={<EmptyState title={t('none')} />}>
          {(requests) => (
            <ul className="divide-y divide-border">
              {requests.map((request) => (
                <li key={request.id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {request.patientName}
                      <span className="ml-2 font-normal text-muted-foreground">{request.visitCode}</span>
                    </p>
                    <p>
                      {t('off', {
                        percent: request.percent,
                        before: format.money(request.total),
                        after: format.money(request.total * (1 - request.percent / 100)),
                      })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {[tReason(request.reason), request.note].filter(Boolean).join('. ')}.{' '}
                      {t('from', { name: request.requestedBy, time: format.time(request.createdAt) })}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" disabled={isBusy} onClick={() => decide(request.id, false)}>
                      {t('refuse')}
                    </Button>
                    <Button disabled={isBusy} onClick={() => decide(request.id, true)}>
                      {t('approve')}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </DataState>
      </Panel>
    </StaffPage>
  );
}
