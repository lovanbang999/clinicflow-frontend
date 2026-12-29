'use client';

import { useState, useEffect } from 'react';
import { PencilSimpleIcon, UserIcon } from '@phosphor-icons/react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { useAdminDoctors } from '@/features/doctors/hooks/useAdminDoctors';
import { BackendUser } from '@/types';
import { ALL_SPECIALTIES } from './types';
import { adminServicesApi, type AdminService } from '@/features/services/api/admin-services';
import { adminRoomsApi, type AdminRoom } from '@/features/rooms/api/admin-rooms';
import { officialText, type WithTranslations } from '@/features/catalogue/api/translations';
import { useCatalogueTexts } from '@/features/catalogue/hooks/useCatalogueTexts';
import { TranslationFields } from '@/features/catalogue/components/TranslationFields';

// Sub-components
function Field({
  label,
  htmlFor,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label
        htmlFor={htmlFor}
        className="text-xs font-medium text-muted-foreground"
      >
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
      </Label>
      {children}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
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

// Form state
interface EditDoctorForm {
  fullName: string;
  email: string;
  phone: string;
  specialty: string;
  qualifications: string;
  yearsOfExperience: string;
  bio: string;
  isActive: boolean;
  consultationFee: string;
  serviceIds: string[];
  roomId: string;
}

// Props
interface EditDoctorDialogProps {
  doctor: BackendUser | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDoctorUpdated?: () => void;
}

// Main component
export function EditDoctorDialog({ doctor, open, onOpenChange, onDoctorUpdated }: EditDoctorDialogProps) {
  const t = useTranslations('adminDoctors.editDoctor');
  const tSpec = useTranslations('adminDoctors.specialties');
  const { updateDoctorProfile } = useAdminDoctors();

  const [allServices, setAllServices] = useState<AdminService[]>([]);
  const [allRooms, setAllRooms] = useState<AdminRoom[]>([]);
  const [form, setForm] = useState<EditDoctorForm>({
    fullName: '',
    email: '',
    phone: '',
    specialty: '',
    qualifications: '',
    yearsOfExperience: '',
    bio: '',
    isActive: true,
    consultationFee: '0',
    serviceIds: [],
    roomId: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof EditDoctorForm, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const texts = useCatalogueTexts('doctor');
  const { load: loadTexts } = texts;

  // Fetch services and rooms when open
  useEffect(() => {
    if (open) {
      adminServicesApi.getServices({ limit: 200, isActive: true }).then((res) => {
        setAllServices(res.services || []);
      });
      adminRoomsApi.getActiveRooms().then((rooms) => {
        setAllRooms(rooms || []);
      });
    }
  }, [open]);

  // Populate form when doctor changes
  useEffect(() => {
    if (doctor && open) {
      const profile = doctor.doctorProfile;
      const currentServiceIds = profile?.services?.map((ds) => ds.service.id) || [];
      setForm({
        fullName: doctor.fullName || '',
        email: doctor.email || '',
        phone: doctor.phone || '',
        specialty: profile?.specialties?.[0] || '',
        qualifications: profile?.qualifications?.join(', ') || '',
        yearsOfExperience: profile?.yearsOfExperience != null ? String(profile.yearsOfExperience) : '',
        bio: profile ? officialText(profile, 'bio') : '',
        isActive: doctor.isActive,
        consultationFee: profile?.consultationFee != null ? String(profile.consultationFee) : '0',
        serviceIds: currentServiceIds,
        roomId: profile?.roomId || '',
      });
      loadTexts(profile as Partial<WithTranslations> | undefined);
      setErrors({});
    }
  }, [doctor, open, loadTexts]);

  const set = <K extends keyof EditDoctorForm>(key: K, value: EditDoctorForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof EditDoctorForm, string>> = {};
    if (!form.fullName.trim()) newErrors.fullName = t('errors.nameRequired');
    if (!form.email.trim()) {
      newErrors.email = t('errors.emailRequired');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = t('errors.emailInvalid');
    }
    if (!form.specialty) newErrors.specialty = t('errors.specialtyRequired');
    if (form.yearsOfExperience) {
      const val = parseInt(form.yearsOfExperience, 10);
      if (isNaN(val) || val < 0 || val > 60) newErrors.yearsOfExperience = t('errors.experienceInvalid');
    }
    if (form.consultationFee) {
      const val = parseFloat(form.consultationFee);
      if (isNaN(val) || val < 0) newErrors.consultationFee = t('errors.feeInvalid');
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate() || !doctor) return;
    setIsSubmitting(true);
    try {
      const qualsList = form.qualifications
        .split(',')
        .map((q) => q.trim())
        .filter(Boolean);

      await updateDoctorProfile(
        doctor.id,
        {
          specialties: [form.specialty],
          qualifications: qualsList.length > 0 ? qualsList : undefined,
          yearsOfExperience: form.yearsOfExperience ? parseInt(form.yearsOfExperience, 10) : undefined,
          bio: form.bio || undefined,
          consultationFee: form.consultationFee ? parseFloat(form.consultationFee) : 0,
          serviceIds: form.serviceIds,
          roomId: form.roomId || null,
        },
        {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone || undefined,
          isActive: form.isActive,
        },
      );
      await texts.save(doctor.id);

      onDoctorUpdated?.();
      onOpenChange(false);
    } catch {
      // toast handled in hook
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-xl p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <div className="flex items-center gap-3 mb-1">
            <div className="size-9 rounded-xl bg-soft text-primary flex items-center justify-center shrink-0">
              <PencilSimpleIcon size={20} weight="fill" />
            </div>
            <DialogTitle>{t('title')}</DialogTitle>
          </div>
          {doctor && (
            <p className="text-xs text-muted-foreground ml-12">{doctor.fullName}</p>
          )}
        </DialogHeader>

        {/* Form body */}
        <div className="px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">

          {/* Section: Account */}
          <div className="space-y-3">
            <p className="text-xs font-medium text-primary">{t('sectionAccount')}</p>

            {/* Full Name */}
            <Field label={t('fullName')} htmlFor="edit-doctor-fullname" required>
              <Input
                id="edit-doctor-fullname"
                placeholder={t('fullNamePlaceholder')}
                value={form.fullName}
                onChange={(e) => set('fullName', e.target.value)}
                className={cn(
                  'h-10 rounded-xl border-border focus-visible:border-primary focus-visible:ring-primary/25',
                  errors.fullName && 'border-destructive focus-visible:border-destructive',
                )}
              />
              {errors.fullName && <p className="text-xs text-destructive mt-0.5">{errors.fullName}</p>}
            </Field>

            {/* Email + Phone */}
            <div className="grid grid-cols-2 gap-4">
              <Field label={t('email')} htmlFor="edit-doctor-email" required>
                <Input
                  id="edit-doctor-email"
                  type="email"
                  placeholder={t('emailPlaceholder')}
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  className={cn(
                    'h-10 rounded-xl border-border focus-visible:border-primary focus-visible:ring-primary/25',
                    errors.email && 'border-destructive focus-visible:border-destructive',
                  )}
                />
                {errors.email && <p className="text-xs text-destructive mt-0.5">{errors.email}</p>}
              </Field>

              <Field label={t('phone')} htmlFor="edit-doctor-phone">
                <Input
                  id="edit-doctor-phone"
                  type="tel"
                  placeholder={t('phonePlaceholder')}
                  value={form.phone}
                  onChange={(e) => set('phone', e.target.value)}
                  className="h-10 rounded-xl border-border focus-visible:border-primary focus-visible:ring-primary/25"
                />
              </Field>
            </div>
          </div>

          <div className="border-t border-border" />

          {/* Section: Profile */}
          <div className="space-y-3">
            <p className="text-xs font-medium text-primary">{t('sectionProfile')}</p>

            {/* Specialty + Experience */}
            <div className="grid grid-cols-2 gap-4">
              <Field label={t('specialty')} htmlFor="edit-doctor-specialty" required>
                <Select value={form.specialty} onValueChange={(v) => set('specialty', v)}>
                  <SelectTrigger
                    id="edit-doctor-specialty"
                    className={cn(
                      'w-full h-10 rounded-xl border-border',
                      errors.specialty && 'border-destructive',
                    )}
                  >
                    <SelectValue placeholder={t('specialtyPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {ALL_SPECIALTIES.map((sp) => (
                      <SelectItem key={sp} value={sp}>
                        {tSpec(sp)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.specialty && <p className="text-xs text-destructive mt-0.5">{errors.specialty}</p>}
              </Field>

              <Field label={t('experience')} htmlFor="edit-doctor-experience">
                <Input
                  id="edit-doctor-experience"
                  type="number"
                  min={0}
                  max={60}
                  placeholder={t('experiencePlaceholder')}
                  value={form.yearsOfExperience}
                  onChange={(e) => set('yearsOfExperience', e.target.value)}
                  className={cn(
                    'h-10 rounded-xl border-border focus-visible:border-primary focus-visible:ring-primary/25',
                    errors.yearsOfExperience && 'border-destructive',
                  )}
                />
                {errors.yearsOfExperience && (
                  <p className="text-xs text-destructive mt-0.5">{errors.yearsOfExperience}</p>
                )}
              </Field>

              <Field label={t('consultationFee')} htmlFor="edit-doctor-fee">
                <div className="relative">
                  <Input
                    id="edit-doctor-fee"
                    type="number"
                    min={0}
                    placeholder={t('feePlaceholder')}
                    value={form.consultationFee}
                    onChange={(e) => set('consultationFee', e.target.value)}
                    className={cn(
                      'h-10 rounded-xl border-border focus-visible:border-primary focus-visible:ring-primary/25 pr-12',
                      errors.consultationFee && 'border-destructive',
                    )}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                    {t('currency')}
                  </div>
                </div>
                {errors.consultationFee && (
                  <p className="text-xs text-destructive mt-0.5">{errors.consultationFee}</p>
                )}
              </Field>

              <Field label={t('clinicRoom')} htmlFor="edit-doctor-room">
                <Select value={form.roomId || 'none'} onValueChange={(v) => set('roomId', v)}>
                  <SelectTrigger
                    id="edit-doctor-room"
                    className="w-full h-10 rounded-xl border-border"
                  >
                    <SelectValue placeholder={t('roomPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t('noRoom')}</SelectItem>
                    {allRooms.map((room) => (
                      <SelectItem key={room.id} value={room.id}>
                        {room.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            {/* Qualifications */}
            <Field label={t('qualifications')} htmlFor="edit-doctor-qualifications">
              <Input
                id="edit-doctor-qualifications"
                placeholder={t('qualificationsPlaceholder')}
                value={form.qualifications}
                onChange={(e) => set('qualifications', e.target.value)}
                className="h-10 rounded-xl border-border focus-visible:border-primary focus-visible:ring-primary/25"
              />
              <p className="text-xs text-muted-foreground">{t('qualificationsHint')}</p>
            </Field>

            {/* Assigned Services */}
            <Field label={t('services')} htmlFor="edit-doctor-services">
              <div className="grid grid-cols-2 gap-3 border border-border rounded-xl p-4 max-h-40 overflow-y-auto bg-surface">
                {allServices.length === 0 ? (
                  <p className="text-xs text-muted-foreground col-span-2">{t('servicesPlaceholder')}</p>
                ) : (
                  allServices.map((svc) => (
                    <label key={svc.id} className="flex items-center gap-2 text-xs text-muted-ink font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.serviceIds.includes(svc.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            set('serviceIds', [...form.serviceIds, svc.id]);
                          } else {
                            set('serviceIds', form.serviceIds.filter((id) => id !== svc.id));
                          }
                        }}
                        className="rounded border-border text-primary focus:ring-primary/25"
                      />
                      {svc.name}
                    </label>
                  ))
                )}
              </div>
            </Field>

            {/* Bio */}
            <Field label={t('bio')} htmlFor="edit-doctor-bio">
              <textarea
                id="edit-doctor-bio"
                rows={3}
                placeholder={t('bioPlaceholder')}
                value={form.bio}
                onChange={(e) => set('bio', e.target.value)}
                className="w-full resize-none rounded-xl border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition"
              />
            </Field>
            <TranslationFields texts={texts} fields={[{ name: 'bio', label: t('bio'), isLong: true }]} />
          </div>

          <div className="border-t border-border" />

          {/* Account Status */}
          <div className="flex items-center justify-between py-3 px-4 bg-surface rounded-xl border border-border">
            <div>
              <p className="text-sm font-semibold text-foreground">{t('status')}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t('statusDesc')}</p>
            </div>
            <div className="flex items-center gap-3">
              <Toggle checked={form.isActive} onChange={(v) => set('isActive', v)} />
              <span
                className={cn(
                  'text-xs font-medium',
                  form.isActive ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                {form.isActive ? t('statusActive') : t('statusInactive')}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <DialogFooter className="px-6 py-4 border-t border-border">
          <button
            onClick={handleCancel}
            className="px-5 py-2 rounded-xl text-sm font-semibold text-muted-foreground border border-border hover:bg-surface transition-all cursor-pointer"
          >
            {t('cancel')}
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-5 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <span className="size-4 rounded-full border-2 border-card/30 border-t-card animate-spin" />
                {t('saving')}
              </>
            ) : (
              <>
                <UserIcon size={16} weight="fill" />
                {t('save')}
              </>
            )}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
