'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { SearchBox, type Suggestion } from '@/components/ui/search-box';
import { usersApi } from '@/features/users/api/users';
import { useDebounce } from '@/hooks/useDebounce';
import { useRouter } from '@/i18n/navigation';
import { can } from '@/lib/auth/permissions';
import { canOpenPage, menuFor } from '@/lib/auth/staff-pages';
import { cn } from '@/lib/utils';
import { withoutAccents } from '@/lib/utils/helpers';
import type { User } from '@/types/user';

interface Hit extends Suggestion {
  href: string;
}

const PATIENT_PAGES = ['/receptionist/patients', '/admin/patients'];
const MAX_PATIENTS = 5;

/** Jumps to any screen in the person's own menu, and to patients when their role lists them. */
export function QuickSearch({ user, onDone, className }: { user: User; onDone?: () => void; className?: string }) {
  const t = useTranslations('staff');
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [patients, setPatients] = useState<{ for: string; hits: Hit[] }>({ for: '', hits: [] });
  const asked = useDebounce(query.trim(), 250);

  const patientPage = can(user, 'patient.list', 'appointment.manage')
    ? PATIENT_PAGES.find((path) => canOpenPage(user, path))
    : undefined;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      box.current?.querySelector('input')?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!patientPage || asked.length < 2) return;
    let isCurrent = true;
    usersApi
      .getReceptionistPatients({ search: asked, page: 1, limit: MAX_PATIENTS })
      .then(({ users }) =>
        users.map((patient) => ({
          id: patient.id,
          label: patient.fullName,
          detail: [t('quickSearch.patient'), patient.patientProfile?.patientCode, patient.phone]
            .filter(Boolean)
            .join(', '),
          href: `${patientPage}?search=${encodeURIComponent(patient.phone || patient.fullName)}`,
        })),
      )
      .catch(() => [])
      .then((hits) => isCurrent && setPatients({ for: asked, hits }));
    return () => {
      isCurrent = false;
    };
  }, [asked, patientPage, t]);

  const pages: Hit[] = menuFor(user)
    .map(({ key, href }) => ({ id: href.slice(1).replaceAll('/', '-'), label: t(`nav.${key}`), detail: t('quickSearch.page'), href }))
    .filter(({ label }) => withoutAccents(label).includes(withoutAccents(query.trim())));
  const isLoading = Boolean(patientPage) && query.trim().length > 1 && patients.for !== query.trim();

  return (
    <div ref={box} className={cn('relative', className)}>
      <SearchBox
        label={t(patientPage ? 'quickSearch.label' : 'quickSearch.pagesOnly')}
        value={query}
        onValueChange={setQuery}
        suggestions={[...pages, ...(isLoading ? [] : patients.hits)]}
        isLoading={isLoading}
        onSelect={(hit) => {
          setQuery('');
          router.push(hit.href);
          onDone?.();
        }}
      />
      {query === '' && (
        <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded-full bg-fill px-2 font-sans text-xs text-muted-ink max-md:hidden">
          {t('quickSearch.shortcut')}
        </kbd>
      )}
    </div>
  );
}
