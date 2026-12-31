import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { resolveMediaUrl } from '@/lib/utils/media-url';
import { groupOf, type PublicService } from '../api/site';
import { usePreparation } from '../hooks/usePreparation';
import { CARD, Section } from './layout';

const TILE =
  'focus-ring group flex flex-col overflow-hidden transition-transform duration-300 ease-out hover:-translate-y-0.5';
const PICTURES = 2;
const OTHERS = 6;

/** Some of the services people can ask for before they come. */
export function BookableTests({ services }: { services: PublicService[] }) {
  const t = useTranslations('site.home.tests');
  const format = useFormat();
  const preparation = usePreparation();
  const bookable = services.filter(({ bookableOnline }) => bookableOnline);
  const tiles = (['lab', 'imaging'] as const).flatMap((group) =>
    bookable.filter((service) => groupOf(service) === group && service.iconUrl?.includes('/')).slice(0, PICTURES),
  );
  const others = bookable.filter((service) => !tiles.includes(service)).slice(0, OTHERS);

  return (
    <Section title={t('title')} link={{ href: '/services', label: t('all') }}>
      <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-[1.35fr_1fr_1fr]">
        <li className="grid max-lg:col-span-2 lg:row-span-2">
          <Link href="/patient/services" className={cn(CARD, TILE)}>
            <span className="relative min-h-48 flex-1 md:min-h-60">
              <Image
                src="/images/patient/huyet-ap.jpg"
                alt=""
                fill
                sizes="(min-width: 1024px) 420px, 100vw"
                className="object-cover object-[40%_40%]"
              />
            </span>
            <span className="p-5">
              <b className="block text-[18px] font-semibold tracking-[-0.015em]">{t('several')}</b>
              <span className="text-muted-foreground">{t('severalText')}</span>
            </span>
          </Link>
        </li>
        {tiles.map((service) => (
          <li key={service.id} className="grid">
            <Link href={`/services/${service.id}`} className={cn(CARD, TILE)}>
              <Image
                src={resolveMediaUrl(service.iconUrl)!}
                alt=""
                width={600}
                height={338}
                sizes="(min-width: 1024px) 310px, 50vw"
                className="h-24 w-full object-cover sm:h-32"
              />
              <span className="flex flex-1 flex-col px-3 py-3 sm:px-4 sm:pb-3.5">
                <b className="font-semibold">{service.name}</b>
                <span className="text-sm text-muted-foreground">{preparation(service)}</span>
                <strong className="mt-auto pt-1.5 font-semibold">{format.money(service.price)}</strong>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {others.length > 0 && (
        <ul
          className={cn(CARD, 'mt-4 grid grid-cols-[minmax(0,1fr)] gap-x-8 px-4.5 py-2 sm:grid-cols-2 lg:grid-cols-3')}
        >
          {others.map((service) => (
            <li key={service.id} className="py-2.5">
              <Link href={`/services/${service.id}`} className="focus-ring group flex justify-between gap-3 rounded-md">
                <span>
                  <b className="font-semibold group-hover:text-primary">{service.name}</b>
                  <span className="block text-sm text-muted-foreground">{preparation(service)}</span>
                </span>
                <b className="font-semibold whitespace-nowrap">{format.money(service.price)}</b>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
