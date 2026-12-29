'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PlusIcon, TrashIcon, CircleNotchIcon, UserPlusIcon } from '@phosphor-icons/react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { AdminCreatePatientDto } from '@/types';
import { useErrorText } from '@/hooks/useErrorText';

type PatientAddModalProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: AdminCreatePatientDto) => Promise<void>;
};

export function PatientAddModal({ open, onClose, onSubmit }: PatientAddModalProps) {
  const t = useTranslations('adminPatients.addPatientModal');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const { fieldErrors } = useErrorText();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    fullName: '',
    dateOfBirth: '',
    gender: '',
    phone: '',
    email: '',
    address: '',
    bloodType: '',
    medicalNotes: '',
    insuranceProvider: '',
    insuranceNumber: '',
    insuranceExpiry: '',
  });

  const [createAppAccount, setCreateAppAccount] = useState(false);

  const [allergies, setAllergies] = useState<string[]>([]);
  const [chronicConditions, setChronicConditions] = useState<string[]>([]);
  
  const [allergyInput, setAllergyInput] = useState('');
  const [conditionInput, setConditionInput] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    // clearing specific error when typing
    if (errors[e.target.name]) {
      setErrors(prev => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const handleAddAllergy = () => {
    if (allergyInput.trim()) {
      setAllergies(prev => [...prev, allergyInput.trim()]);
      setAllergyInput('');
    }
  };

  const handleAddCondition = () => {
    if (conditionInput.trim()) {
      setChronicConditions(prev => [...prev, conditionInput.trim()]);
      setConditionInput('');
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrors({});
    
    // Quick validate
    const newErrors: Record<string, string> = {};
    if (!formData.fullName.trim()) newErrors.fullName = t('errors.nameRequired');
    if (!formData.dateOfBirth.trim()) newErrors.dateOfBirth = t('errors.dobRequired');
    if (!formData.gender.trim()) newErrors.gender = t('errors.genderRequired');
    if (!formData.phone.trim()) newErrors.phone = t('errors.phoneRequired');
    if (createAppAccount && !formData.email.trim()) {
      newErrors.email = t('errors.emailRequired');
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    
    try {
      const payload: AdminCreatePatientDto = {
        fullName: formData.fullName,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender as 'MALE' | 'FEMALE' | 'OTHER',
        phone: formData.phone,
        email: formData.email || `patient_${new Date().getTime()}@example.com`,
        address: formData.address,
        allergies: allergies.length > 0 ? allergies.join(', ') : undefined,
        chronicConditions: chronicConditions.length > 0 ? chronicConditions.join(', ') : undefined,
        familyHistory: formData.medicalNotes,
        insuranceProvider: formData.insuranceProvider,
        insuranceNumber: formData.insuranceNumber,
        insuranceExpiry: formData.insuranceExpiry,
        createAppAccount,
      };
      
      await onSubmit(payload);
      
      // Reset after success
      setFormData({
        fullName: '',
        dateOfBirth: '',
        gender: '',
        phone: '',
        email: '',
        address: '',
        bloodType: '',
        medicalNotes: '',
        insuranceProvider: '',
        insuranceNumber: '',
        insuranceExpiry: '',
      });
      setAllergies([]);
      setChronicConditions([]);
      setCreateAppAccount(false);
      onClose();
    } catch (err) {
      setErrors((current) => ({ ...current, ...fieldErrors(err) }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="w-full max-w-2xl p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border bg-card">
          <div className="flex items-center gap-3 mb-1">
            <div className="size-9 rounded-xl bg-soft text-primary flex items-center justify-center shrink-0">
              <UserPlusIcon size={20} weight="fill" />
            </div>
            <DialogTitle className="text-lg font-bold text-foreground">{t('title')}</DialogTitle>
          </div>
          <p className="text-xs text-muted-foreground ml-12">{t('subtitle')}</p>
        </DialogHeader>

        {/* Form body */}
        <div className="px-6 py-5 max-h-[70vh] overflow-y-auto">
          <form id="add-patient-form" onSubmit={handleSubmit} className="space-y-8">
            
            {/* Section 1: Basic Info */}
            <section>
              <h4 className="flex items-center gap-2 font-bold text-sm text-foreground mb-4 uppercase tracking-wider">
                <span className="flex items-center justify-center size-5 rounded-full bg-soft text-primary text-xs">1</span>
                {t('sectionBasic')}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="block text-xs font-bold text-muted-ink mb-1">{t('fullName')}</label>
                  <input
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full text-sm px-3 py-2 rounded-xl border border-border bg-card focus:ring-2 focus:ring-primary outline-none transition-all"
                    placeholder={t('fullNamePlaceholder')}
                  />
                  {errors.fullName && <p className="text-destructive text-xs mt-1">{errors.fullName}</p>}
                </div>
                <div className="form-group">
                  <label className="block text-xs font-bold text-muted-ink mb-1">{t('dob')}</label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    className="w-full text-sm px-3 py-2 rounded-xl border border-border bg-card focus:ring-2 focus:ring-primary outline-none transition-all"
                  />
                  {errors.dateOfBirth && <p className="text-destructive text-xs mt-1">{errors.dateOfBirth}</p>}
                </div>
                <div className="form-group">
                  <label className="block text-xs font-bold text-muted-ink mb-1">{t('gender')}</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full text-sm px-3 py-2 rounded-xl border border-border bg-card focus:ring-2 focus:ring-primary outline-none transition-all"
                  >
                    <option value="">{t('genderPlaceholder')}</option>
                    <option value="MALE">{t('table.genders.MALE')}</option>
                    <option value="FEMALE">{t('table.genders.FEMALE')}</option>
                    <option value="OTHER">{t('table.genders.OTHER')}</option>
                  </select>
                  {errors.gender && <p className="text-destructive text-xs mt-1">{errors.gender}</p>}
                </div>
                <div className="form-group">
                  <label className="block text-xs font-bold text-muted-ink mb-1">{t('phone')}</label>
                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full text-sm px-3 py-2 rounded-xl border border-border bg-card focus:ring-2 focus:ring-primary outline-none transition-all"
                    placeholder={t('phonePlaceholder')}
                  />
                  {errors.phone && <p className="text-destructive text-xs mt-1">{errors.phone}</p>}
                </div>
                <div className="form-group">
                  <label className="block text-xs font-bold text-muted-ink mb-1">
                    {t('email')} {createAppAccount && <span className="text-destructive">*</span>}
                  </label>
                  <input
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={cn(
                      "w-full text-sm px-3 py-2 rounded-xl border border-border bg-card focus:ring-2 focus:ring-primary outline-none transition-all ",
                      errors.email && "border-destructive focus:ring-destructive"
                    )}
                    placeholder={t('emailPlaceholder')}
                  />
                  {errors.email && <p className="text-destructive text-xs mt-1">{errors.email}</p>}
                </div>
                <div className="form-group md:col-span-2">
                  <label className="block text-xs font-bold text-muted-ink mb-1">{t('address')}</label>
                  <input
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full text-sm px-3 py-2 rounded-xl border border-border bg-card focus:ring-2 focus:ring-primary outline-none transition-all"
                    placeholder={t('addressPlaceholder')}
                  />
                </div>
              </div>
            </section>

            <div className="h-px bg-muted w-full" />

            {/* Section 2: Medical Info */}
            <section>
              <h4 className="flex items-center gap-2 font-bold text-sm text-foreground mb-4 uppercase tracking-wider">
                <span className="flex items-center justify-center size-5 rounded-full bg-done-soft text-done text-xs">2</span>
                {t('sectionMedical')}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group md:col-span-2 md:w-1/2 md:pr-2">
                  <label className="block text-xs font-bold text-muted-ink mb-1">{t('bloodType')}</label>
                  <select
                    name="bloodType"
                    value={formData.bloodType}
                    onChange={handleChange}
                    className="w-full text-sm px-3 py-2 rounded-xl border border-border bg-card focus:ring-2 focus:ring-primary outline-none transition-all"
                  >
                    <option value="">{t('bloodTypePlaceholder')}</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="unknown">{t('unknown')}</option>
                  </select>
                </div>
                
                <div className="form-group md:col-span-2">
                  <label className="block text-xs font-bold text-muted-ink mb-1">{t('allergies')}</label>
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {allergies.map((allergy, i) => (
                        <span key={i} className="flex items-center gap-1 bg-destructive-soft text-destructive border border-destructive/25 px-2 py-1 rounded-lg text-xs font-semibold">
                          {allergy}
                          <TrashIcon 
                            className="cursor-pointer hover:text-destructive"
                            onClick={() => setAllergies(prev => prev.filter((_, idx) => idx !== i))}
                          />
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={allergyInput}
                        onChange={e => setAllergyInput(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddAllergy();
                          }
                        }}
                        className="flex-1 text-sm px-3 py-2 rounded-xl border border-border bg-card outline-none"
                        placeholder={t('addAllergy')}
                      />
                      <button
                        type="button"
                        onClick={handleAddAllergy}
                        className="px-4 py-2 bg-muted text-muted-ink rounded-xl text-xs font-bold hover:bg-fill-strong transition cursor-pointer flex items-center gap-1"
                      >
                         <PlusIcon size={14} /> {t('addAllergy').replace('+', '')}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="form-group md:col-span-2">
                  <label className="block text-xs font-bold text-muted-ink mb-1">{t('chronicConditions')}</label>
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {chronicConditions.map((cond, i) => (
                        <span key={i} className="flex items-center gap-1 bg-warn-soft text-warn border border-warn/25 px-2 py-1 rounded-lg text-xs font-semibold">
                          {cond}
                          <TrashIcon 
                            className="cursor-pointer hover:text-warn"
                            onClick={() => setChronicConditions(prev => prev.filter((_, idx) => idx !== i))}
                          />
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={conditionInput}
                        onChange={e => setConditionInput(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCondition();
                          }
                        }}
                        className="flex-1 text-sm px-3 py-2 rounded-xl border border-border bg-card outline-none"
                        placeholder={t('addCondition')}
                      />
                      <button
                        type="button"
                        onClick={handleAddCondition}
                        className="px-4 py-2 bg-muted text-muted-ink rounded-xl text-xs font-bold hover:bg-fill-strong transition cursor-pointer flex items-center gap-1"
                      >
                        <PlusIcon size={14} /> {t('addCondition').replace('+', '')}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="form-group md:col-span-2">
                  <label className="block text-xs font-bold text-muted-ink mb-1">{t('medicalNotes')}</label>
                  <textarea
                    name="medicalNotes"
                    value={formData.medicalNotes}
                    onChange={handleChange}
                    className="w-full text-sm px-3 py-2 rounded-xl border border-border bg-card focus:ring-2 focus:ring-primary outline-none transition-all min-h-[80px]"
                    placeholder={t('medicalNotesPlaceholder')}
                  />
                </div>
              </div>
            </section>

            <div className="h-px bg-muted w-full" />

            <section className="bg-soft p-4 rounded-xl border border-primary/25">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={createAppAccount}
                  onChange={(e) => setCreateAppAccount(e.target.checked)}
                  className="mt-1 size-4 shrink-0 rounded text-primary focus:ring-primary border-input"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-foreground">
                    {t('createAppAccountCheckbox')}
                  </span>
                  <span className="text-xs text-muted-foreground mt-0.5">
                    {t('createAppAccountDesc')}
                  </span>
                </div>
              </label>
            </section>
          </form>
        </div>

        {/* Footer Actions */}
        <DialogFooter className="px-6 py-4 border-t border-border bg-surface flex justify-end gap-3 rounded-b-lg">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-bold text-muted-ink hover:bg-fill-strong rounded-xl transition cursor-pointer border border-border"
          >
            {t('cancel')}
          </button>
          <button
            type="button"
            onClick={(e) => handleSubmit(e as unknown as React.FormEvent)}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-bold text-primary-foreground bg-primary hover:bg-primary/90 rounded-xl transition shadow flex items-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <CircleNotchIcon className="animate-spin" size={16} />
                {t('saving')}
              </>
            ) : (
              t('save')
            )}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
