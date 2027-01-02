'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import { EmptyState } from '@/components/core/EmptyState';
import { SearchBox } from '@/components/core/SearchBox';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import { withoutAccents } from '@/lib/utils/helpers';
import type { PublicDoctor } from '../api/site';
import { DoctorCard } from './DoctorCard';

export function DoctorDirectory({ doctors }: { doctors: PublicDoctor[] }) {
  const t = useTranslations('site.doctors');
  const specialtyName = useSpecialtyName();
  const [search, setSearch] = useState('');
  const term = withoutAccents(search.trim());
  const found = doctors.filter(({ fullName, specialties }) =>
    [fullName, ...specialties, ...specialties.map(specialtyName)].some((text) =>
      withoutAccents(text).includes(term),
    ),
  );

  return (
    <div className="grid gap-5">
      <SearchBox
        label={t('search')}
        value={search}
        onValueChange={setSearch}
        className="w-full sm:max-w-md"
      />
      {found.length ? (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {found.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={MagnifyingGlassIcon}
          title={t('noMatch')}
          hint={t('noMatchHint')}
          isCard
        />
      )}
    </div>
  );
}
