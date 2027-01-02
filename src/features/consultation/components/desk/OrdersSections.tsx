'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { TextField } from '@/components/core/fields';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { Button } from '@/components/core/Button';
import { orderWorkApi } from '@/features/visits/api/order-work';
import { ResultView } from '@/features/visits/components/ResultView';
import { orderStep } from '@/features/visits/utils/order-step';
import { useAction } from '@/hooks/useAction';
import { useFormat } from '@/hooks/useFormat';
import type { VisitDetail, VisitOrder } from '@/types';

export type OrderAction = 'withdraw' | 'redo' | 'do' | 'end';

interface OrdersProps {
  visit: VisitDetail;
  canEdit: boolean;
  onAction: (action: OrderAction, order: VisitOrder) => void;
}

const isPaid = (visit: VisitDetail, order: VisitOrder) =>
  !visit.charges.some(({ refId, status }) => refId === order.id && status === 'UNPAID');
const hasResult = ({ progress }: VisitOrder) => progress === 'APPROVED' || progress === 'SEEN';

function useNotDoneText() {
  const t = useTranslations('consult.orders');
  return ({ notDoneReason }: VisitOrder) =>
    t('notDone', {
      reason: notDoneReason === 'SIGNED_BEFORE_DONE' ? t('notPaidInTime') : (notDoneReason ?? ''),
    });
}

function Explanation({ order, canEdit }: { order: VisitOrder; canEdit: boolean }) {
  const t = useTranslations('consult.orders');
  const { run } = useAction();
  const [saved, setSaved] = useState(order.explanation ?? '');
  const [text, setText] = useState(saved);
  if (!canEdit) return null;
  return (
    <TextField
      label={t('explain')}
      hint={t('explainHint')}
      rows={2}
      value={text}
      onValueChange={setText}
      maxLength={2000}
      onBlur={() => {
        if (text.trim() === saved) return;
        void run(() => orderWorkApi.explain(order.id, text.trim()), {
          done: t('explained'),
          then: () => setSaved(text.trim()),
        });
      }}
    />
  );
}

export function TestsSection({ visit, canEdit, onAction }: OrdersProps) {
  const t = useTranslations('consult.orders');
  const notDone = useNotDoneText();
  const orders = visit.orders.filter(({ service }) => !service?.isProcedure);
  if (!orders.length) return <p className="text-muted-foreground">{t('none')}</p>;

  return (
    <ul className="divide-y divide-border">
      {orders.map((order) => (
        <li key={order.id} className="grid gap-3 py-4 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">{order.serviceName}</h3>
            <StatusBadge
              kind="progress"
              status={orderStep({ ...order, isPaid: isPaid(visit, order) })}
            />
          </div>
          {order.progress === 'NOT_DONE' && (
            <p className="text-sm text-muted-foreground">{notDone(order)}</p>
          )}
          {hasResult(order) && (
            <>
              {/* The box below shows and changes the explanation */}
              <ResultView order={canEdit ? { ...order, explanation: null } : order} />
              <Explanation order={order} canEdit={canEdit} />
            </>
          )}
          {canEdit && (order.progress === 'ORDERED' || hasResult(order)) && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="justify-self-start"
              aria-label={`${t(hasResult(order) ? 'redo' : 'withdraw')}: ${order.serviceName}`}
              onClick={() => onAction(hasResult(order) ? 'redo' : 'withdraw', order)}
            >
              {t(hasResult(order) ? 'redo' : 'withdraw')}
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ProceduresSection({ visit, canEdit, me, onAction }: OrdersProps & { me?: string }) {
  const t = useTranslations('consult.procedures');
  const tOrders = useTranslations('consult.orders');
  const tRoom = useTranslations('procedures');
  const format = useFormat();
  const notDone = useNotDoneText();
  const orders = visit.orders.filter(({ service }) => service?.isProcedure);
  if (!orders.length) return <p className="text-muted-foreground">{t('none')}</p>;

  return (
    <ul className="divide-y divide-border">
      {orders.map((order) => {
        const { procedure } = order;
        const isMine = order.performedBy === me;
        const isWatched = !!procedure?.observeUntil && !procedure.endedAt;
        return (
          <li key={order.id} className="grid gap-2 py-4 first:pt-0 last:pb-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold">{order.serviceName}</h3>
              <StatusBadge
                kind="progress"
                status={orderStep({ ...order, isPaid: isMine || isPaid(visit, order) })}
              />
            </div>
            {order.orderNote && <p className="text-sm text-muted-foreground">{order.orderNote}</p>}
            {order.progress === 'NOT_DONE' && (
              <p className="text-sm text-muted-foreground">{notDone(order)}</p>
            )}
            {procedure && (
              <p className="text-sm">
                {[
                  procedure.note,
                  format.time(procedure.doneAt),
                  ...procedure.medicines.map(({ name, dose, lot }) =>
                    [name, dose, lot].filter(Boolean).join(', '),
                  ),
                ]
                  .filter(Boolean)
                  .join('. ')}
              </p>
            )}
            {procedure?.reaction && (
              <p className="text-sm font-medium text-destructive">
                {tRoom('reaction')}: {procedure.reaction}
              </p>
            )}
            {canEdit && (order.progress === 'ORDERED' || (isWatched && isMine)) && (
              <div className="flex flex-wrap gap-2">
                {isMine && order.progress === 'ORDERED' && (
                  <Button type="button" size="sm" onClick={() => onAction('do', order)}>
                    {t('do')}
                  </Button>
                )}
                {isMine && isWatched && (
                  <Button type="button" size="sm" onClick={() => onAction('end', order)}>
                    {t('end')}
                  </Button>
                )}
                {order.progress === 'ORDERED' && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => onAction('withdraw', order)}
                  >
                    {tOrders('withdraw')}
                  </Button>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
