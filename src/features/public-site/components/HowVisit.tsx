import { useTranslations } from 'next-intl';
import {
  FlaskIcon,
  HeartbeatIcon,
  IdentificationCardIcon,
  PillIcon,
  StethoscopeIcon,
  WalletIcon,
} from '@phosphor-icons/react/ssr';
import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils';
import { CARD, Section } from './layout';

/** The icons and colours the staff screens use for the same rooms. */
const STEPS = [
  { key: 'RECEPTION', icon: IdentificationCardIcon, colour: 'bg-station-none' },
  { key: 'CASHIER', icon: WalletIcon, colour: 'bg-station-pay' },
  { key: 'VITALS', icon: HeartbeatIcon, colour: 'bg-station-vitals' },
  { key: 'DOCTOR', icon: StethoscopeIcon, colour: 'bg-station-doctor' },
  { key: 'LAB', icon: FlaskIcon, colour: 'bg-station-lab' },
  { key: 'PHARMACY', icon: PillIcon, colour: 'bg-station-pharmacy' },
] as const;

export function HowVisit() {
  const t = useTranslations('site.home.visit');
  return (
    <Section title={t('title')} text={t('text')}>
      <ol
        className={cn(
          CARD,
          'grid grid-cols-[minmax(0,1fr)] px-4.5 py-5 sm:grid-cols-3 sm:gap-y-6 sm:px-2.5 sm:py-7 lg:grid-cols-6',
        )}
      >
        {STEPS.map(({ key, icon, colour }, index) => (
          <li
            key={key}
            className="relative grid grid-cols-[48px_minmax(0,1fr)] gap-x-3.5 not-last:pb-5 sm:block sm:px-3.5 sm:not-last:pb-0"
          >
            {index < STEPS.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  'absolute top-13 bottom-1 left-[23px] w-0.5 rounded-full bg-border sm:top-[23px] sm:right-[-2px] sm:bottom-auto sm:left-[74px] sm:h-0.5 sm:w-auto',
                  index === 2 && 'sm:max-lg:hidden',
                )}
              />
            )}
            <span
              className={cn('row-span-2 grid size-12 place-items-center rounded-full text-white sm:mb-3.5', colour)}
            >
              <Icon icon={icon} active size={26} />
            </span>
            <h3 className="self-end text-[16px] font-semibold tracking-[-0.015em]">{t(`steps.${key}.title`)}</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">{t(`steps.${key}.text`)}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
