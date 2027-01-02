import { useTranslations } from 'next-intl';
import { Surface } from '@/components/core/Surface';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import { cn } from '@/lib/utils';
import type { Practitioner, PublicDoctor } from '../api/site';
import { Hours } from '../components/Clinic';
import { DoctorDirectory } from '../components/DoctorDirectory';
import { PageTitle, Section, SubPage } from '../components/layout';
import { Unavailable } from '../components/Unavailable';

/** Doctors to book, then everyone with a licence, whom a clinic has to name. */
export function DoctorsPage({
  doctors,
  practitioners,
}: {
  doctors: PublicDoctor[] | null;
  practitioners: Practitioner[] | null;
}) {
  const t = useTranslations('site.doctors');
  return (
    <SubPage>
      <PageTitle title={t('title')}>{t('subtitle')}</PageTitle>
      {doctors ? <DoctorDirectory doctors={doctors} /> : <Unavailable />}
      {practitioners && (
        <Section title={t('everyone')} text={t('everyoneText')}>
          <Practitioners people={practitioners} />
        </Section>
      )}
    </SubPage>
  );
}

const CELL = 'md:border-t md:border-border md:px-5 md:py-3.5 max-md:block max-md:text-muted-ink';

function Practitioners({ people }: { people: Practitioner[] }) {
  const t = useTranslations('site.doctors');
  const tRole = useTranslations('domain.roles');
  const doctorName = useDoctorName();
  const specialtyName = useSpecialtyName();
  return (
    <Surface padding="none" className="overflow-hidden">
      <table className="w-full text-left align-top max-md:block">
        <thead className="max-md:sr-only">
          <tr className="text-sm text-muted-foreground">
            {(['name', 'profession', 'license', 'hours'] as const).map((key) => (
              <th key={key} scope="col" className="px-5 pt-3.5 pb-2.5 font-medium">
                {t(key)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-md:block">
          {people.map(({ id, fullName, licenseNumber, roles, specialties, workingHours }) => (
            <tr
              key={id}
              className="max-md:block max-md:border-border max-md:px-4.5 max-md:py-3.5 max-md:not-first:border-t"
            >
              {/* The profession has its own column, so the title in front of the name goes */}
              <td className={cn(CELL, 'font-semibold max-md:text-foreground')}>
                {roles.includes('DOCTOR')
                  ? doctorName(fullName)
                  : fullName.replace(/^[^\s.]{2,4}\.\s+/, '')}
              </td>
              <td className={CELL}>
                {[...roles.map((role) => tRole(role)), ...specialties.map(specialtyName)].join(
                  ', ',
                )}
              </td>
              <td className={cn(CELL, 'whitespace-nowrap')}>{licenseNumber}</td>
              <td className={CELL}>
                <Hours days={workingHours} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Surface>
  );
}
