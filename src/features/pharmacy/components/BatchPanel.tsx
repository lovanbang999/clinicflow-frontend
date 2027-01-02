'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Facts } from '@/components/core/Facts';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useFormat } from '@/hooks/useFormat';
import { stockApi, type BatchDetail } from '../api/stock';
import { HoldDialog, RecallCallDialog } from './StockDialogs';

type Dialog = 'hold' | 'release' | 'writeOff' | BatchDetail['recipients'][number];

/** One batch: where it went, and what to do when it is recalled. */
export function BatchPanel({ batchId, onChange }: { batchId: string; onChange: () => void }) {
  const t = useTranslations('dispensary');
  const tCare = useTranslations('care');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const detail = useApiData<BatchDetail | null>(() => stockApi.batch(batchId), null, [batchId]);
  const finish = () => {
    setDialog(null);
    void detail.refetch();
    onChange();
  };

  return (
    <DataState {...detail} onRetry={detail.refetch}>
      {(data) => {
        if (!data) return null;
        const { batch, recipients, movements } = data;
        const isHeld = batch.state === 'HELD';
        return (
          <div className="grid gap-5">
            <div className="grid justify-items-start gap-1">
              <h2 className="text-[18px] font-semibold tracking-[-0.018em]">
                {batch.medicine.genericName}
              </h2>
              <StatusBadge kind="batch" status={batch.state} />
            </div>
            {isHeld && (
              <Notice
                tone="danger"
                title={t('batch.heldBecause', { reason: batch.holdReason ?? '' })}
              >
                {batch.holdDocument}
              </Notice>
            )}
            <Facts
              facts={[
                [t('columns.lot'), batch.lot],
                [t('columns.expiry'), batch.expiry && format.date(batch.expiry)],
                [t('columns.left'), format.number(batch.quantity)],
                [t('stock.bill'), batch.supplierBill],
              ]}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={isHeld ? 'secondary' : 'destructive'}
                onClick={() => setDialog(isHeld ? 'release' : 'hold')}
              >
                {t(isHeld ? 'batch.release' : 'batch.hold')}
              </Button>
              {batch.quantity > 0 && (isHeld || batch.state === 'EXPIRED') && (
                <Button size="sm" variant="secondary" onClick={() => setDialog('writeOff')}>
                  {t('batch.writeOff')}
                </Button>
              )}
            </div>
            <section>
              <h3 className="mb-1 font-semibold">{t('batch.recipients')}</h3>
              {!recipients.length && (
                <p className="text-muted-foreground">{t('batch.noRecipients')}</p>
              )}
              <ul className="divide-y divide-border">
                {recipients.map((recipient) => {
                  const wasReached = recipient.calls.some(({ reached }) => reached);
                  return (
                    <li
                      key={`${recipient.visitId}-${recipient.date}`}
                      className="flex items-center justify-between gap-2 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="font-medium">{recipient.patientName}</p>
                        <p className="text-sm text-muted-foreground">
                          {recipient.callNumber ?? tCare('noPhone')}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {t('batch.received', {
                            quantity: recipient.quantity,
                            date: format.date(recipient.date),
                          })}
                        </p>
                        {recipient.calls.at(-1)?.note && (
                          <p className="text-sm">{recipient.calls.at(-1)?.note}</p>
                        )}
                      </div>
                      {isHeld &&
                        (wasReached ? (
                          <Badge variant="done">{t('batch.calledDone')}</Badge>
                        ) : (
                          <Button size="sm" onClick={() => setDialog(recipient)}>
                            {t('batch.call')}
                          </Button>
                        ))}
                    </li>
                  );
                })}
              </ul>
            </section>
            <section>
              <h3 className="mb-1 font-semibold">{t('batch.movements')}</h3>
              <ul className="divide-y divide-border">
                {movements.map((movement) => (
                  <li key={movement.id} className="flex justify-between gap-3 py-2">
                    <span>
                      {t(`batch.kind.${movement.kind}`)}
                      <span className="block text-sm text-muted-foreground">
                        {[format.dateTime(movement.createdAt), movement.by, movement.reason]
                          .filter(Boolean)
                          .join(', ')}
                      </span>
                    </span>
                    <span className="font-medium">
                      {movement.quantity > 0 && '+'}
                      {format.number(movement.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {dialog === 'hold' && (
              <HoldDialog detail={data} onClose={() => setDialog(null)} onDone={finish} />
            )}
            {(dialog === 'release' || dialog === 'writeOff') && (
              <FormDialog
                isOpen
                isDestructive={dialog === 'writeOff'}
                onOpenChange={(isOpen) => !isOpen && setDialog(null)}
                title={t(`batch.${dialog}Title`, { lot: batch.lot })}
                description={
                  dialog === 'release'
                    ? t('batch.releaseText')
                    : t('batch.writeOffText', { quantity: batch.quantity })
                }
                submitLabel={t(`batch.${dialog}`)}
                isBusy={isBusy}
                onSubmit={() =>
                  run(
                    () =>
                      dialog === 'release'
                        ? stockApi.release(batch.id)
                        : stockApi.writeOff(batch.id),
                    {
                      done: t(dialog === 'release' ? 'batch.released' : 'batch.writtenOff'),
                      then: finish,
                    },
                  )
                }
              />
            )}
            {dialog && typeof dialog === 'object' && (
              <RecallCallDialog
                batchId={batch.id}
                recipient={dialog}
                onClose={() => setDialog(null)}
                onDone={finish}
              />
            )}
          </div>
        );
      }}
    </DataState>
  );
}
