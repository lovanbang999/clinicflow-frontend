'use client';

import { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { PaperclipIcon, XIcon } from '@phosphor-icons/react';
import { CheckField, TextField } from '@/components/clinic/fields';
import { FormDialog } from '@/components/clinic/FormDialog';
import { Notice } from '@/components/clinic/Notice';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { labOrdersApi } from '@/features/lab/api/lab-orders';
import { resultSummary } from '@/features/lab/utils/result-summary';
import { orderWorkApi } from '@/features/visits/api/order-work';
import { ResultFiles } from '@/features/visits/components/ResultFiles';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import { useParameterName } from '@/hooks/useParameterName';
import type { ServiceParameter, WorkOrder } from '@/types';
import type { OrderDialogProps } from './StartDialog';

const MAX_FILES = 10;
/** People type the comma of their own language. */
const toNumber = (text: string) => (text.trim() ? Number(text.trim().replace(',', '.')) : NaN);

const isDangerous = ({ criticalLow, criticalHigh }: ServiceParameter, value: number) =>
  (criticalLow !== null && value <= Number(criticalLow)) || (criticalHigh !== null && value >= Number(criticalHigh));

const measuredIn = (order: WorkOrder) =>
  Object.fromEntries((order.values ?? []).map(({ code, value }) => [code, String(Number(value))]));

/** Numbers where the service has them, words where it does not. The backend judges them. */
export function ResultDialog({
  order,
  onClose,
  onDone,
}: Omit<OrderDialogProps, 'onDone'> & { onDone: (order: WorkOrder) => void }) {
  const t = useTranslations('labDesk.result');
  const parameterName = useParameterName();
  const format = useFormat();
  const { run, isBusy } = useAction();
  const upload = useAction();
  const picker = useRef<HTMLInputElement>(null);
  const parameters = order.service?.parameters ?? [];
  const isCorrection = order.progress === 'APPROVED' || order.progress === 'SEEN';
  const [form, set] = useForm(() => ({
    values: measuredIn(order) as Record<string, string>,
    // With numbers the backend writes them into the text itself
    text: parameters.length ? '' : (resultSummary(order.resultText) ?? ''),
    isAbnormal: !!order.isAbnormal && !parameters.length,
    isCritical: false,
    critical: '',
    files: order.files ?? [],
  }));

  const typed = parameters.map((parameter) => ({ parameter, value: toNumber(form.values[parameter.code] ?? '') }));
  const dangerous = typed.filter(({ parameter, value }) => isDangerous(parameter, value));

  const blocked = () => {
    if (upload.isBusy) return t('uploading');
    if (typed.some(({ value }) => !(value >= 0))) return t('fillAll');
    if (!parameters.length && !form.text.trim()) return t('fillText');
    return form.isCritical && form.critical.trim().length < 3 && t('fillCritical');
  };

  const addFiles = (files: FileList | null) => {
    const picked = [...(files ?? [])].slice(0, MAX_FILES - form.files.length);
    if (!picked.length) return;
    void upload.run(() => Promise.all(picked.map((file) => labOrdersApi.uploadResultFile(file))), {
      then: (urls) => set({ files: [...form.files, ...urls] }),
    });
  };

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={order.serviceName}
      description={
        order.sampleCode
          ? [
              t('read', { code: order.sampleCode, name: order.visit.patientProfile.fullName }),
              order.sentOutTo && t('outside', { place: order.sentOutTo }),
            ]
              .filter(Boolean)
              .join(' ')
          : order.visit.patientProfile.fullName
      }
      submitLabel={t('send')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={() =>
        run(
          () =>
            orderWorkApi.saveResult(order.id, {
              values: parameters.length
                ? typed.map(({ parameter, value }) => ({ code: parameter.code, value }))
                : undefined,
              resultText: form.text.trim() || undefined,
              isAbnormal: form.isAbnormal || undefined,
              files: form.files,
              critical: form.isCritical ? form.critical.trim() : undefined,
            }),
          { done: t(isCorrection ? 'corrected' : 'sent'), then: () => onDone(order) },
        )
      }
    >
      {parameters.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {parameters.map((parameter) => (
            <TextField
              key={parameter.code}
              label={parameterName(parameter)}
              unit={parameter.unit ?? undefined}
              inputMode="decimal"
              value={form.values[parameter.code] ?? ''}
              onValueChange={(value) => set({ values: { ...form.values, [parameter.code]: value } })}
              hint={
                parameter.low !== null && parameter.high !== null
                  ? `${format.number(Number(parameter.low))} - ${format.number(Number(parameter.high))}`
                  : undefined
              }
            />
          ))}
        </div>
      )}
      {dangerous.length > 0 && (
        <Notice
          tone="danger"
          isAlert
          title={t('criticalValue', {
            list: dangerous
              .map(({ parameter, value }) => `${parameterName(parameter)} ${format.number(value)}`)
              .join(', '),
          })}
        />
      )}
      <TextField
        label={t(parameters.length ? 'remark' : 'text')}
        rows={parameters.length ? 2 : 5}
        value={form.text}
        onValueChange={(text) => set({ text })}
        maxLength={4000}
      />
      <div className="grid gap-2">
        <p className="text-sm font-medium">{t('files')}</p>
        <ResultFiles urls={form.files} />
        <div className="flex flex-wrap gap-2">
          <input
            ref={picker}
            type="file"
            multiple
            hidden
            accept="image/*,.pdf"
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = '';
            }}
          />
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={upload.isBusy || form.files.length >= MAX_FILES}
            onClick={() => picker.current?.click()}
          >
            <Icon icon={PaperclipIcon} size={16} />
            {t(upload.isBusy ? 'uploading' : 'addFile')}
          </Button>
          {form.files.map((url, index) => (
            <Button
              key={url}
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => set({ files: form.files.filter((other) => other !== url) })}
            >
              <Icon icon={XIcon} size={15} />
              {t('removeFile', { number: index + 1 })}
            </Button>
          ))}
        </div>
      </div>
      {!parameters.length && (
        <CheckField
          label={t('abnormal')}
          checked={form.isAbnormal}
          onCheckedChange={(isAbnormal) => set({ isAbnormal })}
        />
      )}
      <CheckField
        label={t('critical')}
        checked={form.isCritical}
        onCheckedChange={(isCritical) => set({ isCritical })}
      />
      {form.isCritical && (
        <TextField
          label={t('criticalWhat')}
          value={form.critical}
          onValueChange={(critical) => set({ critical })}
          maxLength={500}
          autoFocus
        />
      )}
    </FormDialog>
  );
}
