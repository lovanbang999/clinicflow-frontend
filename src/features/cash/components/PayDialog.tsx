'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { QrCodeIcon } from '@phosphor-icons/react';
import { CheckField, ChoiceField, MoneyField, SelectField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { MoneyRow } from '@/components/clinic/MoneyRow';
import { Notice } from '@/components/core/Notice';
import { Button } from '@/components/core/Button';
import { Icon } from '@/components/core/Icon';
import { visitsApi } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import { useToggleSet } from '@/hooks/useToggleSet';
import { printHtml } from '@/lib/utils/print-html';
import type { Charge, FlowConfig, PayMethod, VisitDetail } from '@/types';
import { cashApi, type QrPayment } from '../api/cash';
import { DiscountDialog } from './DiscountDialog';
import { QrDialog } from './QrDialog';

export const METHODS: PayMethod[] = ['CASH', 'BANK_TRANSFER', 'CARD'];
const REFUSALS = ['notAgree', 'later', 'done'] as const;

export const isDue = ({ status }: Charge) => status === 'UNPAID' || status === 'OWED';
export const sumOf = (charges: readonly Charge[]) =>
  charges.reduce((sum, { amount }) => sum + Number(amount), 0);
export const printReceipt = async (receiptId: string) =>
  printHtml(await visitsApi.receiptHtml(receiptId));

interface PayDialogProps {
  visit: VisitDetail;
  config: FlowConfig;
  /** Cash needs an open shift. */
  hasShift: boolean;
  /** A payment provider is connected. */
  hasQr: boolean;
  onChange: (visit: VisitDetail) => void;
  onClose: () => void;
  onPaid: (receiptId: string | null, wantsInvoice: boolean) => void;
}

export function PayDialog({
  visit,
  config,
  hasShift,
  hasQr,
  onChange,
  onClose,
  onPaid,
}: PayDialogProps) {
  const t = useTranslations('cashier.dialog');
  const tDiscount = useTranslations('cashier.discount');
  const tReason = useTranslations('care.discountReasons');
  const tMethod = useTranslations('domain.payment');
  const format = useFormat();
  const { run, isBusy } = useAction();
  // The same key for every try of this one payment: sent twice, it is taken once
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [isDiscounting, setIsDiscounting] = useState(false);
  const [qr, setQr] = useState<QrPayment | null>(null);
  const refused = useToggleSet<string>();
  const [form, set] = useForm({
    method: 'CASH' as PayMethod,
    given: null as number | null,
    refusal: '' as (typeof REFUSALS)[number] | '',
    invoice: false,
  });

  const due = visit.charges.filter(isDue);
  const orderOf = ({ refId }: Charge) =>
    visit.orders.find(({ id, progress }) => id === refId && progress === 'ORDERED');
  const kept = due.filter(({ id }) => !refused.values.has(id));
  const total = sumOf(kept);
  const isRefusing = kept.length < due.length;
  const change = form.given === null ? null : form.given - total;
  const pending = visit.discountRequests.find(({ status }) => status === 'PENDING');
  const discounted = due.filter(({ discount }) => Number(discount) > 0);
  const mayDiscount = visit.charges.some((charge) => isDue(charge) && charge.kind !== 'MEDICINE');

  const blocked = () => {
    if (pending) return t('pending', { percent: pending.percent });
    if (isRefusing && !form.refusal) return t('chooseReason');
    if (total > 0 && form.method === 'CASH' && !hasShift) return t('openShift');
    return (
      total > 0 &&
      form.method === 'CASH' &&
      change !== null &&
      change < 0 &&
      t('short', { amount: format.money(-change) })
    );
  };

  const refuse = async () => {
    let latest = visit;
    for (const charge of due.filter(({ id }) => refused.values.has(id))) {
      const order = orderOf(charge);
      if (order && form.refusal)
        latest = await visitsApi.declineOrder(order.id, t(`reasons.${form.refusal}`));
    }
    onChange(latest);
  };

  const submit = async () => {
    await refuse();
    if (!kept.length) return null;
    const { receiptId } = await visitsApi.pay(visit.id, {
      chargeIds: kept.map(({ id }) => id),
      amount: total,
      method: form.method,
      cashGiven: form.method === 'CASH' && form.given !== null ? form.given : undefined,
      idempotencyKey,
    });
    return receiptId;
  };

  const askWithQr = () =>
    run(
      async () => {
        await refuse();
        return cashApi.newQr(visit.id, { chargeIds: kept.map(({ id }) => id), amount: total });
      },
      { then: setQr },
    );

  if (qr) {
    return (
      <QrDialog
        first={qr}
        patientName={visit.patientProfile.fullName}
        onPaid={(receiptId) => onPaid(receiptId, form.invoice)}
        onBack={() => setQr(null)}
        onClose={onClose}
      />
    );
  }

  if (isDiscounting) {
    return (
      <DiscountDialog
        visit={visit}
        limit={config.cashierMaxDiscount}
        onClose={() => setIsDiscounting(false)}
        onDone={(next) => {
          onChange(next);
          setIsDiscounting(false);
        }}
      />
    );
  }

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title', { name: visit.patientProfile.fullName })}
      description={visit.code}
      submitLabel={kept.length ? t('received', { amount: format.money(total) }) : t('onlyRefuse')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={() =>
        run(submit, {
          done: kept.length ? t('done', { amount: format.money(total) }) : t('refused'),
          then: (receiptId) => onPaid(receiptId, form.invoice),
        })
      }
    >
      {pending && (
        <Notice
          tone="warn"
          title={t('pending', { percent: pending.percent })}
          action={
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                run(() => visitsApi.dropDiscount(pending.id), {
                  done: t('dropped'),
                  then: (next) => onChange(next),
                })
              }
            >
              {t('dropRequest')}
            </Button>
          }
        />
      )}
      <ul className="grid gap-3">
        {due.map((charge) => {
          const isRefusable = !!orderOf(charge);
          const note =
            Number(charge.discount) > 0 &&
            t('discounted', {
              amount: format.money(charge.discount),
              reason: charge.discountReason ? tReason(charge.discountReason).toLowerCase() : '',
            });
          return (
            <li key={charge.id} className="flex items-start justify-between gap-3">
              {isRefusable ? (
                <CheckField
                  label={charge.name}
                  hint={note}
                  checked={!refused.values.has(charge.id)}
                  onCheckedChange={() => refused.toggle(charge.id)}
                />
              ) : (
                <span>
                  {charge.name}
                  {charge.quantity > 1 && ` x ${charge.quantity}`}
                  {note && <span className="block text-sm text-muted-foreground">{note}</span>}
                </span>
              )}
              <b className="whitespace-nowrap">{format.money(charge.amount)}</b>
            </li>
          );
        })}
      </ul>
      {due.some(orderOf) && <p className="text-sm text-muted-foreground">{t('untick')}</p>}
      {isRefusing && (
        <SelectField
          label={t('whyNot')}
          value={form.refusal}
          onValueChange={(refusal) => set({ refusal })}
          options={REFUSALS.map((value) => ({ value, label: t(`reasons.${value}`) }))}
        />
      )}
      <MoneyRow label={t('total')} amount={total} isTotal />
      {mayDiscount && !pending && (
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => setIsDiscounting(true)}
          >
            {tDiscount(discounted.length ? 'change' : 'title')}
          </Button>
          {discounted.length > 0 && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                run(() => visitsApi.discount(visit.id, { percent: 0, reason: 'OTHER' }), {
                  done: tDiscount('removed'),
                  then: (next) => onChange(next),
                })
              }
            >
              {tDiscount('remove')}
            </Button>
          )}
        </div>
      )}
      {kept.length > 0 && (
        <>
          <ChoiceField
            label={t('method')}
            value={form.method}
            onValueChange={(method) => set({ method })}
            options={METHODS.map((value) => ({ value, label: tMethod(value) }))}
          />
          {form.method === 'CASH' && (
            <MoneyField
              label={t('given')}
              value={form.given}
              onValueChange={(given) => set({ given })}
              hint={
                change === null
                  ? t('givenHint')
                  : change >= 0 && (
                      <b className="text-foreground">
                        {t('change', { amount: format.money(change) })}
                      </b>
                    )
              }
            />
          )}
          {form.method === 'BANK_TRANSFER' && hasQr && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-3">
              <p className="flex-1 basis-48 text-sm text-muted-foreground">{t('qrText')}</p>
              <Button
                type="button"
                variant="secondary"
                disabled={isBusy || !!blocked()}
                onClick={askWithQr}
              >
                <Icon icon={QrCodeIcon} size={18} />
                {t('qr')}
              </Button>
            </div>
          )}
          <CheckField
            label={t('invoice')}
            checked={form.invoice}
            onCheckedChange={(invoice) => set({ invoice })}
          />
        </>
      )}
    </FormDialog>
  );
}
