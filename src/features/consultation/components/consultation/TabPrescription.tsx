'use client';

import { useState, useEffect, useRef } from 'react';
import type { QueueRecord } from '@/features/queue/api/queue';
import { medicalRecordsApi, type VisitResultsResponse, type PrescriptionItemInput, type MedicineResponse } from '@/features/medical-records/api/medical-records';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { TrashIcon, PlusIcon } from '@phosphor-icons/react';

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
        <div className="absolute left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1">
          {isLoading && (
            <div className="px-3 py-2 text-xs text-slate-400 italic">{tp('searching')}</div>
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
                className="w-full text-left px-3 py-2 text-[12px] hover:bg-slate-50 focus:bg-slate-50 transition-colors border-b border-slate-50 last:border-0 block"
              >
                <div className="font-bold text-slate-800">{displayName}</div>
                {details && <div className="text-slate-400 mt-0.5 text-[11px]">{details}</div>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const REQUIRED_FIELDS = ['medicineName', 'dosage', 'frequency'] as const;
type RequiredField = (typeof REQUIRED_FIELDS)[number];

const hasText = (value?: string) => Boolean(value?.trim());

interface TabPrescriptionProps {
  item: QueueRecord;
  medicalRecord: VisitResultsResponse | null;
  onChange: () => void;
  isReadOnly?: boolean;
}

export function TabPrescription({ item, medicalRecord, onChange, isReadOnly }: TabPrescriptionProps) {
  const t = useTranslations('emr.visit');
  const tp = useTranslations('emr.visit.prescriptionTab');
  const tShared = useTranslations('emr.visit.shared');
  
  const [items, setItems] = useState<PrescriptionItemInput[]>([]);
  const [notes, setNotes] = useState('');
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
        quantity: i.quantity,
        unit: i.unit,
        instructions: i.instructions || '',
        visitServiceOrderId: i.visitServiceOrderId,
        labOrderId: i.labOrderId,
        medicineId: i.medicineId,
        unitPrice: i.unitPrice ? Number(i.unitPrice) : undefined,
      })) || [];
      setItems(existingItems);
      setNotes(medicalRecord.prescription?.notes || '');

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
        unit: tp('unitPill'),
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

  const handleRemoveItem = (index: number) => {
    if (isReadOnly) return;
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
  };

  const itemsToSave = mode === 'NONE' ? [] : items;
  const finishKey = itemsToSave.length > 0 ? 'finish' : 'finishWithout';

  const handleFinish = () => {
    if (isReadOnly) return;
    if (itemsToSave.some(i => REQUIRED_FIELDS.some(field => !hasText(i[field])) || !i.quantity)) {
      setShowMissing(true);
      toast.error(tp('errors.incomplete'));
      return;
    }
    setIsConfirmOpen(true);
  };

  const handleSave = async () => {
    if (isReadOnly) return;
    try {
      setIsSubmitting(true);
      await medicalRecordsApi.savePrescription(item.bookingId, {
        notes,
        items: itemsToSave
      });
      toast.success(t('messages.saveSuccess'));
      setIsConfirmOpen(false);
      onChange();
    } catch (error) {
      void error;
      toast.error(t('messages.saveError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const isMissing = (med: PrescriptionItemInput, field: RequiredField) =>
    showMissing && !hasText(med[field]);
  const requiredClass = (missing: boolean) =>
    `w-full text-[13px] px-3 py-1.5 border rounded focus:outline-none disabled:opacity-70 disabled:bg-slate-50 ${
      missing ? 'border-red-500 bg-red-50 focus:border-red-600' : 'border-gray-200 focus:border-blue-400'
    }`;
  const requiredHint = (missing: boolean) =>
    missing && <p className="mt-1 text-[13px] text-red-600">{tp('errors.required')}</p>;

  const renderItemLine = (med: PrescriptionItemInput, index: number) => (
    <div key={index} className="p-3 bg-white border border-slate-200 rounded-lg flex flex-col gap-2 relative shadow-sm mb-3 last:mb-0">
      {!isReadOnly && (
        <button 
          onClick={() => handleRemoveItem(index)}
          className="absolute top-3 right-3 text-slate-400 hover:text-red-500 bg-slate-50 hover:bg-red-50 p-1 rounded transition-colors"
          aria-label={tp('removeAct')}
        >
          <TrashIcon size={16} />
        </button>
      )}
      <div className={`grid grid-cols-12 gap-3 ${isReadOnly ? '' : 'pr-8'}`}>
        <div className="col-span-12 md:col-span-5">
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
              className="w-full text-[13px] px-3 py-1.5 border border-gray-200 rounded focus:border-blue-400 focus:outline-none disabled:opacity-70 disabled:bg-slate-50"
              value={med.medicineName}
              disabled={true}
            />
          )}
          {requiredHint(isMissing(med, 'medicineName'))}
          <div className="mt-1 flex items-center gap-1.5">
            {med.medicineId ? (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {tp('systemMedicine')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                {tp('manualMedicine')}
              </span>
            )}
          </div>
        </div>
        <div className="col-span-6 md:col-span-3">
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
        </div>
        <div className="col-span-6 md:col-span-4">
          <input 
            placeholder={tp('freqPlaceholder')}
            aria-label={tp('freqPlaceholder')}
            aria-invalid={isMissing(med, 'frequency')}
            className={requiredClass(isMissing(med, 'frequency'))}
            value={med.frequency}
            onChange={e => handleChangeItem(index, 'frequency', e.target.value)}
            disabled={isReadOnly}
          />
          {requiredHint(isMissing(med, 'frequency'))}
        </div>
        <div className="col-span-12 md:col-span-5">
          <div className="flex items-center">
            <span className="text-[11px] text-slate-500 mr-2 whitespace-nowrap">{tp('qtyLabel')}</span>
            <input 
              type="number"
              min="1"
              className="w-16 text-[13px] px-2 py-1.5 border border-gray-200 rounded-l focus:border-blue-400 focus:outline-none disabled:opacity-70 disabled:bg-slate-50"
              value={med.quantity}
              onChange={e => handleChangeItem(index, 'quantity', parseInt(e.target.value) || 1)}
              disabled={isReadOnly}
            />
            <input 
              placeholder={tp('unitPlaceholder')}
              className="min-w-0 flex-1 text-[13px] px-2 py-1.5 border border-gray-200 border-l-0 rounded-r focus:border-blue-400 focus:outline-none bg-white disabled:opacity-70 disabled:bg-slate-50"
              value={med.unit}
              onChange={e => handleChangeItem(index, 'unit', e.target.value)}
              disabled={isReadOnly}
            />
          </div>
        </div>
        <div className="col-span-12 md:col-span-7">
          <input 
            placeholder={tp('usagePlaceholder')}
            className="w-full text-[13px] px-3 py-1.5 border border-gray-200 rounded focus:border-blue-400 focus:outline-none disabled:opacity-70 disabled:bg-slate-50"
            value={med.instructions}
            onChange={e => handleChangeItem(index, 'instructions', e.target.value)}
            disabled={isReadOnly}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-5 animate-in fade-in duration-300">
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between mb-6 border-b border-gray-100 pb-4">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
              <button
                onClick={() => !isReadOnly && setMode('NONE')}
                className={`px-4 py-1.5 text-[12px] font-medium rounded-md transition-all ${mode === 'NONE' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'} ${isReadOnly ? 'cursor-not-allowed opacity-50' : ''}`}
                disabled={isReadOnly}
              >
                {tp('modes.none')}
              </button>
              <button
                onClick={() => !isReadOnly && setMode('GENERAL')}
                className={`px-4 py-1.5 text-[12px] font-medium rounded-md transition-all ${mode === 'GENERAL' ? 'bg-white shadow-sm text-blue-700' : 'text-slate-500 hover:text-slate-700'} ${isReadOnly ? 'cursor-not-allowed opacity-50' : ''}`}
                disabled={isReadOnly}
              >
                {tp('modes.general')}
              </button>
              {hasDetailedOptions && (
                <button
                  onClick={() => !isReadOnly && setMode('DETAILED')}
                  className={`px-4 py-1.5 text-[12px] font-medium rounded-md transition-all ${mode === 'DETAILED' ? 'bg-white shadow-sm text-violet-700' : 'text-slate-500 hover:text-slate-700'} ${isReadOnly ? 'cursor-not-allowed opacity-50' : ''}`}
                  disabled={isReadOnly}
                >
                  {tp('modes.detailed')}
                </button>
              )}
            </div>
            {isReadOnly && <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold ml-2">{tShared('readOnly')}</span>}
          </div>
          
          {!isReadOnly && (
            <Button 
              onClick={() => setItems([])}
              variant="ghost"
              size="sm"
              className="h-8 text-[12px] text-red-500 hover:text-red-700 hover:bg-red-50"
              disabled={mode === 'NONE'}
            >
              <TrashIcon size={14} className="mr-1" /> {tp('resetBtn')}
            </Button>
          )}
        </div>

        <div className="flex flex-col gap-4 mb-6">
          {mode === 'NONE' && (
            <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <div className="text-[13px] text-slate-500 mb-1">{tp('noneModeMsg')}</div>
              <div className="text-[12px] text-slate-400">{tp('noneModeNote')}</div>
            </div>
          )}

          {mode !== 'NONE' && mode === 'GENERAL' && (
            <div className="border border-blue-100 bg-blue-50/30 rounded-xl">
              <div className="bg-blue-50/60 px-4 py-2 border-b border-blue-100 flex justify-between items-center rounded-t-xl">
                <div className="text-[12px] font-semibold text-blue-800">{tp('generalHeader')}</div>
                {!isReadOnly && (
                  <Button 
                    onClick={() => handleAddItem()} 
                    variant="outline" 
                    size="sm" 
                    className="h-7 text-[11px] text-blue-600 border-blue-200 hover:bg-white bg-white shadow-sm"
                  >
                    <PlusIcon size={12} className="mr-1" /> {tp('addBtn')}
                  </Button>
                )}
              </div>
              <div className="p-4 bg-slate-50/50 rounded-b-xl">
                {items.map((i, idx) => (!i.visitServiceOrderId && !i.labOrderId) && renderItemLine(i, idx))}
                {items.findIndex(i => !i.visitServiceOrderId && !i.labOrderId) === -1 && (
                  <div className={`text-[12px] text-slate-400 italic text-center py-6 border border-dashed border-gray-200 rounded-lg ${isReadOnly ? '' : 'cursor-pointer hover:bg-slate-50'} transition-colors`} onClick={() => !isReadOnly && handleAddItem()}>
                    {tp('emptyGeneral')}. {isReadOnly ? '' : tp('emptyGeneralHint')}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VSO Groups */}
          {mode === 'DETAILED' && medicalRecord?.visitServiceOrders?.filter(v => v.status !== 'CANCELLED').map(vso => (
            <div key={vso.id} className="border border-violet-100 bg-violet-50/10 rounded-xl">
              <div className="bg-violet-50/50 px-4 py-2 border-b border-violet-100 flex justify-between items-center rounded-t-xl">
                <div className="text-[12px] font-semibold text-violet-800">{tp('vsoHeader', { name: vso.service?.name || '' })}</div>
                {!isReadOnly && (
                  <Button 
                    onClick={() => handleAddItem(vso.id, undefined)} 
                    variant="outline" 
                    size="sm" 
                    className="h-7 text-[11px] text-violet-600 border-violet-200 hover:bg-white bg-white shadow-sm"
                  >
                    <PlusIcon size={12} className="mr-1" /> {tp('medForThis')}
                  </Button>
                )}
              </div>
              <div className="p-4 bg-slate-50/50 rounded-b-xl">
                {items.map((i, idx) => i.visitServiceOrderId === vso.id && renderItemLine(i, idx))}
                {items.findIndex(i => i.visitServiceOrderId === vso.id) === -1 && (
                  <div className={`text-[12px] text-slate-400 italic text-center py-3 border border-dashed border-violet-100 rounded-lg ${isReadOnly ? '' : 'cursor-pointer hover:bg-violet-50'} transition-colors`} onClick={() => !isReadOnly && handleAddItem(vso.id, undefined)}>
                    ({tp('emptyDetailedHint')})
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Lab Groups */}
          {mode === 'DETAILED' && medicalRecord?.labOrders?.filter(l => l.status !== 'CANCELLED').map(lab => (
            <div key={lab.id} className="border border-teal-100 bg-teal-50/10 rounded-xl">
              <div className="bg-teal-50/50 px-4 py-2 border-b border-teal-100 flex justify-between items-center rounded-t-xl">
                <div className="text-[12px] font-semibold text-teal-800">{tp('labHeader', { name: lab.testName || '' })}</div>
                {!isReadOnly && (
                  <Button 
                    onClick={() => handleAddItem(undefined, lab.id)} 
                    variant="outline" 
                    size="sm" 
                    className="h-7 text-[11px] text-teal-600 border-teal-200 hover:bg-white bg-white shadow-sm"
                  >
                    <PlusIcon size={12} className="mr-1" /> {tp('medForThis')}
                  </Button>
                )}
              </div>
              <div className="p-4 bg-slate-50/50 rounded-b-xl">
                {items.map((i, idx) => i.labOrderId === lab.id && renderItemLine(i, idx))}
                {items.findIndex(i => i.labOrderId === lab.id) === -1 && (
                  <div className={`text-[12px] text-slate-400 italic text-center py-3 border border-dashed border-teal-100 rounded-lg ${isReadOnly ? '' : 'cursor-pointer hover:bg-teal-50'} transition-colors`} onClick={() => !isReadOnly && handleAddItem(undefined, lab.id)}>
                    ({tp('emptyDetailedHint')})
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mb-4">
          <label className="block text-[11px] font-medium text-slate-600 mb-1.5 uppercase">{tp('doctorAdvice')}</label>
          <textarea 
            name="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={tp('advicePlaceholder')}
            rows={2}
            className="w-full text-[13px] px-3 py-2 border border-gray-200 rounded focus:border-blue-400 focus:outline-none transition-colors resize-none disabled:opacity-70 disabled:bg-slate-50"
            disabled={isReadOnly}
          />
        </div>

        {!isReadOnly && (
          <div className="flex justify-end gap-3">
            <Button 
              onClick={handleFinish} 
              disabled={isSubmitting}
              className="bg-[#0f75bd] hover:bg-[#0c5f9a] text-white font-medium text-[13px] h-9 px-5"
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
              className="bg-[#0f75bd] hover:bg-[#0c5f9a] text-white"
            >
              {isSubmitting ? t('messages.saving') : tp(finishKey)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
