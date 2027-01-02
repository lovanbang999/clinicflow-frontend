import { useTranslations } from 'next-intl';
import {
  ClockIcon,
  FileTextIcon,
  LockIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
  WalletIcon,
} from '@phosphor-icons/react/ssr';
import { TextLink } from '@/components/core/TextLink';
import { Surface } from '@/components/core/Surface';
import { Icon } from '@/components/core/Icon';
import { useDoctorName } from '@/hooks/useDoctorName';
import type { PublicClinic } from '@/lib/api/public-data';
import { cn } from '@/lib/utils';
import type { PublicDoctor } from '../api/site';
import { ClinicHours, EmergencyNotice } from '../components/Clinic';
import { DoctorFigure } from '../components/DoctorFigure';
import { PageTitle, Section, SubPage } from '../components/layout';
import { phoneLink } from '../utils/links';
import { FrontDesk } from './HomePage';
import { Facts } from './ServicePage';

const HOW = [
  { key: 'prices', icon: WalletIcon },
  { key: 'results', icon: FileTextIcon },
  { key: 'private', icon: LockIcon },
] as const;

export function AboutPage({
  clinic,
  doctors,
}: {
  clinic: PublicClinic | null;
  doctors: PublicDoctor[] | null;
}) {
  const t = useTranslations('site.about');
  const tClinic = useTranslations('site.clinic');
  const lead = clinic?.medicalLead;

  return (
    <SubPage>
      <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-12">
        <PageTitle title={t('title')}>{t('subtitle')}</PageTitle>
        <FrontDesk isFirst className="aspect-5/4 rounded-3xl" />
      </div>

      <Section title={t('how')}>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[1.25fr_1fr]">
          {HOW.map(({ key, icon }, index) => (
            <Surface
              as="li"
              padding="none"
              key={key}
              className={cn(
                'p-5 md:p-6.5',
                index === 0 &&
                  'flex min-h-55 flex-col bg-deep text-on-deep md:row-span-2 md:min-h-82',
              )}
            >
              <Icon
                icon={icon}
                size={index ? 26 : 40}
                className={index ? 'mb-3 text-primary' : 'mb-auto'}
              />
              <h3
                className={cn(
                  'font-semibold',
                  index ? 'text-[18px]' : 'text-[24px] tracking-[-0.03em]',
                )}
              >
                {t(key)}
              </h3>
              <p className={cn('mt-1.5', index ? 'text-muted-ink' : 'text-[16px] text-on-deep/85')}>
                {t(`${key}Text`)}
              </p>
            </Surface>
          ))}
        </ul>
      </Section>

      {lead && (
        <Section title={t('lead')}>
          <MedicalLead
            lead={lead}
            avatar={doctors?.find(({ fullName }) => fullName === lead.fullName)?.avatar ?? null}
          />
        </Section>
      )}

      <Section id="contact" title={t('contact')}>
        {clinic && (
          <Facts
            facts={[
              ...(clinic.address
                ? [
                    {
                      icon: MapPinIcon,
                      title: tClinic('address'),
                      text: <Address address={clinic.address} />,
                    },
                  ]
                : []),
              { icon: ClockIcon, title: tClinic('hours'), text: <ClinicHours clinic={clinic} /> },
              ...(clinic.phone
                ? [
                    {
                      icon: PhoneIcon,
                      title: tClinic('phone'),
                      text: <Phone phone={clinic.phone} />,
                    },
                  ]
                : []),
              ...(clinic.licenseNumber
                ? [
                    {
                      icon: ShieldCheckIcon,
                      title: tClinic('license'),
                      text: tClinic('sampleNumber', { number: clinic.licenseNumber }),
                    },
                  ]
                : []),
            ]}
          />
        )}
        <EmergencyNotice />
      </Section>
    </SubPage>
  );
}

const Phone = ({ phone }: { phone: string }) => (
  <TextLink href={phoneLink(phone)} tone="inline">
    {phone}
  </TextLink>
);

function Address({ address }: { address: string }) {
  const t = useTranslations('site.about');
  return (
    <>
      {address}
      <TextLink
        href={`https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: address })}`}
        target="_blank"
        rel="noreferrer"
        tone="inline"
        className="mt-1 block w-max"
      >
        {t('map')}
      </TextLink>
    </>
  );
}

function MedicalLead({
  lead,
  avatar,
}: {
  lead: NonNullable<PublicClinic['medicalLead']>;
  avatar: string | null;
}) {
  const t = useTranslations('site.about');
  const doctorName = useDoctorName();
  return (
    <Surface
      padding="none"
      className="flex items-center gap-4.5 px-5 py-4.5 md:px-6 max-sm:items-start"
    >
      <DoctorFigure
        doctor={{ fullName: lead.fullName, avatar }}
        sizes="76px"
        className="size-19 shrink-0 rounded-full"
      />
      <div>
        <h3 className="text-[16px] font-semibold">{doctorName(lead.fullName)}</h3>
        <p className="text-muted-ink">{t('leadText')}</p>
        {lead.licenseNumber && (
          <p className="mt-0.5 text-sm text-muted-foreground">
            {t('leadLicense', { number: lead.licenseNumber })}
          </p>
        )}
      </div>
    </Surface>
  );
}
