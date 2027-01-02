'use client';

import { useTranslations } from 'next-intl';
import { MoneyRow } from '@/components/clinic/MoneyRow';
import { Panel } from '@/components/core/Panel';
import { Button } from '@/components/core/Button';
import { useFormat } from '@/hooks/useFormat';
import type { BoardVisit, PayMethod } from '@/types';
import type { CurrentShift, DayReceipt } from '../api/cash';

const METHODS: PayMethod[] = ['CASH', 'BANK_TRANSFER', 'CARD'];

export const signedReceiptAmount = ({ kind, amount }: DayReceipt) =>
  kind === 'REFUND' ? -Number(amount) : Number(amount);

const totalAmount = (receipts: readonly DayReceipt[]) =>
  receipts.reduce((sum, receipt) => sum + signedReceiptAmount(receipt), 0);

interface CashierSummaryPanelProps {
  receipts: DayReceipt[];
  due: BoardVisit[];
  current: CurrentShift | undefined;
  onOpenShift: () => void;
  onCloseShift: () => void;
}

export function CashierSummaryPanel({
  receipts,
  due,
  current,
  onOpenShift,
  onCloseShift,
}: CashierSummaryPanelProps) {
  const t = useTranslations('cashier');
  const tMethod = useTranslations('domain.payment');
  const format = useFormat();

  return (
    <Panel className="max-xl:row-start-1">
      <p className="text-sm text-muted-foreground">{t('side.today')}</p>
      <p className="text-[28px] font-bold tracking-[-0.03em]">
        {format.money(totalAmount(receipts))}
      </p>
      <div className="mt-3">
        {METHODS.map((method) => (
          <MoneyRow
            key={method}
            label={tMethod(method)}
            amount={totalAmount(receipts.filter((receipt) => receipt.method === method))}
          />
        ))}
        <MoneyRow
          label={t('side.left')}
          amount={due.reduce((sum, { dueAmount = 0 }) => sum + dueAmount, 0)}
          isTotal
        />
      </div>
      <div className="mt-4 grid gap-3 border-t border-border pt-4">
        {current?.shift ? (
          <>
            <div>
              <p className="font-semibold">{t('side.shift')}</p>
              <p className="text-sm text-muted-foreground">
                {t('side.opened', {
                  time: format.time(current.shift.openedAt),
                  amount: format.money(current.shift.openingCash),
                })}
              </p>
            </div>
            <MoneyRow label={t('side.inDrawer')} amount={current.expectedCash} className="py-0" />
            <Button variant="secondary" onClick={onCloseShift}>
              {t('shift.close')}
            </Button>
          </>
        ) : (
          <>
            <div>
              <p className="font-semibold">{t('side.noShift')}</p>
              <p className="text-sm text-muted-foreground">{t('side.noShiftText')}</p>
            </div>
            <Button disabled={!current} onClick={onOpenShift}>
              {t('shift.open')}
            </Button>
          </>
        )}
      </div>
    </Panel>
  );
}
