import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  DropIcon,
  FileTextIcon,
  ForkKnifeIcon,
  HeartbeatIcon,
  ShieldCheckIcon,
  SyringeIcon,
} from '@phosphor-icons/react/ssr';
import { Surface } from '@/components/core/Surface';
import { Button } from '@/components/core/Button';
import { Icon } from '@/components/core/Icon';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { resolveMediaUrl } from '@/lib/utils/media-url';
import { groupOf, type PublicService } from '../api/site';
import { Crumb } from '../components/Crumb';
import { PageTitle, Section, SubPage } from '../components/layout';
import { PriceRow } from '../components/PriceRow';
import { usePreparation } from '../hooks/usePreparation';
import { servicesLink } from '../utils/links';

const OTHERS = 3;

export function ServicePage({
  service,
  services,
}: {
  service: PublicService;
  services: PublicService[];
}) {
  const t = useTranslations('site.service');
  const tList = useTranslations('site.services');
  const format = useFormat();
  const preparation = usePreparation();
  const group = groupOf(service);
  const isProcedure = group === 'procedure';
  const picture = service.iconUrl?.includes('/') ? resolveMediaUrl(service.iconUrl) : null;
  const others = services
    .filter((other) => other.id !== service.id && groupOf(other) === group)
    .slice(0, OTHERS);

  const before = service.fastingHours
    ? t('beforeFast', { hours: service.fastingHours })
    : t(service.radiation ? 'beforeRadiation' : 'beforeNothing');
  const during = service.needsSample
    ? { icon: DropIcon, text: t('duringSample') }
    : isProcedure
      ? { icon: SyringeIcon, text: t('duringProcedure') }
      : { icon: HeartbeatIcon, text: t('duringOther', { minutes: service.durationMinutes }) };
  const facts = [
    { icon: ForkKnifeIcon, title: t('before'), text: before },
    { ...during, title: t('during') },
    {
      icon: FileTextIcon,
      title: t('results'),
      text: t(isProcedure ? 'resultsProcedure' : 'resultsText'),
    },
    { icon: ShieldCheckIcon, title: t('who'), text: t('whoText') },
  ];

  return (
    <SubPage>
      <div>
        <Crumb href="/services" label={tList('title')} />
        <PageTitle title={service.name}>
          {service.description || (isProcedure && t('procedureText'))}
        </PageTitle>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-11">
          {picture && (
            <Image
              src={picture}
              alt=""
              width={1200}
              height={675}
              priority
              sizes="(min-width: 1024px) 660px, 100vw"
              className="aspect-2/1 w-full rounded-3xl object-cover"
            />
          )}
          <Section title={t('expect')}>
            <Facts facts={facts} />
          </Section>
          {others.length > 0 && (
            <Section title={t('others')}>
              <Surface as="ul" padding="none">
                {others.map((other) => (
                  <PriceRow
                    key={other.id}
                    item={{
                      id: other.id,
                      href: `/services/${other.id}`,
                      group,
                      name: other.name,
                      note: preparation(other),
                      price: Number(other.price),
                      picture: other.iconUrl,
                    }}
                  />
                ))}
              </Surface>
            </Section>
          )}
        </div>
        <Surface as="aside" padding="none" className="p-5.5 max-lg:row-start-1 lg:sticky lg:top-22">
          <p className="text-sm text-muted-foreground">{t('price')}</p>
          <p className="text-[32px] font-bold leading-tight tracking-[-0.04em]">
            {format.money(service.price)}
          </p>
          <dl className="mt-4 mb-5 grid grid-cols-[92px_minmax(0,1fr)] gap-3">
            <dt className="text-muted-foreground">{t('payment')}</dt>
            <dd>{t('paymentText')}</dd>
          </dl>
          <Button asChild size="lg" className="w-full">
            {service.bookableOnline ? (
              <Link href={servicesLink([service.id])}>{t('book')}</Link>
            ) : (
              <Link href="/patient/book">{t('visit')}</Link>
            )}
          </Button>
          <p className="mt-3 text-sm text-muted-ink">
            {t(service.bookableOnline ? 'bookText' : 'visitText')}
          </p>
        </Surface>
      </div>
    </SubPage>
  );
}

export function Facts({
  facts,
}: {
  facts: { icon: typeof DropIcon; title: string; text: React.ReactNode }[];
}) {
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-6 sm:grid-cols-2">
      {facts.map(({ icon, title, text }) => (
        <li key={title} className="flex gap-3.5">
          <Icon icon={icon} size={26} className="text-primary" />
          <div className="min-w-0">
            <h3 className="text-[16px] font-semibold tracking-[-0.015em]">{title}</h3>
            <div className="text-muted-ink">{text}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
