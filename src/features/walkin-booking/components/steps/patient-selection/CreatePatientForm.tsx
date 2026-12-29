'use client';

import { useTranslations } from 'next-intl';
import { useWalkinBooking } from '@/features/walkin-booking/components/WalkinBookingContext';
import { usePermissions } from '@/lib/auth/usePermissions';

export function CreatePatientForm() {
  const t = useTranslations('receptionistWalkinBooking.patient');
  const canEditHealth = usePermissions()('patient.health.edit');
  const {
    newPatient,
    setNewPatient,
    handleCreatePatient,
    isCreatingPatient,
    setShowCreateForm
  } = useWalkinBooking();

  return (
    <form onSubmit={handleCreatePatient} className="bg-card border border-border rounded-2xl p-6 shadow-xl mt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
        <div>
          <h4 className="font-bold text-foreground text-[17px]">{t('createProfileTitle')}</h4>
          <p className="text-xs text-muted-foreground font-medium mt-0.5">{t('desc')}</p>
        </div>
        <button 
          type="button" 
          onClick={() => setShowCreateForm(false)} 
          className="text-muted-foreground hover:text-muted-ink text-sm font-bold px-3 py-1.5 rounded-lg cursor-pointer hover:bg-muted transition-colors"
        >
          {t('cancelBtn')}
        </button>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-xs font-medium text-muted-ink mb-2">{t('accountLevelInfo')} <span className="text-destructive">*</span></label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setNewPatient({ ...newPatient, isGuest: false })}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 text-center transition-all cursor-pointer ${!newPatient.isGuest ? 'border-primary bg-soft text-primary shadow-md ' : 'border-border bg-surface text-muted-foreground hover:border-border hover:bg-muted'}`}
            >
              <span className="text-xs font-bold">{t('accountTypeFull')}</span>
            </button>
            <button
              type="button"
              onClick={() => setNewPatient({ ...newPatient, isGuest: true })}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 text-center transition-all cursor-pointer ${newPatient.isGuest ? 'border-warn bg-warn-soft text-warn shadow-md ' : 'border-border bg-surface text-muted-foreground hover:border-border hover:bg-muted'}`}
            >
              <span className="text-xs font-bold">{t('accountTypeGuest')}</span>
            </button>
          </div>
          <div className="mt-3 bg-surface p-3 rounded-xl border border-border">
            <p className="text-xs text-muted-foreground leading-relaxed italic font-medium">
              {!newPatient.isGuest ? t('accountTypeFullDesc') : t('accountTypeGuestDesc')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-5">
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-medium text-muted-ink mb-1.5">{t('fullNameLabel')} <span className="text-destructive">*</span></label>
            <input required type="text" value={newPatient.fullName} onChange={(e) => setNewPatient({ ...newPatient, fullName: e.target.value })} className="w-full h-11 px-4 bg-surface border border-border rounded-xl text-sm font-medium focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/25 transition-all" placeholder={t('fullNamePlaceholder')} />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-medium text-muted-ink mb-1.5">{t('phoneLabel')} <span className="text-destructive">*</span></label>
            <input required type="text" value={newPatient.phone} onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })} className="w-full h-11 px-4 bg-surface border border-border rounded-xl text-sm font-medium focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/25 transition-all" placeholder={t('phonePlaceholder')} />
          </div>

          {!newPatient.isGuest && (
            <div className="col-span-2 animate-in fade-in slide-in-from-left-2 duration-300">
              <label className="block text-xs font-medium text-muted-ink mb-1.5">{t('emailLabel')} <span className="text-destructive">*</span></label>
              <input required={!newPatient.isGuest} type="email" value={newPatient.email} onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })} className="w-full h-11 px-4 bg-soft border border-primary/25 rounded-xl text-sm font-semibold focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/25 transition-all" placeholder={t('emailPlaceholder')} />
              <p className="text-xs text-primary mt-1 font-bold italic">* {t('accountTypeFullDesc').split('.')[0]}.</p>
            </div>
          )}

          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-medium text-muted-ink mb-1.5">{t('dobLabel')}</label>
            <input type="date" value={newPatient.dateOfBirth} onChange={(e) => setNewPatient({ ...newPatient, dateOfBirth: e.target.value })} className="w-full h-11 px-4 bg-surface border border-border rounded-xl text-sm font-medium focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/25 transition-all" />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-medium text-muted-ink mb-1.5">{t('genderLabel')}</label>
            <select value={newPatient.gender} onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value as 'MALE' | 'FEMALE' | 'OTHER' })} className="w-full h-11 px-4 bg-surface border border-border rounded-xl text-sm font-medium focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/25 transition-all appearance-none cursor-pointer">
              <option value="MALE">{t('genderMale')}</option>
              <option value="FEMALE">{t('genderFemale')}</option>
              <option value="OTHER">{t('genderOther')}</option>
            </select>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-medium text-muted-ink mb-1.5">{t('nationalIdLabel')}</label>
            <input type="text" value={newPatient.nationalId} onChange={(e) => setNewPatient({ ...newPatient, nationalId: e.target.value })} className="w-full h-11 px-4 bg-surface border border-border rounded-xl text-sm font-medium focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/25 transition-all" placeholder={t('nationalIdPlaceholder')} />
          </div>
          {canEditHealth && (
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-medium text-muted-ink mb-1.5">{t('bloodTypeLabel')}</label>
            <select value={newPatient.bloodType} onChange={(e) => setNewPatient({ ...newPatient, bloodType: e.target.value })} className="w-full h-11 px-4 bg-surface border border-border rounded-xl text-sm font-medium focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/25 transition-all appearance-none cursor-pointer">
              <option value="">{t('bloodTypeUnknown')}</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
            </select>
          </div>
          )}

          <div className="col-span-2">
            <label className="block text-xs font-medium text-muted-ink mb-1.5">{t('addressLabel')}</label>
            <input type="text" value={newPatient.address} onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })} className="w-full h-11 px-4 bg-surface border border-border rounded-xl text-sm font-medium focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/25 transition-all" placeholder={t('addressPlaceholder')} />
          </div>
        </div>

        <button 
          type="submit" 
          disabled={isCreatingPatient || !newPatient.fullName || !newPatient.phone || (!newPatient.isGuest && !newPatient.email)} 
          className="w-full mt-2 h-12 bg-primary text-primary-foreground rounded-xl text-[15px] font-bold hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center justify-center cursor-pointer shadow-lg active:scale-[0.99]"
        >
          {isCreatingPatient ? t('submitCreating') : t('submitBtn')}
        </button>
      </div>
    </form>
  );
}
