'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  PillIcon,
  InfoIcon,
  ClipboardTextIcon,
  ClockIcon,
  MoneyIcon,
  WarningCircleIcon,
  WarningIcon,
} from '@phosphor-icons/react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { type AdminMedicine } from '@/features/medicines/api/admin-medicines';
import { useFormat } from '@/hooks/useFormat';

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  medicine: AdminMedicine | null;
};

export function MedicineDetailDialog({ open, onOpenChange, medicine }: Props) {
  const formats = useFormat();
  const t = useTranslations('adminMedicines.viewMedicine');
  const [activeTab, setActiveTab] = useState<'general' | 'clinical' | 'safety'>('general');

  if (!medicine) return null;

  const isOutOfStock = medicine.stockQuantity <= 0;
  const isLowStock = medicine.stockQuantity > 0 && medicine.stockQuantity < 50;

  const tabs = [
    { id: 'general', label: t('tabGeneral'), icon: PillIcon },
    { id: 'clinical', label: t('tabClinical'), icon: ClipboardTextIcon },
    { id: 'safety', label: t('tabSafety'), icon: WarningCircleIcon },
  ] as const;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-3xl p-0 overflow-hidden rounded-2xl border border-border bg-card shadow-xl flex flex-col h-[85vh] sm:h-auto max-h-[85vh]">
        {/* Header Section */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border bg-surface shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {/* Medicine Image / Icon */}
              <div className="relative size-16 rounded-2xl overflow-hidden bg-card border border-border shadow-sm shrink-0 flex items-center justify-center">
                {medicine.imageUrl ? (
                  <Image
                    src={medicine.imageUrl}
                    alt={medicine.genericName}
                    fill
                    className="object-contain p-1.5"
                    unoptimized
                  />
                ) : (
                  <div className="bg-soft text-primary size-full flex items-center justify-center">
                    <PillIcon size={32} />
                  </div>
                )}
              </div>
              
              <div className="min-w-0 flex-1">
                <DialogTitle className="text-lg font-bold text-foreground flex flex-wrap items-center gap-2 leading-snug">
                  <span>{medicine.genericName}</span>
                  {medicine.concentration && (
                    <span className="text-xs font-semibold text-muted-foreground bg-fill-strong px-2 py-0.5 rounded-md border border-border">
                      {medicine.concentration}
                    </span>
                  )}
                </DialogTitle>
                <div className="flex flex-wrap items-center gap-x-2 mt-1.5 text-xs text-muted-foreground">
                  <span className="font-bold text-primary bg-soft border border-primary/25 px-2 py-0.5 rounded">
                    {medicine.code}
                  </span>
                  {medicine.brandName && (
                    <span className="truncate max-w-[250px] font-medium" title={medicine.brandName}>
                      • {medicine.brandName}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Status Badge */}
            <div className="sm:self-center shrink-0">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border',
                  medicine.isActive
                    ? 'bg-done-soft text-done border-done/25'
                    : 'bg-muted text-muted-ink border-border',
                )}
              >
                <span className={cn('size-1.5 rounded-full', medicine.isActive ? 'bg-done' : 'bg-avatar')} />
                {medicine.isActive ? t('statusActive') : t('statusInactive')}
              </span>
            </div>
          </div>
        </DialogHeader>

        {/* Custom Tab Selector */}
        <div className="px-6 bg-surface border-b border-border shrink-0 flex gap-4 overflow-x-auto scrollbar-none">
          {tabs.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 py-3 px-1 text-sm font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap focus:outline-none',
                  isActive
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
              >
                <TabIcon size={18} weight={isActive ? 'fill' : 'regular'} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 min-h-[350px]">
          {/* Tab 1: General Info */}
          {activeTab === 'general' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Price & Stock highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-surface border border-border rounded-xl p-4 flex items-center gap-4 transition-all hover:bg-muted/50">
                  <div className="p-3 bg-soft text-primary rounded-xl shrink-0">
                    <MoneyIcon size={22} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-foreground">
                      {t('defaultPrice')}
                    </p>
                    <p className="text-lg font-bold text-primary truncate">
                      {formats.money(medicine.defaultPrice)}
                    </p>
                  </div>
                </div>

                <div className="bg-surface border border-border rounded-xl p-4 flex items-center gap-4 transition-all hover:bg-muted/50">
                  <div className={cn(
                    "p-3 rounded-xl shrink-0",
                    isOutOfStock 
                      ? "bg-destructive-soft text-destructive" 
                      : isLowStock 
                        ? "bg-warn-soft text-warn" 
                        : "bg-done-soft text-done"
                  )}>
                    <PillIcon size={22} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-foreground">
                      {t('stockQuantity')}
                    </p>
                    <p className={cn(
                      "text-lg font-bold truncate",
                      isOutOfStock 
                        ? "text-destructive" 
                        : isLowStock 
                          ? "text-warn" 
                          : "text-done"
                    )}>
                      {medicine.stockQuantity} {medicine.defaultUnit || ''}
                    </p>
                  </div>
                </div>
              </div>

              {/* Attributes Grid */}
              <div className="bg-card border border-border rounded-xl p-4 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      {t('code')}
                    </span>
                    <p className="text-sm font-semibold text-muted-ink bg-surface px-3 py-1.5 rounded-lg border border-border truncate">
                      {medicine.code}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      {t('concentration')}
                    </span>
                    <p className="text-sm font-semibold text-muted-ink bg-surface px-3 py-1.5 rounded-lg border border-border truncate">
                      {medicine.concentration || '—'}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      {t('dosageForm')}
                    </span>
                    <p className="text-sm font-semibold text-muted-ink bg-surface px-3 py-1.5 rounded-lg border border-border truncate">
                      {medicine.dosageForm || '—'}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      {t('defaultUnit')}
                    </span>
                    <p className="text-sm font-semibold text-muted-ink bg-surface px-3 py-1.5 rounded-lg border border-border truncate">
                      {medicine.defaultUnit || '—'}
                    </p>
                  </div>
                </div>

                <div className="border-t border-border pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      {t('registrationNumber')}
                    </span>
                    <p className="text-sm font-medium text-muted-ink bg-surface px-3 py-1.5 rounded-lg border border-border truncate">
                      {medicine.registrationNumber || '—'}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      {t('country')}
                    </span>
                    <p className="text-sm font-medium text-muted-ink bg-surface px-3 py-1.5 rounded-lg border border-border truncate">
                      {medicine.country || '—'}
                    </p>
                  </div>
                </div>

                <div className="border-t border-border pt-4 space-y-3">
                  <div className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      {t('brandName')}
                    </span>
                    <p className="text-sm font-medium text-muted-ink bg-surface px-3 py-2 rounded-lg border border-border leading-normal">
                      {medicine.brandName || '—'}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      {t('manufacturerBrand')}
                    </span>
                    <p className="text-sm font-medium text-muted-ink bg-surface px-3 py-2 rounded-lg border border-border leading-normal">
                      {medicine.manufacturerBrand || '—'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Clinical Instructions */}
          {activeTab === 'clinical' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* Ingredients Card */}
              {medicine.ingredients && medicine.ingredients.trim() ? (
                <div className="border-l-4 border-l-primary bg-surface/50 p-4 rounded-r-xl border border-border space-y-1">
                  <h4 className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <PillIcon size={14} className="text-primary" />
                    {t('ingredients')}
                  </h4>
                  <p className="text-sm text-muted-ink leading-relaxed whitespace-pre-line">
                    {medicine.ingredients}
                  </p>
                </div>
              ) : null}

              {/* Uses Card */}
              {medicine.uses && medicine.uses.trim() ? (
                <div className="border-l-4 border-l-primary bg-surface/50 p-4 rounded-r-xl border border-border space-y-1">
                  <h4 className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <ClipboardTextIcon size={14} className="text-primary" />
                    {t('uses')}
                  </h4>
                  <p className="text-sm text-muted-ink leading-relaxed whitespace-pre-line">
                    {medicine.uses}
                  </p>
                </div>
              ) : null}

              {/* Usage & Dosage Card */}
              {medicine.usage && medicine.usage.trim() ? (
                <div className="border-l-4 border-l-primary bg-surface/50 p-4 rounded-r-xl border border-border space-y-1">
                  <h4 className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <ClockIcon size={14} className="text-primary" />
                    {t('usage')}
                  </h4>
                  <p className="text-sm text-muted-ink leading-relaxed whitespace-pre-line">
                    {medicine.usage}
                  </p>
                </div>
              ) : null}

              {/* Fallback if no clinical data exists */}
              {!medicine.ingredients && !medicine.uses && !medicine.usage && (
                <div className="py-12 text-center rounded-xl bg-surface border border-dashed border-border">
                  <ClipboardTextIcon size={32} className="mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground font-medium">
                    {t('noIndications')}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Safety & Notes */}
          {activeTab === 'safety' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* Warnings Card */}
              {medicine.warnings && medicine.warnings.trim() ? (
                <div className="border-l-4 border-l-destructive bg-destructive-soft p-4 rounded-r-xl border border-border space-y-1">
                  <h4 className="text-xs font-medium text-destructive flex items-center gap-1.5">
                    <WarningIcon size={14} className="text-destructive" />
                    {t('warnings')}
                  </h4>
                  <p className="text-sm text-muted-ink leading-relaxed whitespace-pre-line">
                    {medicine.warnings}
                  </p>
                </div>
              ) : null}

              {/* Side Effects Card */}
              {medicine.sideEffects && medicine.sideEffects.trim() ? (
                <div className="border-l-4 border-l-warn bg-warn-soft p-4 rounded-r-xl border border-border space-y-1">
                  <h4 className="text-xs font-medium text-warn flex items-center gap-1.5">
                    <WarningCircleIcon size={14} className="text-warn" />
                    {t('sideEffects')}
                  </h4>
                  <p className="text-sm text-muted-ink leading-relaxed whitespace-pre-line">
                    {medicine.sideEffects}
                  </p>
                </div>
              ) : null}

              {/* Additional Notes */}
              {medicine.notes && medicine.notes.trim() ? (
                <div className="border-l-4 border-l-input bg-surface/50 p-4 rounded-r-xl border border-border space-y-1">
                  <h4 className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <InfoIcon size={14} className="text-muted-foreground" />
                    {t('notes')}
                  </h4>
                  <p className="text-sm text-muted-ink leading-relaxed whitespace-pre-line">
                    {medicine.notes}
                  </p>
                </div>
              ) : null}

              {/* Fallback if no safety data exists */}
              {!medicine.warnings && !medicine.sideEffects && !medicine.notes && (
                <div className="py-12 text-center rounded-xl bg-surface border border-dashed border-border">
                  <WarningCircleIcon size={32} className="mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground font-medium">
                    {t('noWarnings')}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <DialogFooter className="px-6 py-4 border-t border-border bg-surface shrink-0 flex justify-end">
          <button
            onClick={() => onOpenChange(false)}
            className="px-5 py-2 rounded-xl text-sm font-semibold text-muted-ink border border-border hover:bg-muted hover:text-muted-ink transition-all cursor-pointer bg-card"
          >
            {t('close')}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
