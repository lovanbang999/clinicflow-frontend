'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { XIcon } from '@phosphor-icons/react';
import { Button } from '@/components/core/Button';
import { Icon } from '@/components/core/Icon';
import { SearchBox } from '@/components/core/SearchBox';
import {
  medicalRecordsApi,
  type MedicineResponse,
} from '@/features/medical-records/api/medical-records';
import { useMedicineUse } from '@/features/medical-records/hooks/useMedicineUse';
import type { MedicineInput } from '@/features/visits/api/visits';
import { useApiData } from '@/hooks/useApiData';
import { useDebounce } from '@/hooks/useDebounce';

const nameOf = ({ genericName, concentration }: MedicineResponse) =>
  concentration && !genericName.includes(concentration)
    ? `${genericName} ${concentration}`
    : genericName;

/** Medicines of the clinic's catalogue, with what the pharmacy still has. */
export function MedicinePicker({ onPick }: { onPick: (medicine: MedicineInput) => void }) {
  const t = useTranslations('consult.medicine');
  const [text, setText] = useState('');
  const query = useDebounce(text.trim(), 250);
  const { data, isLoading } = useApiData<MedicineResponse[]>(
    async () => (query.length < 2 ? [] : medicalRecordsApi.searchMedicines(query)),
    [],
    [query],
  );
  return (
    <SearchBox
      label={t('search')}
      value={text}
      onValueChange={setText}
      isLoading={isLoading || text.trim() !== query}
      suggestions={data.map((medicine) => ({
        id: medicine.id,
        label: nameOf(medicine),
        unit: medicine.defaultUnit,
        detail: [
          medicine.brandName,
          medicine.stockQuantity > 0
            ? t('inStock', { count: medicine.stockQuantity })
            : t('outOfStock'),
        ]
          .filter(Boolean)
          .join(', '),
      }))}
      onSelect={({ id, label, unit }) => {
        setText('');
        onPick({
          medicineId: id,
          medicineName: label,
          dosage: '',
          frequency: '',
          quantity: 0,
          unit,
        });
      }}
    />
  );
}

interface MedicineListProps {
  items: readonly MedicineInput[];
  /** Without these the list is only read. */
  onEdit?: (index: number) => void;
  onRemove?: (index: number) => void;
}

export function MedicineList({ items, onEdit, onRemove }: MedicineListProps) {
  const t = useTranslations('consult.medicine');
  const tCare = useTranslations('care');
  const describe = useMedicineUse();
  return (
    <ul className="divide-y divide-border">
      {items.map((item, index) => (
        <li
          key={`${item.medicineName}-${index}`}
          className="flex items-start justify-between gap-3 py-3"
        >
          <div className="min-w-0">
            <p className="font-semibold">{item.medicineName}</p>
            <p className="text-sm text-muted-foreground">
              {[
                describe(item),
                item.durationDays && t('days_', { count: item.durationDays }),
                `${item.quantity} ${item.unit ?? ''}`.trim(),
              ]
                .filter(Boolean)
                .join(', ')}
            </p>
            {item.instructions && (
              <p className="text-sm text-muted-foreground">{item.instructions}</p>
            )}
            {[item.allergyReason, item.interactionReason].filter(Boolean).map((reason) => (
              <p key={reason} className="text-sm text-destructive">
                {t('despite', { reason: reason ?? '' })}
              </p>
            ))}
          </div>
          {onEdit && onRemove && (
            <div className="flex shrink-0 gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                aria-label={t('edit', { name: item.medicineName })}
                onClick={() => onEdit(index)}
              >
                {tCare('edit')}
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={t('remove', { name: item.medicineName })}
                onClick={() => onRemove(index)}
              >
                <Icon icon={XIcon} size={16} />
              </Button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
