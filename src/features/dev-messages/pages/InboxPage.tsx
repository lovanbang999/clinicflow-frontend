'use client';

import { useTranslations } from 'next-intl';
import { ChatCircleIcon } from '@phosphor-icons/react';
import { Surface } from '@/components/core/Surface';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { useBoard } from '@/hooks/useBoard';
import { useFormat } from '@/hooks/useFormat';
import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type { MessageChannel } from '@/types';

interface SimulatedMessage {
  id: string;
  phone: string;
  channel: MessageChannel;
  text: string;
  createdAt: string;
}

/** The text messages nobody received: the clinic has no provider while developing. */
export default function InboxPage() {
  const t = useTranslations('phoneLogin.inbox');
  const tChannel = useTranslations('domain.channel');
  const format = useFormat();
  const inbox = useBoard(() => dataOf<SimulatedMessage[]>(apiClient.get('/dev/messages')));
  return (
    <main className="mx-auto min-h-dvh max-w-2xl bg-canvas px-4 py-8">
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.03em]">{t('title')}</h1>
        <LanguageSwitcher />
      </div>
      <p className="mt-1 mb-6 text-muted-foreground">{t('text')}</p>
      <DataState {...inbox} onRetry={inbox.reload}>
        {(messages) =>
          messages.length ? (
            <ul className="grid gap-3">
              {messages.map(({ id, phone, channel, text, createdAt }) => (
                <Surface as="li" padding="none" key={id} className="p-4">
                  <p className="flex justify-between gap-4 text-sm text-muted-foreground">
                    <span>
                      <span className="font-semibold text-foreground">{phone}</span>,{' '}
                      {tChannel(channel)}
                    </span>
                    {format.dateTime(createdAt)}
                  </p>
                  <p className="mt-1.5">{text}</p>
                </Surface>
              ))}
            </ul>
          ) : (
            <EmptyState icon={ChatCircleIcon} title={t('none')} isCard />
          )
        }
      </DataState>
    </main>
  );
}
