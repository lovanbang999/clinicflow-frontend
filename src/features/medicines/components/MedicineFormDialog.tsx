'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { PlusIcon, PencilSimpleIcon, PillIcon } from '@phosphor-icons/react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { type AdminMedicine, type AdminCreateMedicineDto, type AdminUpdateMedicineDto } from '@/features/medicines/api/admin-medicines';
import { Textarea } from '@/components/ui/textarea';
import { officialText } from '@/features/catalogue/api/translations';
import { useCatalogueTexts } from '@/features/catalogue/hooks/useCatalogueTexts';
import { TranslationFields } from '@/features/catalogue/components/TranslationFields';

interface MedicineForm {
  code: string;
  genericName: string;
  brandName: string;
  concentration: string;
  dosageForm: string;
  defaultUnit: string;
  defaultPrice: string;
  stockQuantity: string;
  registrationNumber: string;
  manufacturerBrand: string;
  country: string;
  imageUrl: string;
  ingredients: string;
  uses: string;
  usage: string;
  sideEffects: string;
  warnings: string;
  notes: string;
  isActive: boolean;
}

const DEFAULT_MEDICINE_FORM: MedicineForm = {
  code: '',
  genericName: '',
  brandName: '',
  concentration: '',
  dosageForm: '',
  defaultUnit: '',
  defaultPrice: '',
  stockQuantity: '0',
  registrationNumber: '',
  manufacturerBrand: '',
  country: '',
  imageUrl: '',
  ingredients: '',
  uses: '',
  usage: '',
  sideEffects: '',
  warnings: '',
  notes: '',
  isActive: true,
};

// Toggle switch
function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none',
        checked ? 'bg-primary' : 'bg-fill-strong',
      )}
    >
      <span
        className={cn(
          'pointer-events-none inline-block size-5 rounded-full bg-card shadow-sm ring-0 transition-transform duration-200',
          checked ? 'translate-x-5' : 'translate-x-0',
        )}
      />
    </button>
  );
}

// Field wrapper
function Field({
  label, htmlFor, required, children, error,
}: {
  label: string; htmlFor?: string; required?: boolean; children: React.ReactNode; error?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={htmlFor} className="text-xs font-medium text-muted-foreground">
        {label}{required && <span className="text-destructive ml-0.5">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive font-medium mt-0.5">{error}</p>}
    </div>
  );
}

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  /** null = Add mode, AdminMedicine = Edit mode */
  medicine: AdminMedicine | null;
  onCreate: (dto: AdminCreateMedicineDto) => Promise<{ id: string } | undefined>;
  onUpdate: (id: string, dto: AdminUpdateMedicineDto) => Promise<{ id: string } | undefined>;
  onSaved: () => void;
};

export function MedicineFormDialog({ open, onOpenChange, medicine, onCreate, onUpdate, onSaved }: Props) {
  const isEdit = medicine !== null;
  const tAdd = useTranslations('adminMedicines.addMedicine');
  const tEdit = useTranslations('adminMedicines.editMedicine');
  const t = isEdit ? tEdit : tAdd;

  const [form, setForm] = useState<MedicineForm>(DEFAULT_MEDICINE_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof MedicineForm, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const texts = useCatalogueTexts('medicine');
  const { load: loadTexts } = texts;

  // Populate form when open / medicine changes
  useEffect(() => {
    if (open) {
      if (medicine) {
        setForm({
          code: medicine.code,
          genericName: medicine.genericName,
          brandName: medicine.brandName ?? '',
          concentration: medicine.concentration ?? '',
          dosageForm: medicine.dosageForm ?? '',
          defaultUnit: medicine.defaultUnit ?? '',
          defaultPrice: String(medicine.defaultPrice),
          stockQuantity: String(medicine.stockQuantity),
          registrationNumber: medicine.registrationNumber ?? '',
          manufacturerBrand: medicine.manufacturerBrand ?? '',
          country: medicine.country ?? '',
          imageUrl: medicine.imageUrl ?? '',
          ingredients: medicine.ingredients ?? '',
          uses: officialText(medicine, 'uses'),
          usage: officialText(medicine, 'usage'),
          sideEffects: officialText(medicine, 'sideEffects'),
          warnings: officialText(medicine, 'warnings'),
          notes: medicine.notes ?? '',
          isActive: medicine.isActive,
        });
      } else {
        setForm(DEFAULT_MEDICINE_FORM);
      }
      loadTexts(medicine);
      setErrors({});
    }
  }, [open, medicine, loadTexts]);

  const set = <K extends keyof MedicineForm>(k: K, v: MedicineForm[K]) => {
    setForm((p) => ({ ...p, [k]: v }));
    setErrors((p) => ({ ...p, [k]: undefined }));
  };

  const validate = () => {
    const e: Partial<Record<keyof MedicineForm, string>> = {};
    if (!form.code.trim()) e.code = t('errors.codeRequired');
    if (!form.genericName.trim()) e.genericName = t('errors.genericNameRequired');

    const price = parseFloat(form.defaultPrice);
    if (isNaN(price) || price < 0) e.defaultPrice = t('errors.defaultPriceInvalid');

    const stock = parseInt(form.stockQuantity, 10);
    if (isNaN(stock) || stock < 0) e.stockQuantity = t('errors.stockQuantityInvalid');

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload: AdminCreateMedicineDto = {
        code: form.code.trim(),
        genericName: form.genericName.trim(),
        brandName: form.brandName.trim() || undefined,
        concentration: form.concentration.trim() || undefined,
        dosageForm: form.dosageForm.trim() || undefined,
        defaultUnit: form.defaultUnit.trim() || undefined,
        defaultPrice: parseFloat(form.defaultPrice),
        stockQuantity: parseInt(form.stockQuantity, 10),
        registrationNumber: form.registrationNumber.trim() || undefined,
        manufacturerBrand: form.manufacturerBrand.trim() || undefined,
        country: form.country.trim() || undefined,
        imageUrl: form.imageUrl.trim() || undefined,
        ingredients: form.ingredients.trim() || undefined,
        uses: form.uses.trim() || undefined,
        usage: form.usage.trim() || undefined,
        sideEffects: form.sideEffects.trim() || undefined,
        warnings: form.warnings.trim() || undefined,
        notes: form.notes.trim() || undefined,
        isActive: form.isActive,
      };

      const saved = isEdit ? await onUpdate(medicine.id, payload) : await onCreate(payload);
      if (!saved) return;
      await texts.save(saved.id);
      onSaved();
      onOpenChange(false);
    } catch {
      // toast already shown by hook
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-2xl p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <div className="flex items-center gap-3 mb-1">
            <div className="size-9 rounded-xl bg-soft text-primary flex items-center justify-center shrink-0">
              {isEdit ? <PencilSimpleIcon size={20} weight="fill" /> : <PlusIcon size={20} />}
            </div>
            <div>
              <DialogTitle>{t('title')}</DialogTitle>
              {!isEdit && <p className="text-xs text-muted-foreground">{tAdd('subtitle')}</p>}
              {isEdit && <p className="text-xs text-muted-foreground">{medicine?.genericName}</p>}
            </div>
          </div>
        </DialogHeader>

        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Medicine Image Section */}
          <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-surface border border-border mb-2">
            <div className="relative size-24 rounded-xl overflow-hidden bg-card border border-border shadow-sm shrink-0 flex items-center justify-center">
              {form.imageUrl ? (
                <Image
                  src={form.imageUrl}
                  alt={form.genericName}
                  fill
                  className="object-contain p-2"
                  unoptimized
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
                  <PillIcon size={28} className="text-muted-foreground" />
                  <span className="text-xs font-bold text-muted-foreground">{tAdd('noImage')}</span>
                </div>
              )}
            </div>
            
            <div className="flex-1 w-full space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="med-image" className="text-xs font-bold text-muted-ink">
                  {t('imageUrl')}
                </Label>
                {form.imageUrl && (
                  <span className="text-xs bg-soft text-primary px-2.5 py-0.5 rounded-full font-bold">
                    {tAdd('hasImage')}
                  </span>
                )}
              </div>
              <Input
                id="med-image"
                placeholder={t('imageUrlPlaceholder')}
                value={form.imageUrl}
                onChange={(e) => set('imageUrl', e.target.value)}
                className="h-10 rounded-xl border-border focus-visible:border-primary bg-card text-xs"
              />
              <p className="text-xs text-muted-foreground leading-normal">
                {tAdd('imageHint')}
              </p>
            </div>
          </div>
          {/* Code + Generic Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label={t('code')} htmlFor="med-code" required error={errors.code}>
              <Input
                id="med-code"
                placeholder={t('codePlaceholder')}
                value={form.code}
                onChange={(e) => set('code', e.target.value)}
                className={cn('h-10 rounded-xl border-border focus-visible:border-primary', errors.code && 'border-destructive')}
                disabled={isEdit} // Do not allow changing the unique medicine code on edit
              />
            </Field>

            <Field label={t('genericName')} htmlFor="med-generic" required error={errors.genericName}>
              <Input
                id="med-generic"
                placeholder={t('genericNamePlaceholder')}
                value={form.genericName}
                onChange={(e) => set('genericName', e.target.value)}
                className={cn('h-10 rounded-xl border-border focus-visible:border-primary', errors.genericName && 'border-destructive')}
              />
            </Field>
          </div>

          {/* Brand Name + Concentration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label={t('brandName')} htmlFor="med-brand">
              <Input
                id="med-brand"
                placeholder={t('brandNamePlaceholder')}
                value={form.brandName}
                onChange={(e) => set('brandName', e.target.value)}
                className="h-10 rounded-xl border-border focus-visible:border-primary"
              />
            </Field>

            <Field label={t('concentration')} htmlFor="med-concentration">
              <Input
                id="med-concentration"
                placeholder={t('concentrationPlaceholder')}
                value={form.concentration}
                onChange={(e) => set('concentration', e.target.value)}
                className="h-10 rounded-xl border-border focus-visible:border-primary"
              />
            </Field>
          </div>

          {/* Dosage Form + Unit */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label={t('dosageForm')} htmlFor="med-dosage">
              <Input
                id="med-dosage"
                placeholder={t('dosageFormPlaceholder')}
                value={form.dosageForm}
                onChange={(e) => set('dosageForm', e.target.value)}
                className="h-10 rounded-xl border-border focus-visible:border-primary"
              />
            </Field>

            <Field label={t('defaultUnit')} htmlFor="med-unit">
              <Input
                id="med-unit"
                placeholder={t('defaultUnitPlaceholder')}
                value={form.defaultUnit}
                onChange={(e) => set('defaultUnit', e.target.value)}
                className="h-10 rounded-xl border-border focus-visible:border-primary"
              />
            </Field>
          </div>

          {/* Price + Stock */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label={t('defaultPrice')} htmlFor="med-price" required error={errors.defaultPrice}>
              <Input
                id="med-price"
                type="number"
                min={0}
                placeholder={t('defaultPricePlaceholder')}
                value={form.defaultPrice}
                onChange={(e) => set('defaultPrice', e.target.value)}
                className={cn('h-10 rounded-xl border-border focus-visible:border-primary', errors.defaultPrice && 'border-destructive')}
              />
            </Field>

            <Field label={t('stockQuantity')} htmlFor="med-stock" required error={errors.stockQuantity}>
              <Input
                id="med-stock"
                type="number"
                min={0}
                placeholder={t('stockQuantityPlaceholder')}
                value={form.stockQuantity}
                onChange={(e) => set('stockQuantity', e.target.value)}
                className={cn('h-10 rounded-xl border-border focus-visible:border-primary', errors.stockQuantity && 'border-destructive')}
              />
            </Field>
          </div>

          {/* Registration Number + Manufacturer + Country */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label={t('registrationNumber')} htmlFor="med-reg">
              <Input
                id="med-reg"
                placeholder={t('registrationNumberPlaceholder')}
                value={form.registrationNumber}
                onChange={(e) => set('registrationNumber', e.target.value)}
                className="h-10 rounded-xl border-border focus-visible:border-primary"
              />
            </Field>

            <Field label={t('manufacturerBrand')} htmlFor="med-manufacturer">
              <Input
                id="med-manufacturer"
                placeholder={t('manufacturerBrandPlaceholder')}
                value={form.manufacturerBrand}
                onChange={(e) => set('manufacturerBrand', e.target.value)}
                className="h-10 rounded-xl border-border focus-visible:border-primary"
              />
            </Field>

            <Field label={t('country')} htmlFor="med-country">
              <Input
                id="med-country"
                placeholder={t('countryPlaceholder')}
                value={form.country}
                onChange={(e) => set('country', e.target.value)}
                className="h-10 rounded-xl border-border focus-visible:border-primary"
              />
            </Field>
          </div>

          {/* Ingredients */}
          <Field label={t('ingredients')} htmlFor="med-ingredients">
            <Textarea
              id="med-ingredients"
              rows={2}
              placeholder={t('ingredientsPlaceholder')}
              value={form.ingredients}
              onChange={(e) => set('ingredients', e.target.value)}
              className="resize-none rounded-xl border-border focus-visible:ring-primary/25"
            />
          </Field>

          {/* Uses */}
          <Field label={t('uses')} htmlFor="med-uses">
            <Textarea
              id="med-uses"
              rows={2}
              placeholder={t('usesPlaceholder')}
              value={form.uses}
              onChange={(e) => set('uses', e.target.value)}
              className="resize-none rounded-xl border-border focus-visible:ring-primary/25"
            />
          </Field>

          {/* Usage Instructions */}
          <Field label={t('usage')} htmlFor="med-usage">
            <Textarea
              id="med-usage"
              rows={2}
              placeholder={t('usagePlaceholder')}
              value={form.usage}
              onChange={(e) => set('usage', e.target.value)}
              className="resize-none rounded-xl border-border focus-visible:ring-primary/25"
            />
          </Field>

          {/* Side Effects */}
          <Field label={t('sideEffects')} htmlFor="med-side">
            <Textarea
              id="med-side"
              rows={2}
              placeholder={t('sideEffectsPlaceholder')}
              value={form.sideEffects}
              onChange={(e) => set('sideEffects', e.target.value)}
              className="resize-none rounded-xl border-border focus-visible:ring-primary/25"
            />
          </Field>

          {/* Warnings */}
          <Field label={t('warnings')} htmlFor="med-warnings">
            <Textarea
              id="med-warnings"
              rows={2}
              placeholder={t('warningsPlaceholder')}
              value={form.warnings}
              onChange={(e) => set('warnings', e.target.value)}
              className="resize-none rounded-xl border-border focus-visible:ring-primary/25"
            />
          </Field>

          <TranslationFields
            texts={texts}
            fields={[
              { name: 'uses', label: t('uses'), isLong: true },
              { name: 'usage', label: t('usage'), isLong: true },
              { name: 'sideEffects', label: t('sideEffects'), isLong: true },
              { name: 'warnings', label: t('warnings'), isLong: true },
            ]}
          />

          {/* Notes */}
          <Field label={t('notes')} htmlFor="med-notes">
            <Textarea
              id="med-notes"
              rows={2}
              placeholder={t('notesPlaceholder')}
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              className="resize-none rounded-xl border-border focus-visible:ring-primary/25"
            />
          </Field>

          {/* Active toggle */}
          <div className="flex items-center justify-between py-3 px-4 bg-surface rounded-xl border border-border">
            <div>
              <p className="text-sm font-semibold text-foreground">{t('status')}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t('statusDesc')}</p>
            </div>
            <Toggle checked={form.isActive} onChange={(v) => set('isActive', v)} />
          </div>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-border">
          <button
            onClick={() => onOpenChange(false)}
            className="px-5 py-2 rounded-xl text-sm font-semibold text-muted-foreground border border-border hover:bg-surface transition-all cursor-pointer bg-card"
          >
            {t('cancel')}
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex items-center gap-2 px-5 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all shadow-sm disabled:opacity-60 cursor-pointer"
          >
            {submitting ? (
              <><span className="size-4 rounded-full border-2 border-card/30 border-t-card animate-spin" />{t('saving')}</>
            ) : (
              <>{t('save')}</>
            )}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
