'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Notice } from '@/components/core/Notice';
import { Panel } from '@/components/core/Panel';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { EmptyState } from '@/components/core/EmptyState';
import { numberOf } from '@/features/catalogue/utils';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import { routing } from '@/i18n/routing';
import { oversightApi, type Limit, type Limits } from '../api/oversight';

type Typed = Record<string, { low: string; high: string }>;

function useLimitText() {
  const t = useTranslations('review.limits');
  const locale = useLocale();
  const format = useFormat();
  return {
    name: ({ name, nameEn }: Limit) => (locale === routing.defaultLocale ? name : nameEn || name),
    range: ({ low, high, unit }: Limit) => {
      if (low === null && high === null) return t('notSet');
      const text =
        low === null
          ? t('upTo', { high: format.number(high!) })
          : high === null
            ? t('from', { low: format.number(low) })
            : t('range', { low: format.number(low), high: format.number(high) });
      return `${text} ${unit}`;
    },
  };
}

function SignLimitsDialog({
  limits,
  onClose,
  onDone,
}: {
  limits: Limit[];
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations('review.limits');
  const text = useLimitText();
  const { run, isBusy } = useAction();
  const [form, set] = useForm<Typed>(() =>
    Object.fromEntries(
      limits.map(({ id, criticalLow, criticalHigh }) => [
        id,
        { low: criticalLow?.toString() ?? '', high: criticalHigh?.toString() ?? '' },
      ]),
    ),
  );
  const isWrong = (value: string) => Number.isNaN(numberOf(value));
  const wrong = limits.find(({ id }) => isWrong(form[id].low) || isWrong(form[id].high));

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      description={t('text')}
      submitLabel={t('sign')}
      isBusy={isBusy}
      blocked={wrong && t('number', { name: text.name(wrong) })}
      onSubmit={() =>
        run(
          () =>
            oversightApi.signLimits(
              limits.map(({ id }) => ({
                id,
                low: numberOf(form[id].low),
                high: numberOf(form[id].high),
              })),
            ),
          { done: t('done'), then: onDone },
        )
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {limits.map((limit) => (
          <fieldset key={limit.id} className="rounded-2xl bg-muted p-4 [--field:var(--card)]">
            <legend className="sr-only">{`${text.name(limit)}, ${limit.unit}`}</legend>
            <p aria-hidden className="font-semibold">
              {text.name(limit)}
            </p>
            <p className="mb-3 text-sm text-muted-foreground">{`${t('columns.normal')}: ${text.range(limit)}`}</p>
            <div className="grid grid-cols-2 gap-3">
              {(['low', 'high'] as const).map((side) => (
                <TextField
                  key={side}
                  label={t(side === 'low' ? 'below' : 'above')}
                  inputMode="decimal"
                  maxLength={12}
                  value={form[limit.id][side]}
                  onValueChange={(value) =>
                    set({ [limit.id]: { ...form[limit.id], [side]: value } })
                  }
                />
              ))}
            </div>
          </fieldset>
        ))}
      </div>
    </FormDialog>
  );
}

/** Beyond which number somebody has to be called. Nothing raises an alarm before it is signed. */
export function AlarmLimits({ data, onDone }: { data: Limits; onDone: () => void }) {
  const t = useTranslations('review.limits');
  const format = useFormat();
  const text = useLimitText();
  const [isEditing, setIsEditing] = useState(false);
  const { limits, waiting, signedAt, signedBy } = data;

  if (!limits.length) return <EmptyState title={t('none')} />;

  const side = (value: number | null, unit: string) =>
    value === null ? (
      <span className="text-muted-foreground">{t('notSet')}</span>
    ) : (
      `${format.number(value)} ${unit}`
    );
  const columns: Column<Limit>[] = [
    {
      key: 'name',
      header: t('columns.name'),
      className: '@max-2xl:basis-full',
      cell: (limit) => (
        <>
          <p className="font-semibold">{text.name(limit)}</p>
          <p className="text-sm text-muted-foreground">{limit.service.name}</p>
        </>
      ),
    },
    { key: 'normal', header: t('columns.normal'), cell: text.range },
    {
      key: 'low',
      header: t('columns.low'),
      align: 'right',
      cell: ({ criticalLow, unit }) => side(criticalLow, unit),
    },
    {
      key: 'high',
      header: t('columns.high'),
      align: 'right',
      cell: ({ criticalHigh, unit }) => side(criticalHigh, unit),
    },
    {
      key: 'state',
      header: t('columns.state'),
      cell: ({ isSigned }) => (
        <Badge variant={isSigned ? 'done' : 'warn'}>{t(isSigned ? 'isSigned' : 'notSigned')}</Badge>
      ),
    },
  ];
  const edit = (
    <Button variant={waiting ? 'default' : 'on-tint'} onClick={() => setIsEditing(true)}>
      {t('edit')}
    </Button>
  );

  return (
    <>
      {waiting > 0 ? (
        <Notice tone="warn" title={t('waiting', { count: waiting })} action={edit}>
          {t('waitingText')}
        </Notice>
      ) : (
        <Notice
          tone="info"
          title={
            signedAt
              ? t('signed', { name: signedBy ?? '', time: format.dateTime(signedAt) })
              : t('isSigned')
          }
          action={edit}
        />
      )}
      <Panel isFlush>
        <ListTable label={t('title')} columns={columns} rows={limits} />
      </Panel>
      {isEditing && (
        <SignLimitsDialog
          limits={limits}
          onClose={() => setIsEditing(false)}
          onDone={() => {
            setIsEditing(false);
            onDone();
          }}
        />
      )}
    </>
  );
}
