'use client';

import { useState, useEffect, useRef } from 'react';
import type { QueueRecord } from '@/features/queue/api/queue';
import { medicalRecordsApi, type VisitResultsResponse, type PrescriptionItemInput, type MedicineResponse } from '@/features/medical-records/api/medical-records';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { differenceInMonths } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api/client';
import { visitsApi, type RequiredField as MissingField } from '@/features/visits/api/visits';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { TrashIcon, PlusIcon } from '@phosphor-icons/react';
import { MedicineUseFields } from './MedicineUseFields';
import type { MedicineUse } from '@/features/medical-records/utils/prescription';
import { RECORDED } from '@/features/lab/recorded-texts';
import { useErrorText } from '@/hooks/useErrorText';
import { useTestName } from '@/hooks/useTestName';

interface MedicineAutocompleteProps {
  value: string;
  onChange: (val: string) => void;
  onSelect: (med: MedicineResponse) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  invalid?: boolean;
}

function MedicineAutocomplete({
  value,
  onChange,
  onSelect,
  disabled,
  placeholder,
  className,
  invalid,
}: MedicineAutocompleteProps) {
  const tp = useTranslations('emr.visit.prescriptionTab');
  const [suggestions, setSuggestions] = useState<MedicineResponse[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen || disabled) return;

    const handler = setTimeout(async () => {
      setIsLoading(true);
      try {
        const data = await medicalRecordsApi.searchMedicines(value);
        setSuggestions(data);
      } catch (error) {
        console.error('Failed to search medicines', error);
      } finally {
        setIsLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(handler);
    };
  }, [value, isOpen, disabled]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative w-full">
      <input
        aria-label={placeholder}
        aria-invalid={invalid}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        placeholder={placeholder}
        disabled={disabled}
        className={className}
        autoComplete="off"
      />
      {isOpen && (suggestions.length > 0 || isLoading) && (
        <div className="absolute left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-card border border-border rounded-lg shadow-lg z-50 py-1">
          {isLoading && (
            <div className="px-3 py-2 text-xs text-muted-foreground italic">{tp('searching')}</div>
          )}
          {!isLoading && suggestions.map((med) => {
            const displayName = med.brandName
              ? `${med.brandName} (${med.genericName})`
              : med.genericName;
            const details = [
              med.concentration && `${tp('strength')}: ${med.concentration}`,
              med.dosageForm && `${tp('form')}: ${med.dosageForm}`,
              med.defaultUnit && `${tp('unitLabel')}: ${med.defaultUnit}`,
            ].filter(Boolean).join(' - ');

            return (
              <button
                key={med.id}
                type="button"
                onClick={() => {
                  onSelect(med);
                  setIsOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-xs hover:bg-surface focus:bg-surface transition-colors border-b border-border last:border-0 block"
              >
                <div className="font-bold text-foreground">{displayName}</div>
                {details && <div className="text-muted-foreground mt-0.5 text-xs">{details}</div>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const REQUIRED_FIELDS = ['medicineName', 'dosage', 'frequency', 'routeCode'] as const;
type RequiredField = (typeof REQUIRED_FIELDS)[number];

const hasText = (value?: string | null) => Boolean(value?.trim());
const MONTHS_SMALL_CHILD = 72;

interface TabPrescriptionProps {
  item: QueueRecord;
  medicalRecord: VisitResultsResponse | null;
  onChange: () => void;
  isReadOnly?: boolean;
}

export function TabPrescription({ item, medicalRecord, onChange, isReadOnly }: TabPrescriptionProps) {
  const t = useTranslations('emr.visit');
  const testName = useTestName();
  const tp = useTranslations('emr.visit.prescriptionTab');
  const tShared = useTranslations('emr.visit.shared');
  const { errorText } = useErrorText();
  
  const [items, setItems] = useState<PrescriptionItemInput[]>([]);
  const [notes, setNotes] = useState('');
  const [accompaniedBy, setAccompaniedBy] = useState('');
  const [allergicTo, setAllergicTo] = useState('');
  const [missing, setMissing] = useState<MissingField[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMissing, setShowMissing] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [mode, setMode] = useState<'NONE' | 'GENERAL' | 'DETAILED'>('GENERAL');

  useEffect(() => {
    if (medicalRecord?.prescription) {
      const existingItems = medicalRecord.prescription?.items.map(i => ({
        medicineName: i.medicineName,
        dosage: i.dosage,
        frequency: i.frequency,
        routeCode: i.routeCode,
        frequencyCode: i.frequencyCode,
        timingCode: i.timingCode,
        quantity: i.quantity,
        unit: i.unit,
        instructions: i.instructions || '',
        visitServiceOrderId: i.visitServiceOrderId,
        labOrderId: i.labOrderId,
        medicineId: i.medicineId,
        durationDays: i.durationDays ?? undefined,
        allergyReason: i.allergyReason ?? undefined,
        unitPrice: i.unitPrice ? Number(i.unitPrice) : undefined,
      })) || [];
      setItems(existingItems);
      setNotes(medicalRecord.prescription?.notes || '');
      setAccompaniedBy(medicalRecord.prescription?.accompaniedBy || '');

      if (existingItems.length === 0) {
        if (medicalRecord.prescription?.notes) {
          setMode('NONE'); 
        } else {
          setMode('GENERAL'); 
        }
      } else if (existingItems.some(i => i.visitServiceOrderId || i.labOrderId)) {
        setMode('DETAILED');
      } else {
        setMode('GENERAL');
      }
    }
  }, [medicalRecord]);

  const hasDetailedOptions = 
    (medicalRecord?.visitServiceOrders?.filter(v => v.status !== 'CANCELLED').length || 0) > 0 || 
    (medicalRecord?.labOrders?.filter(l => l.status !== 'CANCELLED').length || 0) > 0;

  const handleAddItem = (visitServiceOrderId?: string, labOrderId?: string) => {
    if (isReadOnly) return;
    setItems([
      ...items,
      {
        medicineName: '',
        dosage: '',
        frequency: '',
        quantity: 1,
        unit: RECORDED.pill,
        instructions: '',
        visitServiceOrderId,
        labOrderId,
        medicineId: undefined,
        unitPrice: undefined,
      }
    ]);
  };

  const handleChangeItem = <K extends keyof PrescriptionItemInput>(index: number, field: K, value: PrescriptionItemInput[K]) => {
    if (isReadOnly) return;
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const handleChangeUse = (index: number, use: Partial<MedicineUse>) =>
    setItems((all) => all.map((med, i) => (i === index ? { ...med, ...use } : med)));

  const handleRemoveItem = (index: number) => {
    if (isReadOnly) return;
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
  };

  const itemsToSave = mode === 'NONE' ? [] : items;
  const birthDate = item.booking.patientProfile?.dateOfBirth;
  const isSmallChild =
    !!birthDate && differenceInMonths(new Date(), new Date(birthDate)) < MONTHS_SMALL_CHILD;
  const finishKey = itemsToSave.length > 0 ? 'finish' : 'finishWithout';

  const handleFinish = () => {
    if (isReadOnly) return;
    if (itemsToSave.some(i => REQUIRED_FIELDS.some(field => !hasText(i[field])) || !i.quantity || !i.durationDays || !i.medicineId)) {
      setShowMissing(true);
      toast.error(tp('errors.incomplete'));
      return;
    }
    setIsConfirmOpen(true);
  };

  const handleSave = async () => {
    if (isReadOnly || !medicalRecord) return;
    try {
      setIsSubmitting(true);
      setAllergicTo('');
      await medicalRecordsApi.savePrescription(item.bookingId, {
        notes,
        accompaniedBy: accompaniedBy.trim() || undefined,
        items: itemsToSave.map(({ routeCode, frequencyCode, timingCode, ...med }) => ({
          ...med,
          frequency: med.frequency.trim(),
          routeCode: routeCode ?? undefined,
          frequencyCode: frequencyCode ?? undefined,
          timingCode: timingCode ?? undefined,
        })),
      });
      const stillMissing = await visitsApi.missing(medicalRecord.visitId);
      setMissing(stillMissing);
      if (stillMissing.length === 0) {
        await visitsApi.sign(medicalRecord.visitId);
        toast.success(t('messages.signed'));
      }
      onChange();
    } catch (error) {
      if (error instanceof ApiError && error.messageCode === 'PRESCRIPTION.ALLERGY') {
        setAllergicTo(String(error.params?.medicine ?? ''));
      }
      toast.error(t('messages.saveError'), { description: errorText(error) });
    } finally {
      setIsConfirmOpen(false);
      setIsSubmitting(false);
    }
  };

  const isMissing = (med: PrescriptionItemInput, field: RequiredField) =>
    showMissing && !hasText(med[field]);
  const requiredClass = (missing: boolean) =>
    `w-full text-xs px-3 py-1.5 border rounded focus:outline-none disabled:opacity-70 disabled:bg-surface ${
      missing ? 'border-destructive bg-destructive-soft focus:border-destructive' : 'border-border focus:border-primary'
    }`;
  const requiredHint = (missing: boolean) =>
    missing && <p className="mt-1 text-xs text-destructive">{tp('errors.required')}</p>;

  const renderItemLine = (med: PrescriptionItemInput, index: number) => (
    <div key={index} className="p-3 bg-card border border-border rounded-lg flex flex-col gap-2 relative shadow-sm mb-3 last:mb-0">
      {!isReadOnly && (
        <button 
          onClick={() => handleRemoveItem(index)}
          className="absolute top-3 right-3 text-muted-foreground hover:text-destructive bg-surface hover:bg-destructive-soft p-1 rounded transition-colors"
          aria-label={tp('removeAct')}
        >
          <TrashIcon size={16} />
        </button>
      )}
      <div className={`grid grid-cols-12 gap-3 ${isReadOnly ? '' : 'pr-9'}`}>
        <div className="col-span-12 2xl:col-span-5">
          {!isReadOnly ? (
            <MedicineAutocomplete
              value={med.medicineName}
              onChange={(val) => {
                handleChangeItem(index, 'medicineName', val);
                handleChangeItem(index, 'medicineId', undefined);
                handleChangeItem(index, 'unitPrice', undefined);
              }}
              onSelect={(selectedMed) => {
                const name = selectedMed.brandName
                  ? `${selectedMed.brandName} (${selectedMed.genericName}) ${selectedMed.concentration || ''}`.trim()
                  : `${selectedMed.genericName} ${selectedMed.concentration || ''}`.trim();
                handleChangeItem(index, 'medicineName', name);
                handleChangeItem(index, 'medicineId', selectedMed.id);
                handleChangeItem(index, 'unitPrice', selectedMed.defaultPrice);
                if (selectedMed.defaultUnit) {
                  handleChangeItem(index, 'unit', selectedMed.defaultUnit);
                }
              }}
              disabled={isReadOnly}
              placeholder={tp('medNamePlaceholder')}
              className={requiredClass(isMissing(med, 'medicineName'))}
              invalid={isMissing(med, 'medicineName')}
            />
          ) : (
            <input 
              placeholder={tp('medNamePlaceholder')}
              className="w-full text-xs px-3 py-1.5 border border-border rounded focus:border-primary focus:outline-none disabled:opacity-70 disabled:bg-surface"
              value={med.medicineName}
              disabled={true}
            />
          )}
          {requiredHint(isMissing(med, 'medicineName'))}
          <div className="mt-1 flex items-center gap-1.5">
            {med.medicineId ? (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-semibold bg-done-soft text-done border border-done/25 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-done animate-pulse" />
                {tp('systemMedicine')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-semibold bg-warn-soft text-warn border border-warn/25 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-warn" />
                {tp('notInCatalogue')}
              </span>
            )}
          </div>
        </div>
        <div className="col-span-6 2xl:col-span-3">
          <input 
            placeholder={tp('dosagePlaceholder')}
            aria-label={tp('dosagePlaceholder')}
            aria-invalid={isMissing(med, 'dosage')}
            className={requiredClass(isMissing(med, 'dosage'))}
            value={med.dosage}
            onChange={e => handleChangeItem(index, 'dosage', e.target.value)}
            disabled={isReadOnly}
          />
          {requiredHint(isMissing(med, 'dosage'))}
          <label className="mt-2 flex items-center gap-2 text-xs whitespace-nowrap text-muted-foreground">
            {tp('days')}
            <input
              type="number"
              min="1"
              aria-invalid={showMissing && !med.durationDays}
              className={requiredClass(showMissing && !med.durationDays)}
              value={med.durationDays ?? ''}
              onChange={e => handleChangeItem(index, 'durationDays', parseInt(e.target.value) || undefined)}
              disabled={isReadOnly}
            />
          </label>
          {requiredHint(showMissing && !med.durationDays)}
        </div>
        <div className="order-last col-span-12">
          <MedicineUseFields
            value={med}
            onChange={(use) => handleChangeUse(index, use)}
            isDisabled={isReadOnly}
            isMissingFrequency={isMissing(med, 'frequency')}
            isMissingRoute={isMissing(med, 'routeCode')}
          />
          {requiredHint(isMissing(med, 'frequency') || isMissing(med, 'routeCode'))}
        </div>
        <div className="col-span-6 2xl:col-span-4">
          <div className="flex items-center">
            <span className="text-xs text-muted-foreground mr-2 whitespace-nowrap">{tp('qtyLabel')}</span>
            <input 
              type="number"
              min="1"
              className="w-12 text-xs px-2 py-1.5 border border-border rounded-l focus:border-primary focus:outline-none disabled:opacity-70 disabled:bg-surface"
              value={med.quantity}
              onChange={e => handleChangeItem(index, 'quantity', parseInt(e.target.value) || 1)}
              disabled={isReadOnly}
            />
            <input 
              placeholder={tp('unitPlaceholder')}
              className="min-w-0 flex-1 text-xs px-2 py-1.5 border border-border border-l-0 rounded-r focus:border-primary focus:outline-none bg-card disabled:opacity-70 disabled:bg-surface"
              value={med.unit}
              onChange={e => handleChangeItem(index, 'unit', e.target.value)}
              disabled={isReadOnly}
            />
          </div>
        </div>
        <div className="col-span-12">
          <input 
            placeholder={tp('usagePlaceholder')}
            className="w-full text-xs px-3 py-1.5 border border-border rounded focus:border-primary focus:outline-none disabled:opacity-70 disabled:bg-surface"
            value={med.instructions}
            onChange={e => handleChangeItem(index, 'instructions', e.target.value)}
            disabled={isReadOnly}
          />
        </div>
        {(allergicTo === med.medicineName || hasText(med.allergyReason)) && (
          <div className="col-span-12">
            <Input
              aria-label={tp('allergyReason')}
              placeholder={tp('allergyReason')}
              value={med.allergyReason ?? ''}
              onChange={(e) => handleChangeItem(index, 'allergyReason', e.target.value)}
              disabled={isReadOnly}
            />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-5 animate-in fade-in duration-300">
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6 border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 bg-muted p-1 rounded-lg">
              <button
                onClick={() => !isReadOnly && setMode('NONE')}
                className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${mode === 'NONE' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-muted-ink'} ${isReadOnly ? 'cursor-not-allowed opacity-50' : ''}`}
                disabled={isReadOnly}
              >
                {tp('modes.none')}
              </button>
              <button
                onClick={() => !isReadOnly && setMode('GENERAL')}
                className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${mode === 'GENERAL' ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground hover:text-muted-ink'} ${isReadOnly ? 'cursor-not-allowed opacity-50' : ''}`}
                disabled={isReadOnly}
              >
                {tp('modes.general')}
              </button>
              {hasDetailedOptions && (
                <button
                  onClick={() => !isReadOnly && setMode('DETAILED')}
                  className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${mode === 'DETAILED' ? 'bg-card shadow-sm text-lab' : 'text-muted-foreground hover:text-muted-ink'} ${isReadOnly ? 'cursor-not-allowed opacity-50' : ''}`}
                  disabled={isReadOnly}
                >
                  {tp('modes.detailed')}
                </button>
              )}
            </div>
            {isReadOnly && <span className="text-xs bg-warn-soft text-warn px-2 py-0.5 rounded-full font-bold ml-2">{tShared('readOnly')}</span>}
          </div>
          
          {!isReadOnly && (
            <Button 
              onClick={() => setItems([])}
              variant="ghost"
              size="sm"
              className="h-8 text-xs text-destructive hover:text-destructive hover:bg-destructive-soft"
              disabled={mode === 'NONE'}
            >
              <TrashIcon size={14} className="mr-1" /> {tp('resetBtn')}
            </Button>
          )}
        </div>

        <div className="flex flex-col gap-4 mb-6">
          {mode === 'NONE' && (
            <div className="text-center py-10 bg-surface rounded-xl border border-dashed border-border">
              <div className="text-xs text-muted-foreground mb-1">{tp('noneModeMsg')}</div>
              <div className="text-xs text-muted-foreground">{tp('noneModeNote')}</div>
            </div>
          )}

          {mode !== 'NONE' && mode === 'GENERAL' && (
            <div className="border border-primary/25 bg-soft rounded-xl">
              <div className="bg-soft px-4 py-2 border-b border-primary/25 flex justify-between items-center rounded-t-xl">
                <div className="text-xs font-semibold text-primary">{tp('generalHeader')}</div>
                {!isReadOnly && (
                  <Button 
                    onClick={() => handleAddItem()} 
                    variant="outline" 
                    size="sm" 
                    className="h-7 text-xs text-primary border-primary/25 hover:bg-card bg-card shadow-sm"
                  >
                    <PlusIcon size={12} className="mr-1" /> {tp('addBtn')}
                  </Button>
                )}
              </div>
              <div className="p-4 bg-surface/50 rounded-b-xl">
                {items.map((i, idx) => (!i.visitServiceOrderId && !i.labOrderId) && renderItemLine(i, idx))}
                {items.findIndex(i => !i.visitServiceOrderId && !i.labOrderId) === -1 && (
                  <div className={`text-xs text-muted-foreground italic text-center py-6 border border-dashed border-border rounded-lg ${isReadOnly ? '' : 'cursor-pointer hover:bg-surface'} transition-colors`} onClick={() => !isReadOnly && handleAddItem()}>
                    {tp('emptyGeneral')}. {isReadOnly ? '' : tp('emptyGeneralHint')}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VSO Groups */}
          {mode === 'DETAILED' && medicalRecord?.visitServiceOrders?.filter(v => v.status !== 'CANCELLED').map(vso => (
            <div key={vso.id} className="border border-lab/25 bg-lab-soft rounded-xl">
              <div className="bg-lab-soft px-4 py-2 border-b border-lab/25 flex justify-between items-center rounded-t-xl">
                <div className="text-xs font-semibold text-lab">{tp('vsoHeader', { name: vso.service?.name || '' })}</div>
                {!isReadOnly && (
                  <Button 
                    onClick={() => handleAddItem(vso.id, undefined)} 
                    variant="outline" 
                    size="sm" 
                    className="h-7 text-xs text-lab border-lab/25 hover:bg-card bg-card shadow-sm"
                  >
                    <PlusIcon size={12} className="mr-1" /> {tp('medForThis')}
                  </Button>
                )}
              </div>
              <div className="p-4 bg-surface/50 rounded-b-xl">
                {items.map((i, idx) => i.visitServiceOrderId === vso.id && renderItemLine(i, idx))}
                {items.findIndex(i => i.visitServiceOrderId === vso.id) === -1 && (
                  <div className={`text-xs text-muted-foreground italic text-center py-3 border border-dashed border-lab/25 rounded-lg ${isReadOnly ? '' : 'cursor-pointer hover:bg-lab-soft'} transition-colors`} onClick={() => !isReadOnly && handleAddItem(vso.id, undefined)}>
                    ({tp('emptyDetailedHint')})
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Lab Groups */}
          {mode === 'DETAILED' && medicalRecord?.labOrders?.filter(l => l.status !== 'CANCELLED').map(lab => (
            <div key={lab.id} className="border border-primary/25 bg-soft rounded-xl">
              <div className="bg-soft px-4 py-2 border-b border-primary/25 flex justify-between items-center rounded-t-xl">
                <div className="text-xs font-semibold text-primary">{tp('labHeader', { name: testName(lab) })}</div>
                {!isReadOnly && (
                  <Button 
                    onClick={() => handleAddItem(undefined, lab.id)} 
                    variant="outline" 
                    size="sm" 
                    className="h-7 text-xs text-primary border-primary/25 hover:bg-card bg-card shadow-sm"
                  >
                    <PlusIcon size={12} className="mr-1" /> {tp('medForThis')}
                  </Button>
                )}
              </div>
              <div className="p-4 bg-surface/50 rounded-b-xl">
                {items.map((i, idx) => i.labOrderId === lab.id && renderItemLine(i, idx))}
                {items.findIndex(i => i.labOrderId === lab.id) === -1 && (
                  <div className={`text-xs text-muted-foreground italic text-center py-3 border border-dashed border-primary/25 rounded-lg ${isReadOnly ? '' : 'cursor-pointer hover:bg-soft'} transition-colors`} onClick={() => !isReadOnly && handleAddItem(undefined, lab.id)}>
                    ({tp('emptyDetailedHint')})
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mb-4">
          <label className="block text-xs font-medium text-muted-ink mb-1.5">{tp('doctorAdvice')}</label>
          <textarea 
            name="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={tp('advicePlaceholder')}
            rows={2}
            className="w-full text-xs px-3 py-2 border border-border rounded focus:border-primary focus:outline-none transition-colors resize-none disabled:opacity-70 disabled:bg-surface"
            disabled={isReadOnly}
          />
        </div>

        {isSmallChild && itemsToSave.length > 0 && (
          <div className="mb-4">
            <label htmlFor="accompaniedBy" className="mb-1.5 block text-xs font-medium text-muted-ink">
              {tp('accompaniedBy')}
            </label>
            <Input
              id="accompaniedBy"
              value={accompaniedBy}
              onChange={(e) => setAccompaniedBy(e.target.value)}
              disabled={isReadOnly}
            />
          </div>
        )}

        {!isReadOnly && missing.length > 0 && (
          <div role="alert" className="mb-4 rounded-xl border border-warn/25 bg-warn-soft p-3 text-xs text-warn">
            <p className="font-medium">{t('missing.title')}</p>
            <ul className="mt-1 list-inside list-disc">
              {missing.map((field) => (
                <li key={field}>{t(`missing.fields.${field}`)}</li>
              ))}
            </ul>
          </div>
        )}

        {!isReadOnly && (
          <div className="flex justify-end gap-3">
            <Button 
              onClick={handleFinish} 
              disabled={isSubmitting}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs h-9 px-5"
            >
              {isSubmitting ? t('messages.saving') : tp(finishKey)}
            </Button>
          </div>
        )}
      </div>

      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>{tp('confirm.title')}</DialogTitle>
            <DialogDescription>
              {itemsToSave.length > 0
                ? tp('confirm.withItems', { count: itemsToSave.length })
                : tp('confirm.noItems')}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-3 gap-2">
            <Button variant="outline" onClick={() => setIsConfirmOpen(false)} disabled={isSubmitting}>
              {tp('confirm.back')}
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSubmitting}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isSubmitting ? t('messages.saving') : tp(finishKey)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
