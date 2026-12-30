'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AllergyBadge } from '@/components/clinic/PatientBanner';
import { useErrorText } from '@/hooks/useErrorText';
import {
  visitsApi,
  type PatientAllergies,
  type SaveAllergiesDto,
} from '@/features/visits/api/visits';

/** "Never asked" is not "none": a record with medicines cannot be signed before this is answered. */
export function AllergyQuestion({ patientId }: { patientId: string }) {
  const t = useTranslations('emr.visit.allergy');
  const { errorText } = useErrorText();
  const [answer, setAnswer] = useState<PatientAllergies | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [substances, setSubstances] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    visitsApi
      .allergies(patientId)
      .then((found) => isCurrent && setAnswer(found))
      .catch((error) => isCurrent && toast.error(errorText(error)));
    return () => {
      isCurrent = false;
    };
  }, [patientId, errorText]);

  if (!answer) return null;

  const known = answer.allergyList.map((a) => a.substance);
  const isAsked = answer.allergyStatus !== 'UNKNOWN';

  const save = async (dto: SaveAllergiesDto) => {
    try {
      setIsSaving(true);
      setAnswer(await visitsApi.saveAllergies(patientId, dto));
      setIsEditing(false);
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setIsSaving(false);
    }
  };

  const saveKnown = () => {
    const names = [...new Set(substances.split(',').map((s) => s.trim()).filter(Boolean))];
    const reactions = new Map(answer.allergyList.map((a) => [a.substance, a.reaction]));
    void save({
      status: 'KNOWN',
      items: names.map((substance) => ({
        substance,
        reaction: reactions.get(substance) ?? undefined,
      })),
    });
  };

  const startEditing = () => {
    setSubstances(known.join(', '));
    setIsEditing(true);
  };

  const noneButton = (
    <Button
      size="sm"
      variant="outline"
      onClick={() => save({ status: 'NONE' })}
      disabled={isSaving}
    >
      {t('none')}
    </Button>
  );

  if (isEditing) {
    return (
      <div className="space-y-2">
        <Input
          autoFocus
          aria-label={t('substances')}
          placeholder={t('substances')}
          value={substances}
          onChange={(e) => setSubstances(e.target.value)}
          disabled={isSaving}
        />
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={saveKnown} disabled={isSaving || !substances.trim()}>
            {t('save')}
          </Button>
          {known.length > 0 && noneButton}
          <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)} disabled={isSaving}>
            {t('cancel')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <AllergyBadge allergies={isAsked ? known : null} />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={startEditing} disabled={isSaving}>
          {t(isAsked ? 'change' : 'yes')}
        </Button>
        {!isAsked && noneButton}
      </div>
    </div>
  );
}
