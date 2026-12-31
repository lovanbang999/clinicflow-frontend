'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import { EmptyState } from '@/components/ui/empty-state';
import { SearchBox } from '@/components/ui/search-box';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import { cn } from '@/lib/utils';
import { withoutAccents } from '@/lib/utils/helpers';
import { groupOf, type BookingDoctor, type PublicService, type ServiceGroup } from '../api/site';
import { usePreparation } from '../hooks/usePreparation';
import { CARD } from './layout';
import { PriceRow, type PriceItem } from './PriceRow';

const GROUPS: readonly ServiceGroup[] = ['consultation', 'lab', 'imaging', 'procedure'];

interface PriceListProps {
  services: PublicService[];
  /** A consultation costs what the doctor asks. */
  doctors: Pick<BookingDoctor, 'id' | 'fullName' | 'specialties' | 'fee'>[];
}

export function PriceList({ services, doctors }: PriceListProps) {
  const t = useTranslations('site.services');
  const doctorName = useDoctorName();
  const specialtyName = useSpecialtyName();
  const preparation = usePreparation();
  const [group, setGroup] = useState<ServiceGroup | null>(null);
  const [search, setSearch] = useState('');

  const items: PriceItem[] = [
    ...doctors.map(({ id, fullName, specialties, fee }) => ({
      id,
      href: `/doctors/${id}`,
      group: 'consultation' as const,
      name: t('consultation', { specialty: specialtyName(specialties[0]) }),
      note: t('with', { name: doctorName(fullName) }),
      price: fee,
    })),
    ...services.map((service) => ({
      id: service.id,
      href: `/services/${service.id}`,
      group: groupOf(service),
      name: service.name,
      note: preparation(service),
      price: Number(service.price),
      picture: service.iconUrl,
    })),
  ];
  const term = withoutAccents(search.trim());
  const found = items.filter(({ name, note }) => withoutAccents(`${name} ${note}`).includes(term));
  const shown = GROUPS.filter((each) => !group || each === group)
    .map((each) => ({ key: each, rows: found.filter((item) => item.group === each) }))
    .filter(({ rows }) => rows.length);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 md:grid-cols-[212px_minmax(0,1fr)] md:gap-8">
      <div
        role="group"
        aria-label={t('groups')}
        className="no-scrollbar flex gap-0.5 max-md:-mx-4 max-md:overflow-x-auto max-md:px-4 max-md:py-1 md:sticky md:top-22 md:grid"
      >
        {[null, ...GROUPS].map((each) => (
          <button
            key={each ?? 'all'}
            type="button"
            aria-pressed={each === group}
            onClick={() => setGroup(each)}
            className="focus-ring flex min-h-11 shrink-0 items-center justify-between gap-2.5 rounded-full px-3.5 py-1 text-left font-medium text-muted-ink transition-colors hover:bg-fill aria-pressed:bg-card aria-pressed:font-semibold aria-pressed:text-primary aria-pressed:shadow-thumb"
          >
            {each ? t(`group.${each}`) : t('all')}
            <span className="text-sm font-normal">
              {each ? items.filter((item) => item.group === each).length : items.length}
            </span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
        <SearchBox label={t('search')} value={search} onValueChange={setSearch} />
        {shown.map(({ key, rows }) => (
          <section key={key}>
            <h2 className="mb-3 text-[20px] font-bold tracking-[-0.025em]">{t(`group.${key}`)}</h2>
            <ul className={CARD}>
              {rows.map((item) => (
                <PriceRow key={item.id} item={item} />
              ))}
            </ul>
          </section>
        ))}
        {!shown.length && (
          <EmptyState
            icon={MagnifyingGlassIcon}
            title={t('noMatch')}
            hint={t('noMatchHint')}
            className={cn(CARD, 'w-full')}
          />
        )}
      </div>
    </div>
  );
}
