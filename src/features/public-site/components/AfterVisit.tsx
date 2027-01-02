import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { FileTextIcon, PillIcon, UsersIcon } from '@phosphor-icons/react/ssr';
import { Button } from '@/components/core/Button';
import { Icon } from '@/components/core/Icon';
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
    <section className="group grid grid-cols-[minmax(0,1fr)] gap-6 overflow-hidden rounded-3xl bg-deep text-on-deep shadow-float lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="self-center px-6 pt-9 md:px-10 md:pt-11 lg:py-13 lg:pr-0 lg:pl-12">
        <h2 className={cn(H2, 'text-[27px] md:text-[32px]')}>{t('title')}</h2>
        <p className="mt-3 max-w-[40ch] text-[16px] leading-relaxed text-on-deep/85">{t('text')}</p>
        <ul className="mt-7 mb-8 grid gap-4.5">
          {POINTS.map(({ key, icon }) => (
            <li
              key={key}
              className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3.5 gap-y-0.5"
            >
              <span className="row-span-2 grid size-10 place-items-center rounded-xl bg-on-deep/15">
                <Icon icon={icon} active size={20} />
              </span>
              <h3 className="text-[15.5px] font-semibold tracking-[-0.015em]">{t(key)}</h3>
              <p className="text-sm text-on-deep/80">{t(`${key}Text`)}</p>
            </li>
          ))}
        </ul>
        <Button variant="on-deep" asChild size="lg">
          <Link href="/patient/records">{t('open')}</Link>
        </Button>
      </div>
      <div className="flex h-80 justify-center gap-3 pt-5 sm:h-100 lg:h-126 lg:gap-4.5 lg:pt-11 lg:pr-7">
        {PHONES.map(({ name, alt }, index) => (
          <div
            key={name}
            className={cn(
              'w-[min(164px,43vw)] shrink-0 self-start overflow-hidden rounded-[26px] border-[5px] border-black/85 shadow-float transition-transform duration-300 ease-out sm:w-50 xl:w-58 lg:rounded-[34px]',
              index === 0
                ? 'group-hover:-translate-y-1.5'
                : 'mt-9 group-hover:-translate-y-2.5 lg:mt-13',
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
