'use client';

import { Fragment, useId } from 'react';
import { useTranslations } from 'next-intl';
import { CaretRightIcon } from '@phosphor-icons/react';
import { SelectField } from '@/components/core/fields';
import { Panel } from '@/components/core/Panel';
import { Icon } from '@/components/core/Icon';
import { Switch } from '@/components/core/Switch';
import { cn } from '@/lib/utils';
import type { FlowConfig } from '@/types';

const SWITCHES = [
  'payBefore',
  'vitals',
  'approveResults',
  'pharmacy',
  'procedures',
  'outsideLab',
  'assistant',
] as const;
const FEES = [100, 50, 0];
const GRACE_DAYS = [0, 3, 7];
const DISCOUNTS = [0, 10, 20, 50];

function Route({ steps, isLoop }: { steps: string[]; isLoop?: boolean }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-2.5">
      {steps.map((step, index) => (
        <Fragment key={step}>
          <li
            className={cn(
              'rounded-lg px-3.5 py-2 text-sm font-semibold',
              isLoop ? 'bg-muted' : 'bg-accent text-accent-foreground',
            )}
          >
            {step}
          </li>
          {index < steps.length - 1 && (
            <li aria-hidden className="text-muted-foreground">
              <Icon icon={CaretRightIcon} size={16} />
            </li>
          )}
        </Fragment>
      ))}
    </ol>
  );
}

function SwitchRow({
  label,
  hint,
  checked,
  disabled,
  onCheckedChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  disabled: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-3.5 first:pt-0 last:border-0 last:pb-0">
      <div>
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      </div>
      <Switch
        id={id}
        aria-describedby={`${id}-hint`}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
      />
    </div>
  );
}

interface FlowSettingsProps {
  flow: FlowConfig;
  isBusy: boolean;
  onChange: (change: Partial<FlowConfig>) => void;
}

/** Which stations a patient passes and what the rules cost. Each change counts at once. */
export function FlowSettings({ flow, isBusy, onChange }: FlowSettingsProps) {
  const t = useTranslations('clinic');
  const present = (steps: (string | false)[]) => steps.filter((step): step is string => !!step);
  // A value set elsewhere still has to be in the list
  const numbers = (known: number[], now: number, label: (value: number) => string) =>
    [...new Set([...known, now])].map((value) => ({ value: String(value), label: label(value) }));
  const fee = (percent: number) =>
    percent === 100 || percent === 50 || percent === 0
      ? t(`fees.percent.${percent}`)
      : t('fees.other', { percent });

  return (
    <div className="grid max-w-[920px] gap-4">
      <Panel title={t('route.title')}>
        <Route
          steps={present([
            t('route.checkIn'),
            flow.payBefore && t('route.payBefore'),
            flow.vitals && t('route.vitals'),
            t('route.doctor'),
            (!flow.payBefore || flow.pharmacy) && t('route.payRest'),
            flow.pharmacy && t('route.pharmacy'),
            t('route.leave'),
          ])}
        />
        <p className="mt-4 mb-2.5 text-sm text-muted-foreground">{t('route.loop')}</p>
        <Route
          isLoop
          steps={present([
            t('route.pay'),
            t('route.tests'),
            flow.approveResults && t('route.approve'),
            t('route.back'),
          ])}
        />
      </Panel>
      <Panel>
        {SWITCHES.map((name) => (
          <SwitchRow
            key={name}
            label={t(`flow.${name}.label`)}
            hint={t(`flow.${name}.hint`)}
            checked={flow[name]}
            disabled={isBusy}
            onCheckedChange={(isOn) => onChange({ [name]: isOn })}
          />
        ))}
      </Panel>
      <Panel title={t('fees.title')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label={t('fees.second')}
            value={String(flow.secondDoctorFeePercent)}
            disabled={isBusy}
            options={numbers(FEES, flow.secondDoctorFeePercent, fee)}
            onValueChange={(value) => onChange({ secondDoctorFeePercent: Number(value) })}
          />
          <SelectField
            label={t('fees.followUp')}
            value={String(flow.followUpFeePercent)}
            disabled={isBusy}
            options={numbers(FEES, flow.followUpFeePercent, fee)}
            onValueChange={(value) => onChange({ followUpFeePercent: Number(value) })}
          />
          <SelectField
            label={t('fees.grace')}
            value={String(flow.followUpGraceDays)}
            disabled={isBusy}
            options={numbers(GRACE_DAYS, flow.followUpGraceDays, (count) =>
              count ? t('fees.days', { count }) : t('fees.noGrace'),
            )}
            onValueChange={(value) => onChange({ followUpGraceDays: Number(value) })}
          />
          <SelectField
            label={t('fees.discount')}
            value={String(flow.cashierMaxDiscount)}
            disabled={isBusy}
            options={numbers(DISCOUNTS, flow.cashierMaxDiscount, (percent) =>
              percent ? t('fees.upTo', { percent }) : t('fees.noDiscount'),
            )}
            onValueChange={(value) => onChange({ cashierMaxDiscount: Number(value) })}
          />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{t('fees.note')}</p>
      </Panel>
    </div>
  );
}
