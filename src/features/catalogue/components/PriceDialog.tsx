'use client';

import { useTranslations } from 'next-intl';
import { DateField, MoneyField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { priceListApi, type PricedKind, type PriceHistory } from '../api/price-list';

export interface Priced {
  kind: PricedKind;
  id: string;
  name: string;
}

/** A price is never overwritten: every change has its day and the name of who made it. */
export function PriceDialog({
  item,
  onClose,
  onDone,
}: {
  item: Priced;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations('catalog.price');
  const tCare = useTranslations('care');
  const format = useFormat();
  const today = getClinicDateString();
  const { run, isBusy } = useAction();
  const history = useApiData<PriceHistory | null>(
    () => priceListApi.history(item.kind, item.id),
    null,
    [item.id],
  );
  const [form, set] = useForm({ price: null as number | null, from: today });
  const isLater = form.from > today;

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title', { name: item.name })}
      submitLabel={t('save')}
      isBusy={isBusy}
      blocked={(!form.price && t('enter')) || (!form.from && `${t('from')}: ${tCare('required')}`)}
      onSubmit={() =>
        run(
          () =>
            priceListApi.setPrice({
              kind: item.kind,
              refId: item.id,
              price: form.price ?? 0,
              effectiveFrom: isLater ? form.from : undefined,
            }),
          { done: t(isLater ? 'planned' : 'saved'), then: onDone },
        )
      }
    >
      <DataState
        data={history.data}
        isLoading={history.isLoading}
        error={history.error}
        onRetry={history.refetch}
      >
        {({ price, changes }) => (
          <>
            {price !== null && (
              <p>
                {t('now')} <b>{format.money(price)}</b>
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <MoneyField
                label={t('next')}
                value={form.price}
                onValueChange={(next) => set({ price: next })}
              />
              <DateField
                label={t('from')}
                min={today}
                value={form.from}
                onValueChange={(from) => set({ from })}
              />
            </div>
            <p className="text-sm text-muted-foreground">{t('text')}</p>
            <section className="rounded-2xl bg-muted px-4 py-3.5">
              <h3 className="mb-2 font-semibold">{t('history')}</h3>
              {changes.length ? (
                <ul className="grid max-h-44 gap-2.5 overflow-y-auto">
                  {changes.map((change) => (
                    <li key={change.id} className="flex items-center justify-between gap-3">
                      <div>
                        <p>
                          <b className="font-semibold">{format.money(change.price)}</b>{' '}
                          {t('since', { date: format.date(change.effectiveFrom) })}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {[
                            !change.appliedAt && t('upcoming'),
                            change.createdBy && t('by', { name: change.createdBy }),
                          ]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      </div>
                      {!change.appliedAt && (
                        <Button
                          type="button"
                          size="sm"
                          variant="on-tint"
                          disabled={isBusy}
                          onClick={() =>
                            run(() => priceListApi.cancelPrice(change.id), {
                              done: t('dropped'),
                              then: () => void history.refetch(),
                            })
                          }
                        >
                          {t('drop')}
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">{t('none')}</p>
              )}
            </section>
          </>
        )}
      </DataState>
    </FormDialog>
  );
}
