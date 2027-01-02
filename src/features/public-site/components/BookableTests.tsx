import Image from 'next/image';
import { cn } from '@/lib/utils';
import { surfaceVariants } from '@/components/core/styles';
import { useTranslations } from 'next-intl';
import { CaretRightIcon } from '@phosphor-icons/react/ssr';
import { Surface } from '@/components/core/Surface';
import { Icon } from '@/components/core/Icon';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { resolveMediaUrl } from '@/lib/utils/media-url';
import type { PublicService } from '../api/site';
import { usePreparation } from '../hooks/usePreparation';
import { servicesLink } from '../utils/links';
import { Section } from './layout';

const TILE = cn(
  surfaceVariants({ look: 'outlined', padding: 'none' }),
  'focus-ring group flex flex-col overflow-hidden transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-card',
);
const ARROW =
  'ml-auto text-muted-foreground transition-transform group-hover:text-primary motion-safe:group-hover:translate-x-0.5';
const TILES = 4;
const OTHERS = 6;

/** The basic health check, by the names of the pictures: ids differ in every database. */
const CHECKUP = [
  'tong-phan-tich-te-bao-mau-cbc',
  'duong-huyet-doi-fbs',
  'chuc-nang-gan-ast-alt-ggt',
  'sieu-am-o-bung-tong-quat',
];
const placeInCheckup = ({ iconUrl }: PublicService) =>
  CHECKUP.findIndex((name) => iconUrl?.includes(`/${name}.`));

/** Some of the services people can ask for before they come. */
export function BookableTests({ services }: { services: PublicService[] }) {
  const t = useTranslations('site.home.tests');
  const format = useFormat();
  const preparation = usePreparation();
  const bookable = services.filter(({ bookableOnline }) => bookableOnline);
  const checkup = bookable
    .filter((service) => placeInCheckup(service) >= 0)
    .sort((a, b) => placeInCheckup(a) - placeInCheckup(b));
  const pictured = bookable.filter(
    (service) => !checkup.includes(service) && service.iconUrl?.includes('/'),
  );
  const tiles = [...checkup, ...pictured].slice(0, TILES);
  const isPackage = checkup.length === CHECKUP.length;
  const others = bookable.filter((service) => !tiles.includes(service)).slice(0, OTHERS);

  return (
    <Section
      title={t('title')}
      text={t('text')}
      link={{ href: '/services', label: t('all') }}
      isHome
    >
      <ul className="grid grid-cols-2 gap-3.5 md:gap-4 lg:grid-cols-[1.3fr_1fr_1fr]">
        <li className="grid max-lg:col-span-2 lg:row-span-2">
          <Link
            href={isPackage ? servicesLink(checkup.map(({ id }) => id)) : '/patient/services'}
            className={TILE}
          >
            <span className="relative min-h-52 flex-1 overflow-hidden bg-muted md:min-h-60">
              <Image
                src="/images/patient/huyet-ap.jpg"
                alt=""
                fill
                sizes="(min-width: 1024px) 420px, 100vw"
                className="object-cover object-[40%_40%] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </span>
            <span className="flex flex-col gap-1.5 p-5 md:p-6">
              {isPackage && (
                <span className="mb-1 inline-flex w-fit items-center rounded-sm bg-soft px-2.5 py-0.5 text-[13px] font-semibold text-primary">
                  {t('badge')}
                </span>
              )}
              <b className="block text-[20px] font-bold tracking-[-0.025em] text-foreground">
                {isPackage ? t('checkup') : t('several')}
              </b>
              <span className="text-[14px] leading-relaxed text-muted-foreground">
                {isPackage ? checkup.map(({ name }) => name).join(', ') : t('severalText')}
              </span>
              <span className="mt-2 flex items-center justify-between">
                {isPackage && (
                  <strong className="text-[21px] font-bold tracking-[-0.02em] text-primary">
                    {format.money(checkup.reduce((sum, { price }) => sum + Number(price), 0))}
                  </strong>
                )}
                <Icon icon={CaretRightIcon} size={16} className={ARROW} />
              </span>
            </span>
          </Link>
        </li>
        {tiles.map((service) => (
          <li key={service.id} className="grid">
            <Link href={`/services/${service.id}`} className={TILE}>
              <span className="overflow-hidden bg-muted">
                <Image
                  src={resolveMediaUrl(service.iconUrl)!}
                  alt=""
                  width={600}
                  height={338}
                  sizes="(min-width: 1024px) 310px, 50vw"
                  className="h-28 w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] sm:h-34"
                />
              </span>
              <span className="flex flex-1 flex-col gap-1 px-4 py-4">
                <b className="text-[15.5px] font-semibold tracking-[-0.012em] text-foreground">
                  {service.name}
                </b>
                <span className="text-[13px] text-muted-foreground">{preparation(service)}</span>
                <span className="mt-auto flex items-center justify-between pt-3">
                  <strong className="text-[16px] font-bold tracking-[-0.02em] text-foreground">
                    {format.money(service.price)}
                  </strong>
                  <Icon icon={CaretRightIcon} size={15} className={ARROW} />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {others.length > 0 && (
        <Surface
          as="ul"
          look="outlined"
          padding="none"
          className="mt-4 grid grid-cols-[minmax(0,1fr)] overflow-hidden sm:grid-cols-2 lg:grid-cols-3"
        >
          {others.map((service) => (
            <li
              key={service.id}
              className="-mt-px -ml-px border-t border-l border-border px-5 py-4"
            >
              <Link
                href={`/services/${service.id}`}
                className="focus-ring group flex justify-between gap-3 rounded-md"
              >
                <span>
                  <b className="font-semibold text-foreground transition-colors group-hover:text-primary">
                    {service.name}
                  </b>
                  <span className="block text-[13px] text-muted-foreground">
                    {preparation(service)}
                  </span>
                </span>
                <b className="font-semibold whitespace-nowrap text-foreground">
                  {format.money(service.price)}
                </b>
              </Link>
            </li>
          ))}
        </Surface>
      )}
    </Section>
  );
}
