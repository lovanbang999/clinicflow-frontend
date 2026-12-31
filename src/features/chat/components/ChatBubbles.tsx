'use client';

import { useTranslations } from 'next-intl';
import { PhoneIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { bookingLink, phoneLink } from '@/features/public-site/utils/links';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import type { ChatMessage, OfferedTime } from '../api/ai';

const EMERGENCY = '115';

export function ChatBubble({ message, phone }: { message: ChatMessage; phone?: string }) {
  const { role, kind, content, times } = message;
  if (role === 'USER') {
    return (
      <p className="max-w-[90%] self-end rounded-[20px] rounded-br-md bg-soft px-4 py-2.5 wrap-anywhere whitespace-pre-line md:max-w-[78%]">
        {content}
      </p>
    );
  }
  if (kind && kind !== 'ANSWER') return <FixedAnswer kind={kind} phone={phone} />;
  return (
    <div className="max-w-[90%] self-start md:max-w-[78%]">
      <p className="text-[16px] leading-relaxed wrap-anywhere whitespace-pre-line">{content}</p>
      {!!times?.length && <Times times={times} />}
    </div>
  );
}

/** Each opens the booking page, where the person checks and confirms. */
function Times({ times }: { times: OfferedTime[] }) {
  const t = useTranslations('chat');
  const format = useFormat();
  const doctorName = useDoctorName();
  const hasMany = new Set(times.map(({ doctorId }) => doctorId)).size > 1;
  return (
    <ul aria-label={t('times')} className="mt-3.5 flex flex-wrap gap-2">
      {times.map((time) => (
        <li key={`${time.doctorId}${time.date}${time.startTime}`}>
          <Link
            href={bookingLink(time.doctorId, time)}
            className="focus-ring flex min-h-11 items-center gap-2 rounded-xl bg-field px-4 py-1.5 transition-colors hover:bg-soft hover:text-primary"
          >
            <span>
              <b className="font-semibold">{time.startTime}</b>{' '}
              <span className="text-sm">
                {format.weekday(time.date)}, {format.dayMonth(time.date)}
              </span>
              {hasMany && <span className="block text-sm">{doctorName(time.doctorName)}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** What the clinic itself says, never a model: call somebody. */
function FixedAnswer({ kind, phone }: { kind: 'HEALTH' | 'DANGER' | 'UNAVAILABLE'; phone?: string }) {
  const t = useTranslations('chat.fixed');
  const isDanger = kind === 'DANGER';
  const number = isDanger ? EMERGENCY : phone;
  return (
    <div
      role={isDanger ? 'alert' : undefined}
      className={cn(
        'w-full max-w-[560px] self-start rounded-2xl px-5 py-4.5',
        isDanger ? 'bg-destructive-soft' : 'bg-warn-soft',
      )}
    >
      <h2 className={cn('mb-1 text-[16px] font-semibold', isDanger ? 'text-destructive' : 'text-warn')}>
        {t(`${kind}.title`)}
      </h2>
      <p>{t(`${kind}.text`)}</p>
      {number && (
        <Button
          asChild
          className={cn(
            'mt-3.5 min-h-11.5 text-card',
            isDanger ? 'bg-destructive hover:bg-destructive/90' : 'bg-warn hover:bg-warn/90',
          )}
        >
          <a href={phoneLink(number)}>
            <Icon icon={PhoneIcon} active />
            {t('call', { phone: number })}
          </a>
        </Button>
      )}
    </div>
  );
}

export function Typing() {
  const t = useTranslations('chat');
  return (
    <div role="status" aria-label={t('answering')} className="flex gap-1.5 self-start py-2">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          style={{ animationDelay: `${delay}ms` }}
          className="size-2 animate-pulse rounded-full bg-muted-foreground"
        />
      ))}
    </div>
  );
}
