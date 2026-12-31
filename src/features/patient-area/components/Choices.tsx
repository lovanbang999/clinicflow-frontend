'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PlusIcon } from '@phosphor-icons/react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import type { BookableDoctor, FamilyMember } from '../api/types';
import { useFamilyLine } from '../hooks/useFamilyLine';
import { doctorsFor, isChild, treatsChildren } from '../utils/bookable';
import { DoctorPhoto } from './DoctorPhoto';
import { PersonDialog } from './Family';

/** A card that is a radio button or a checkbox. */
export const CHOICE =
  'relative flex cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] border-transparent bg-field p-3 transition-colors hover:bg-muted has-checked:border-primary has-checked:bg-selected has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring';

interface PersonChoiceProps {
  people: readonly FamilyMember[];
  value: string;
  onValueChange: (id: string) => void;
  onPeopleChange: (people: FamilyMember[]) => void;
}

/** Who the appointment is for: the account holder, a relative, or somebody new. */
export function PersonChoice({ people, value, onValueChange, onPeopleChange }: PersonChoiceProps) {
  const t = useTranslations('portalBooking.book');
  const line = useFamilyLine();
  const [isAdding, setIsAdding] = useState(false);
  return (
    <>
      <div role="radiogroup" aria-label={t('who')} className="grid gap-2 sm:grid-cols-2">
        {people.map((person) => (
          <label key={person.id} className={CHOICE}>
            <input
              type="radio"
              name="person"
              checked={person.id === value}
              onChange={() => onValueChange(person.id)}
              className="sr-only"
            />
            <Avatar name={person.fullName} className="size-9" />
            <span className="min-w-0">
              <span className="block font-semibold">{person.fullName}</span>
              <span className="block text-sm text-muted-foreground">{line(person)}</span>
            </span>
          </label>
        ))}
        <Button variant="ghost" className="justify-self-start self-center" onClick={() => setIsAdding(true)}>
          <Icon icon={PlusIcon} size={18} />
          {t('someoneElse')}
        </Button>
      </div>
      {isAdding && (
        <PersonDialog
          onClose={() => setIsAdding(false)}
          onAdded={(next) => {
            const added = next.find(({ id }) => !people.some((known) => known.id === id));
            onPeopleChange(next);
            if (added) onValueChange(added.id);
          }}
        />
      )}
    </>
  );
}

interface DoctorChoiceProps {
  doctors: readonly BookableDoctor[];
  age: number | null | undefined;
  value: string;
  onValueChange: (id: string) => void;
}

export function DoctorChoice({ doctors, age, value, onValueChange }: DoctorChoiceProps) {
  const t = useTranslations('portalBooking.book');
  const format = useFormat();
  const doctorName = useDoctorName();
  const specialtyName = useSpecialtyName();
  return (
    <>
      {isChild(age) && doctors.some(treatsChildren) && <p className="mb-3 text-muted-ink">{t('childHint')}</p>}
      <div role="radiogroup" aria-label={t('doctor')} className="grid gap-2 sm:grid-cols-2">
        {doctorsFor(doctors, age).map((doctor) => (
          <label key={doctor.id} className={CHOICE}>
            <input
              type="radio"
              name="doctor"
              checked={doctor.id === value}
              onChange={() => onValueChange(doctor.id)}
              className="sr-only"
            />
            <DoctorPhoto doctor={doctor} />
            <span className="min-w-0">
              <span className="block font-semibold">{doctorName(doctor.fullName)}</span>
              <span className="block text-sm text-muted-foreground">
                {[doctor.doctorProfile?.specialties.map(specialtyName).join(', '), doctor.doctorProfile?.room?.name]
                  .filter(Boolean)
                  .join(', ')}
              </span>
              <span className="block text-sm font-medium">{format.money(doctor.fee)}</span>
            </span>
          </label>
        ))}
      </div>
    </>
  );
}
