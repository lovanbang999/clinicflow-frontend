'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ClockCounterClockwiseIcon, PlusIcon, XIcon } from '@phosphor-icons/react';
import { FormDialog } from '@/components/core/FormDialog';
import { Button } from '@/components/core/Button';
import { Icon } from '@/components/core/Icon';
import { useAction } from '@/hooks/useAction';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { aiApi, type ChatSession } from '../api/ai';

interface ChatHistoryProps {
  sessions: ChatSession[];
  openId?: string;
  isBusy: boolean;
  onNew: () => void;
  onRemoved: (id: string) => void;
}

/** Earlier conversations. On a phone they are behind a button. */
export function ChatHistory({ sessions, openId, isBusy, onNew, onRemoved }: ChatHistoryProps) {
  const t = useTranslations('chat');
  const format = useFormat();
  const { run, isBusy: isRemoving } = useAction();
  const [isOpen, setIsOpen] = useState(false);
  const [asked, setAsked] = useState<ChatSession | null>(null);

  return (
    <aside
      aria-label={t('earlier')}
      className="grid grid-cols-[minmax(0,1fr)] gap-3.5 md:sticky md:top-22"
    >
      <div className="grid gap-2.5 max-md:grid-cols-[auto_minmax(0,1fr)]">
        <Button
          variant="secondary"
          disabled={isBusy}
          onClick={() => {
            setIsOpen(false);
            onNew();
          }}
        >
          <Icon icon={PlusIcon} size={18} />
          {t('new')}
        </Button>
        <Button
          variant="secondary"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden"
        >
          <Icon icon={ClockCounterClockwiseIcon} size={18} />
          {t('earlier')}
        </Button>
      </div>
      <ul className={cn('grid grid-cols-[minmax(0,1fr)] gap-0.5', !isOpen && 'max-md:hidden')}>
        {sessions.map((session) => {
          const title = session.firstMessage ?? t('new');
          const isCurrent = session.id === openId;
          return (
            <li
              key={session.id}
              className={cn(
                'flex items-center rounded-xl',
                isCurrent ? 'bg-card shadow-thumb' : 'hover:bg-fill',
              )}
            >
              <Link
                href={`/patient/chat/${session.id}`}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => setIsOpen(false)}
                className="focus-ring min-w-0 flex-1 rounded-xl py-2 pl-3.5"
              >
                <span
                  className={cn(
                    'block truncate',
                    isCurrent ? 'font-semibold text-primary' : 'font-medium',
                  )}
                >
                  {title}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {format.date(session.startedAt)}
                </span>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t('remove', { title })}
                onClick={() => setAsked(session)}
              >
                <Icon icon={XIcon} size={17} />
              </Button>
            </li>
          );
        })}
      </ul>
      <FormDialog
        isOpen={!!asked}
        onOpenChange={(open) => !open && setAsked(null)}
        title={t('removeTitle')}
        description={t('removeText')}
        submitLabel={t('removeSubmit')}
        isDestructive
        isBusy={isRemoving}
        onSubmit={() =>
          asked &&
          void run(() => aiApi.remove(asked.id), {
            then: () => {
              setAsked(null);
              onRemoved(asked.id);
            },
          })
        }
      />
    </aside>
  );
}
