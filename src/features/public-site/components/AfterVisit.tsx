import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { FileTextIcon, PillIcon, UsersIcon } from '@phosphor-icons/react/ssr';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { H2 } from './layout';

const POINTS = [
  { key: 'results', icon: FileTextIcon },
  { key: 'medicines', icon: PillIcon },
  { key: 'family', icon: UsersIcon },
] as const;

const PHONES = [
  { name: 'visit', alt: 'phoneVisit' },
  { name: 'meds', alt: 'phoneMedicines' },
] as const;

/** What people can read at home, with pictures of the real screens. */
export function AfterVisit() {
  const t = useTranslations('site.home.after');
  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-5 overflow-hidden rounded-[28px] bg-deep text-on-deep md:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
      <div className="self-center px-5.5 pt-8 md:py-12 md:pr-0 md:pl-10">
        <h2 className={cn(H2, 'text-[27px] md:text-[32px]')}>{t('title')}</h2>
        <p className="mt-2.5 text-[16px] text-on-deep/85">{t('text')}</p>
        <ul className="mt-6.5 mb-7.5 grid gap-4">
          {POINTS.map(({ key, icon }) => (
            <li key={key} className="grid grid-cols-[38px_minmax(0,1fr)] items-center gap-x-3.5">
              <span className="row-span-2 grid size-9.5 place-items-center rounded-full bg-on-deep/15">
                <Icon icon={icon} active />
              </span>
              <h3 className="text-[16px] font-semibold tracking-[-0.015em]">{t(key)}</h3>
              <p className="text-on-deep/85">{t(`${key}Text`)}</p>
            </li>
          ))}
        </ul>
        <Button asChild size="lg" className="bg-on-deep text-deep hover:bg-on-deep/90">
          <Link href="/patient/records">{t('open')}</Link>
        </Button>
      </div>
      <div className="flex h-80 justify-center gap-3 pt-5 sm:h-100 md:h-125 md:gap-4.5 md:pt-11">
        {PHONES.map(({ name, alt }, index) => (
          <div
            key={name}
            className={cn(
              'w-[min(164px,43vw)] shrink-0 self-start overflow-hidden rounded-3xl border-4 border-black/85 sm:w-50 lg:w-59 lg:rounded-[34px]',
              index === 1 && 'mt-9 md:mt-13',
            )}
          >
            {['', '-dark'].map((theme) => (
              <Image
                key={theme}
                src={`/images/site/land-${name}${theme}.jpg`}
                alt={t(alt)}
                width={780}
                height={1508}
                sizes="236px"
                className={cn('h-auto w-full', theme ? 'not-dark:hidden' : 'dark:hidden')}
              />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
