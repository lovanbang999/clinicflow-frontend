'use client';

import { useTranslations } from 'next-intl';
import { FileTextIcon, ReceiptIcon } from '@phosphor-icons/react';
import { Surface } from '@/components/core/Surface';
import { MoneyRow } from '@/components/clinic/MoneyRow';
import { Panel } from '@/components/core/Panel';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { Icon } from '@/components/core/Icon';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useFormat } from '@/hooks/useFormat';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { printHtml } from '@/lib/utils/print-html';
import { meApi } from '../api/me';
import type { FamilyMember, VisitBill } from '../api/types';
import { ClosedNote, WhoFilter } from '../components/Family';
import { PatientPage } from '../components/PatientPage';
import { useWho } from '../hooks/useWho';

const sumOf = (bills: readonly VisitBill[], part: 'paid' | 'due' | 'refunded') =>
  bills.reduce((sum, bill) => sum + bill[part], 0);

/** What each visit cost, what was paid, and the papers for it. */
export default function InvoicesPage() {
  const t = useTranslations('portal.invoices');
  const found = useApiData<{ people: FamilyMember[]; bills: VisitBill[] } | null>(async () => {
    const [people, bills] = await Promise.all([meApi.people(), meApi.invoices()]);
    return { people, bills };
  }, null);
  return (
    <PatientPage title={t('title')} back={{ href: '/patient/account', label: t('back') }}>
      <DataState {...found} onRetry={found.refetch}>
        {(data) => <Bills {...data} />}
      </DataState>
    </PatientPage>
  );
}

function Bills({ people, bills: all }: { people: FamilyMember[]; bills: VisitBill[] }) {
  const t = useTranslations('portal.invoices');
  const format = useFormat();
  const { ofWho } = useWho(people);
  const bills = ofWho(all);
  const year = getClinicDateString().slice(0, 4);
  const thisYear = bills.filter(({ visitDate }) => visitDate.startsWith(year));
  const due = sumOf(bills, 'due');
  return (
    <>
      <WhoFilter people={people} />
      <ClosedNote people={people} />
      {bills.length > 0 && (
        <Surface as="dl" className="flex flex-wrap gap-x-12 gap-y-4">
          <div>
            <dt className="text-sm text-muted-foreground">{t('paidThisYear', { year })}</dt>
            <dd className="text-[26px] font-bold tracking-[-0.03em]">
              {format.money(sumOf(thisYear, 'paid') - sumOf(thisYear, 'refunded'))}
            </dd>
          </div>
          {due > 0 && (
            <div>
              <dt className="text-sm text-muted-foreground">{t('due')}</dt>
              <dd className="text-[26px] font-bold tracking-[-0.03em] text-warn">
                {format.money(due)}
              </dd>
            </div>
          )}
        </Surface>
      )}
      {bills.length ? (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-2">
          {bills.map((bill) => (
            <Bill key={bill.id} bill={bill} />
          ))}
        </div>
      ) : (
        <EmptyState icon={ReceiptIcon} title={t('none')} hint={t('noneHint')} isCard />
      )}
      <p className="text-sm text-muted-foreground">{t('payThere')}</p>
    </>
  );
}

function Bill({ bill }: { bill: VisitBill }) {
  const t = useTranslations('portal.invoices');
  const tMethod = useTranslations('domain.payment');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const { code, visitDate, patientName, charges, receipts, taxInvoices, paid, due, refunded } =
    bill;
  return (
    <Panel
      title={format.date(visitDate)}
      actions={<Badge variant={due > 0 ? 'warn' : 'done'}>{t(due > 0 ? 'owed' : 'settled')}</Badge>}
    >
      <p className="-mt-2 mb-2 text-sm text-muted-foreground">
        {patientName}, {code}
      </p>
      {charges.map(({ id, serviceName, quantity, listPrice, discount, amount, status }) => (
        <MoneyRow
          key={id}
          label={quantity > 1 ? `${serviceName} x ${format.number(quantity)}` : serviceName}
          detail={
            [
              discount > 0 &&
                t('discount', { price: format.money(listPrice), amount: format.money(discount) }),
              status === 'REFUNDED' && t('refundedOne'),
            ]
              .filter(Boolean)
              .join('. ') || undefined
          }
          amount={amount}
        />
      ))}
      <MoneyRow isTotal label={t('paid')} amount={paid} />
      {refunded > 0 && <MoneyRow label={t('refunded')} amount={refunded} />}
      {due > 0 && <MoneyRow label={t('due')} amount={due} className="font-semibold text-warn" />}

      {(receipts.length > 0 || taxInvoices.length > 0) && (
        <ul className="mt-3 grid gap-2 border-t border-border pt-4">
          {receipts.map(({ id, number, kind, method, amount, createdAt }) => (
            <li key={id} className="flex flex-wrap items-center justify-between gap-2">
              <span>
                <span className="block font-medium">
                  {t(kind === 'REFUND' ? 'refundPaper' : 'receipt', { number })}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {format.date(createdAt)}, {tMethod(method)}, {format.money(amount)}
                </span>
              </span>
              <Button
                size="sm"
                variant="secondary"
                disabled={isBusy}
                aria-label={t('openNumber', { number })}
                onClick={() => void run(() => meApi.receipt(id), { then: printHtml })}
              >
                <Icon icon={ReceiptIcon} size={17} />
                {t('open')}
              </Button>
            </li>
          ))}
          {taxInvoices.map(({ id, number, day, amount }) => (
            <li key={id} className="flex flex-wrap items-center justify-between gap-2">
              <span>
                <span className="block font-medium">{t('taxInvoice', { number })}</span>
                <span className="block text-sm text-muted-foreground">
                  {format.date(day)}, {format.money(amount)}
                </span>
              </span>
              <Button
                size="sm"
                variant="secondary"
                disabled={isBusy}
                aria-label={t('openNumber', { number })}
                onClick={() => void run(() => meApi.taxInvoice(id), { then: printHtml })}
              >
                <Icon icon={FileTextIcon} size={17} />
                {t('open')}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
