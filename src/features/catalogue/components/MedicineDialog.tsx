'use client';

import { useTranslations } from 'next-intl';
import { ChoiceField, MoneyField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { priceListApi, type PricedMedicine } from '../api/price-list';
import { filled } from '@/lib/api/data';

interface MedicineDialogProps {
  /** Nobody means a new one. */
  medicine: PricedMedicine | null;
  onClose: () => void;
  onDone: () => void;
}

const SHORT = [
  'genericName',
  'concentration',
  'dosageForm',
  'defaultUnit',
  'registrationNumber',
] as const;
const LONG = ['ingredients', 'usage', 'warnings'] as const;

export function MedicineDialog({ medicine, onClose, onDone }: MedicineDialogProps) {
  const t = useTranslations('catalog.medicine');
  const { run, isBusy } = useAction();
  const [form, set] = useForm(() => ({
    genericName: medicine?.genericName ?? '',
    concentration: medicine?.concentration ?? '',
    dosageForm: medicine?.dosageForm ?? '',
    defaultUnit: medicine?.defaultUnit ?? '',
    registrationNumber: medicine?.registrationNumber ?? '',
    ingredients: medicine?.ingredients ?? '',
    usage: medicine?.usage ?? '',
    warnings: medicine?.warnings ?? '',
  }));
  const [extra, setExtra] = useForm({
    kind: medicine?.kind ?? ('DRUG' as const),
    price: null as number | null,
  });

  const problem = () => {
    if (form.genericName.trim().length < 2) return t('nameNeeded');
    if (!form.defaultUnit.trim()) return t('unitNeeded');
    return !medicine && !extra.price && t('priceNeeded');
  };

  const save = () => {
    const texts = Object.fromEntries(
      Object.entries(form).map(([field, text]) => [field, text.trim()]),
    );
    return medicine
      ? priceListApi.changeMedicine(medicine.id, { ...texts, kind: extra.kind })
      : priceListApi.addMedicine({ ...filled(texts), kind: extra.kind, price: extra.price ?? 0 });
  };

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={medicine ? t('edit', { name: medicine.genericName }) : t('add')}
      description={!medicine && t('intro')}
      submitLabel={t(medicine ? 'save' : 'add')}
      isBusy={isBusy}
      blocked={problem()}
      onSubmit={() => run(save, { done: t(medicine ? 'saved' : 'added'), then: onDone })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {SHORT.map((field) => (
          <TextField
            key={field}
            label={t(field)}
            maxLength={200}
            autoFocus={!medicine && field === 'genericName'}
            value={form[field]}
            onValueChange={(value) => set({ [field]: value })}
          />
        ))}
        {!medicine && (
          <MoneyField
            label={t('price')}
            value={extra.price}
            onValueChange={(price) => setExtra({ price })}
          />
        )}
        <ChoiceField
          className="sm:col-span-2"
          label={t('kind')}
          hint={t('kindHint')}
          options={[
            { value: 'DRUG' as const, label: t('DRUG') },
            { value: 'SUPPLEMENT' as const, label: t('SUPPLEMENT') },
          ]}
          value={extra.kind}
          onValueChange={(kind) => setExtra({ kind })}
        />
        {LONG.map((field) => (
          <TextField
            key={field}
            className="sm:col-span-2"
            label={t(field)}
            rows={2}
            maxLength={2000}
            value={form[field]}
            onValueChange={(value) => set({ [field]: value })}
          />
        ))}
      </div>
    </FormDialog>
  );
}
