'use client';

import { useTranslations } from 'next-intl';
import { CalendarBlankIcon, LockIcon, PhoneIcon } from '@phosphor-icons/react';
import { TextLink } from '@/components/core/TextLink';
import { Button } from '@/components/core/Button';
import { Icon } from '@/components/core/Icon';
import { phoneLink } from '@/features/public-site/utils/links';

const POINTS = [
  { key: 'abroad', icon: LockIcon },
  { key: 'four', icon: CalendarBlankIcon },
  { key: 'danger', icon: PhoneIcon },
] as const;

/** Before the first question: what is typed leaves the country. */
export function ChatNotice({ phone, onAgree }: { phone?: string; onAgree: () => void }) {
  const t = useTranslations('chat.notice');
  return (
    <div className="m-auto grid max-w-[560px] gap-5 px-4.5 py-7 md:px-7 md:py-9">
      <h2 className="text-[26px] font-bold tracking-[-0.032em]">{t('title')}</h2>
      <ul className="grid gap-4">
        {POINTS.map(({ key, icon }) => (
          <li key={key} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3.5">
            <Icon icon={icon} size={26} className="text-primary" />
            <p>
              <b className="font-semibold">{t(`${key}.title`)}</b> {t(`${key}.text`)}
            </p>
          </li>
        ))}
      </ul>
      <Button size="lg" onClick={onAgree}>
        {t('start')}
      </Button>
      <p className="text-sm text-muted-foreground">
        {phone &&
          t.rich('orCall', {
            call: () => (
              <TextLink href={phoneLink(phone)} tone="inline">
                {phone}
              </TextLink>
            ),
          })}{' '}
        {t.rich('orBook', {
          book: (words) => (
            <TextLink href="/patient/book" tone="inline">
              {words}
            </TextLink>
          ),
          privacy: (words) => (
            <TextLink href="/privacy" tone="inline">
              {words}
            </TextLink>
          ),
        })}
      </p>
    </div>
  );
}
