'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { PlusIcon, TrashIcon } from '@phosphor-icons/react';
import {
  CheckField,
  ChoiceField,
  MoneyField,
  SelectField,
  TextField,
} from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Button } from '@/components/core/Button';
import { Icon } from '@/components/core/Icon';
import { categoriesApi } from '@/features/services/api/categories';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useForm } from '@/hooks/useForm';
import { priceListApi, type PricedService, type ServiceInput } from '../api/price-list';
import { officialText } from '../api/translations';
import { useCatalogueTexts } from '../hooks/useCatalogueTexts';
import { numberOf } from '../utils';
import { TranslationFields } from './TranslationFields';

interface ServiceDialogProps {
  /** Nobody means a new one. */
  service: PricedService | null;
  isProcedure: boolean;
  onClose: () => void;
  /** Tells whether the clinical lead now has limits to set. */
  onDone: (hasNewParameters: boolean) => void;
}

const MAX_PARAMETERS = 20;
const NO_CATEGORY = 'NONE';
const EMPTY_PARAMETER = {
  code: undefined as string | undefined,
  name: '',
  nameEn: '',
  unit: '',
  low: '',
  high: '',
};

/** What a service or a procedure is, how its result is written and what has to happen before. The price has its own dialog. */
export function ServiceDialog({ service, isProcedure, onClose, onDone }: ServiceDialogProps) {
  const t = useTranslations('catalog.service');
  const { run, isBusy } = useAction();
  const texts = useCatalogueTexts('service');
  const { load } = texts;
  const { data: categories } = useApiData(
    async () => (await categoriesApi.getAll({ limit: 100 })).items,
    [],
    [],
  );
  const [form, set] = useForm(() => ({
    name: service ? officialText(service, 'name') : '',
    price: null as number | null,
    categoryId: service?.categoryId ?? NO_CATEGORY,
    performerType: service?.performerType ?? ('TECHNICIAN' as const),
    fasting: String(service?.fastingHours ?? 0),
    description: service ? officialText(service, 'description') : '',
    preparation: service ? officialText(service, 'preparationNotes') : '',
    resultAs: (service && !service.parameters.length ? 'text' : 'numbers') as 'numbers' | 'text',
    parameters: service?.parameters.length
      ? service.parameters.map(({ code, name, nameEn, unit, low, high }) => ({
          code,
          name,
          nameEn: nameEn ?? '',
          unit,
          low: low == null ? '' : String(Number(low)),
          high: high == null ? '' : String(Number(high)),
        }))
      : [EMPTY_PARAMETER],
    isOrdered: service ? !service.bookableOnline : isProcedure,
    radiation: service?.radiation ?? false,
    needsSample: service?.needsSample ?? false,
    invasive: service?.invasive ?? false,
    usesMedicine: service?.usesMedicine ?? false,
    observe: String(service?.observeMinutes ?? 0),
  }));

  useEffect(() => load(service), [load, service]);

  const hasNumbers = !isProcedure && form.resultAs === 'numbers';
  const written = form.parameters.filter(
    ({ name, unit, low, high }) => name || unit || low || high,
  );
  const setParameter = (index: number, change: Partial<typeof EMPTY_PARAMETER>) =>
    set({
      parameters: form.parameters.map((one, at) => (at === index ? { ...one, ...change } : one)),
    });

  const wrongParameter = () => {
    const at = form.parameters.findIndex((parameter) => {
      if (!written.includes(parameter)) return false;
      const [low, high] = [numberOf(parameter.low), numberOf(parameter.high)];
      return (
        !parameter.name.trim() ||
        !parameter.unit.trim() ||
        Number.isNaN(low) ||
        Number.isNaN(high) ||
        (low !== undefined && high !== undefined && low >= high)
      );
    });
    return at < 0 ? null : at + 1;
  };

  const within = (text: string, max: number) => {
    const value = numberOf(text);
    return value !== undefined && Number.isInteger(value) && value >= 0 && value <= max;
  };

  const problem = () => {
    if (form.name.trim().length < 2) return t('nameShort');
    if (!service && !form.price) return t('priceNeeded');
    if (!within(form.fasting, 24)) return t('fastingWrong');
    if (isProcedure && !within(form.observe, 240)) return t('observeWrong');
    if (form.description.trim().length < 5) return t('descriptionNeeded');
    if (!hasNumbers) return null;
    if (!written.length) return t('parameterNeeded');
    const number = wrongParameter();
    return number ? t('parameterWrong', { number }) : null;
  };

  const input = (): ServiceInput => ({
    name: form.name.trim(),
    ...(!service && { price: form.price ?? 0 }),
    categoryId: form.categoryId === NO_CATEGORY ? undefined : form.categoryId,
    performerType: form.performerType,
    fastingHours: Number(form.fasting),
    description: form.description.trim(),
    preparationNotes: form.preparation.trim() || undefined,
    bookableOnline: !form.isOrdered && !form.radiation,
    radiation: form.radiation,
    needsSample: form.needsSample,
    isProcedure,
    invasive: form.invasive,
    usesMedicine: form.usesMedicine,
    observeMinutes: Number(form.observe),
    parameters: hasNumbers
      ? written.map(({ code, name, nameEn, unit, low, high }) => ({
          code,
          name: name.trim(),
          nameEn: nameEn.trim() || undefined,
          unit: unit.trim(),
          low: numberOf(low),
          high: numberOf(high),
        }))
      : [],
  });

  const save = async () => {
    const saved = await (service
      ? priceListApi.changeService(service.id, input())
      : priceListApi.addService(input()));
    await texts.save(saved.id);
  };

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={service ? t('edit', { name: service.name }) : t(isProcedure ? 'addProcedure' : 'add')}
      submitLabel={service ? t('save') : t(isProcedure ? 'addProcedure' : 'add')}
      isBusy={isBusy}
      blocked={problem()}
      onSubmit={() =>
        run(save, {
          done: t(service ? 'saved' : 'added'),
          then: () => onDone(hasNumbers && written.some(({ code }) => !code)),
        })
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={t('name')}
          value={form.name}
          onValueChange={(name) => set({ name })}
          maxLength={200}
          autoFocus={!service}
          className={service ? 'sm:col-span-2' : undefined}
        />
        {!service && (
          <MoneyField
            label={t('price')}
            value={form.price}
            onValueChange={(price) => set({ price })}
          />
        )}
        <SelectField
          label={t('category')}
          value={form.categoryId}
          onValueChange={(categoryId) => set({ categoryId })}
          options={[
            { value: NO_CATEGORY, label: t('noCategory') },
            ...categories.map(({ id, name }) => ({ value: id, label: name })),
          ]}
        />
        <TextField
          label={t('fasting')}
          unit={t('hours')}
          inputMode="numeric"
          value={form.fasting}
          onValueChange={(fasting) => set({ fasting })}
        />
        <TextField
          className="sm:col-span-2"
          label={t('description')}
          rows={2}
          maxLength={1000}
          value={form.description}
          onValueChange={(description) => set({ description })}
        />
        <TextField
          className="sm:col-span-2"
          label={t('preparation')}
          maxLength={500}
          value={form.preparation}
          onValueChange={(preparation) => set({ preparation })}
        />
        <ChoiceField
          label={t('performer')}
          options={[
            { value: 'TECHNICIAN' as const, label: t('TECHNICIAN') },
            { value: 'DOCTOR' as const, label: t('DOCTOR') },
          ]}
          value={form.performerType}
          onValueChange={(performerType) => set({ performerType })}
        />
        {!isProcedure && (
          <ChoiceField
            label={t('result')}
            options={[
              { value: 'numbers' as const, label: t('numbers') },
              { value: 'text' as const, label: t('text') },
            ]}
            value={form.resultAs}
            onValueChange={(resultAs) => set({ resultAs })}
          />
        )}
        {isProcedure && (
          <TextField
            label={t('observe')}
            unit={t('minutes')}
            inputMode="numeric"
            value={form.observe}
            onValueChange={(observe) => set({ observe })}
          />
        )}
      </div>

      {hasNumbers && (
        <div className="grid gap-3">
          {form.parameters.map((parameter, index) => (
            <fieldset
              key={index}
              className="grid gap-3 rounded-2xl bg-muted p-4 [--field:var(--card)]"
            >
              <legend className="sr-only">{t('parameter', { number: index + 1 })}</legend>
              <div className="flex items-center justify-between">
                <p aria-hidden className="font-semibold">
                  {t('parameter', { number: index + 1 })}
                </p>
                {form.parameters.length > 1 && (
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t('dropParameter', { number: index + 1 })}
                    onClick={() =>
                      set({ parameters: form.parameters.filter((_, at) => at !== index) })
                    }
                  >
                    <Icon icon={TrashIcon} size={18} />
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1.4fr_1.4fr_1fr_1fr_1fr]">
                {(
                  [
                    ['name', 'parameterName'],
                    ['nameEn', 'parameterNameEn'],
                    ['unit', 'unit'],
                    ['low', 'low'],
                    ['high', 'high'],
                  ] as const
                ).map(([field, label]) => (
                  <TextField
                    key={field}
                    label={t(label)}
                    inputMode={field === 'low' || field === 'high' ? 'decimal' : undefined}
                    maxLength={100}
                    value={parameter[field]}
                    onValueChange={(value) => setParameter(index, { [field]: value })}
                  />
                ))}
              </div>
            </fieldset>
          ))}
          {form.parameters.length < MAX_PARAMETERS && (
            <Button
              type="button"
              variant="secondary"
              className="justify-self-start"
              onClick={() => set({ parameters: [...form.parameters, EMPTY_PARAMETER] })}
            >
              <Icon icon={PlusIcon} size={18} />
              {t('addParameter')}
            </Button>
          )}
        </div>
      )}

      <div className="grid gap-3">
        <CheckField
          label={t('ordered')}
          checked={form.isOrdered || form.radiation}
          disabled={form.radiation}
          onCheckedChange={(isOrdered) => set({ isOrdered })}
        />
        {isProcedure ? (
          <>
            <CheckField
              label={t('invasive')}
              checked={form.invasive}
              onCheckedChange={(invasive) => set({ invasive })}
            />
            <CheckField
              label={t('medicine')}
              checked={form.usesMedicine}
              onCheckedChange={(usesMedicine) => set({ usesMedicine })}
            />
          </>
        ) : (
          <>
            <CheckField
              label={t('radiation')}
              checked={form.radiation}
              onCheckedChange={(radiation) => set({ radiation })}
            />
            <CheckField
              label={t('sample')}
              checked={form.needsSample}
              onCheckedChange={(needsSample) => set({ needsSample })}
            />
          </>
        )}
      </div>

      <TranslationFields
        texts={texts}
        fields={[
          { name: 'name', label: t('name') },
          { name: 'description', label: t('description'), isLong: true },
          { name: 'preparationNotes', label: t('preparation'), isLong: true },
        ]}
      />
    </FormDialog>
  );
}
