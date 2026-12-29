'use client';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ALL_SPECIALTIES } from '@/features/doctors/components/admin/types';
import { FloppyDiskIcon, XIcon, PlusIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';

interface ProfessionalTabProps {
  specialties: string[];
  toggleSpecialty: (sp: string) => void;
  yearsOfExperience: string;
  setYearsOfExperience: (val: string) => void;
  qualifications: string[];
  removeQualification: (idx: number) => void;
  newQual: string;
  setNewQual: (val: string) => void;
  addQualification: () => void;
  bio: string;
  setBio: (val: string) => void;
  onSave: () => void;
  saveProfileLoading: boolean;
}

export function ProfessionalTab({
  specialties,
  toggleSpecialty,
  yearsOfExperience,
  setYearsOfExperience,
  qualifications,
  removeQualification,
  newQual,
  setNewQual,
  addQualification,
  bio,
  setBio,
  onSave,
  saveProfileLoading,
}: ProfessionalTabProps) {
  const specialtyName = useSpecialtyName();
  const tIcon = useTranslations('ui.iconButtons');
  const t = useTranslations('doctorSettings.professional');

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-6 space-y-5">
      <h2 className="text-sm font-bold text-muted-ink uppercase tracking-wider">{t('title')}</h2>

      {/* Specialties */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground mb-2 block">{t('specialties')}</label>
        <div className="flex flex-wrap gap-2">
          {ALL_SPECIALTIES.map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => toggleSpecialty(sp)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                specialties.includes(sp)
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-muted-ink border-border hover:border-primary hover:text-primary'
              }`}
            >
              {specialtyName(sp)}
            </button>
          ))}
        </div>
      </div>

      {/* Years of Experience */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">{t('experience')}</label>
        <Input
          type="number"
          min={0}
          max={60}
          value={yearsOfExperience}
          onChange={(e) => setYearsOfExperience(e.target.value)}
          placeholder={t('experiencePlaceholder')}
          className="h-10 rounded-xl w-40"
        />
      </div>

      {/* Qualifications */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground mb-2 block">{t('qualifications')}</label>
        <div className="space-y-2 mb-3">
          {qualifications.map((q, idx) => (
            <div key={idx} className="flex items-center gap-2 bg-surface rounded-xl px-3 py-2">
              <span className="text-sm text-muted-ink flex-1">{q}</span>
              <button aria-label={tIcon('close')} onClick={() => removeQualification(idx)} className="text-muted-foreground hover:text-destructive cursor-pointer">
                <XIcon size={14} />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={newQual}
            onChange={(e) => setNewQual(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addQualification()}
            placeholder={t('qualificationsPlaceholder')}
            className="h-9 rounded-xl text-sm flex-1"
          />
          <Button
            size="sm"
            onClick={addQualification}
            className="h-9 bg-muted text-muted-ink hover:bg-fill-strong cursor-pointer gap-1"
          >
            <PlusIcon size={14} />
            {t('addQualification')}
          </Button>
        </div>
      </div>

      {/* Bio */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">{t('bio')}</label>
        <textarea
          rows={4}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder={t('bioPlaceholder')}
          className="w-full resize-none rounded-xl border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition"
        />
      </div>

      <div className="flex justify-end">
        <Button
          onClick={onSave}
          disabled={saveProfileLoading}
          className="bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer gap-2 rounded-xl"
        >
          <FloppyDiskIcon size={16} />
          {saveProfileLoading ? t('saving') : t('saveBtn')}
        </Button>
      </div>
    </div>
  );
}
