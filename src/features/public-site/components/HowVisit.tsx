import { useTranslations } from 'next-intl';
import {
  FlaskIcon,
  HeartbeatIcon,
  IdentificationCardIcon,
  PillIcon,
  StethoscopeIcon,
  WalletIcon,
} from '@phosphor-icons/react/ssr';
import { Icon } from '@/components/core/Icon';
import { Section } from './layout';

const STEPS = [
  { key: 'RECEPTION', icon: IdentificationCardIcon },
  { key: 'CASHIER', icon: WalletIcon },
  { key: 'VITALS', icon: HeartbeatIcon },
  { key: 'DOCTOR', icon: StethoscopeIcon },
  { key: 'LAB', icon: FlaskIcon },
  { key: 'PHARMACY', icon: PillIcon },
] as const;

export function HowVisit() {
  const t = useTranslations('site.home.visit');
  return (
    <Section title={t('title')} text={t('text')} isHome>
      <ol className="grid grid-cols-[minmax(0,1fr)] gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
        {STEPS.map(({ key, icon }, index) => (
          <li key={key} className="grid content-start gap-2 bg-card p-6 md:p-7">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[13px] font-bold tracking-wider text-primary">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="grid size-9 place-items-center rounded-xl bg-surface text-muted-ink">
                <Icon icon={icon} size={19} />
              </span>
            </div>
            <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-foreground">
              {t(`steps.${key}.title`)}
            </h3>
            <p className="text-[14.5px] leading-[1.55] text-muted-foreground">
              {t(`steps.${key}.text`)}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
