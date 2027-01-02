'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { PhoneIcon } from '@phosphor-icons/react';
import { Surface } from '@/components/core/Surface';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { Skeleton } from '@/components/ui/skeleton';
import { PatientPage } from '@/features/patient-area/components/PatientPage';
import { phoneLink } from '@/features/public-site/utils/links';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useErrorText } from '@/hooks/useErrorText';
import { useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { aiApi, type ChatMessage, type ChatSession } from '../api/ai';
import { ChatBubble, Typing } from './ChatBubbles';
import { ChatHistory } from './ChatHistory';
import { ChatInput } from './ChatInput';
import { ChatNotice } from './ChatNotice';

const SUGGESTIONS = ['hours', 'price', 'times', 'address'] as const;

interface Live {
  id?: string;
  messages: ChatMessage[];
}

interface ChatScreenProps {
  phone?: string;
  /** The owner can switch the assistant off. */
  isOn: boolean;
}

/** Lives in the layout, so it stays open while the address changes from "new" to a conversation. */
export function ChatScreen({ phone, isOn }: ChatScreenProps) {
  const t = useTranslations('chat');
  const router = useRouter();
  const openId = useParams<{ sessionId?: string }>().sessionId;
  const { errorText } = useErrorText();
  const { run, isBusy } = useAction();
  const [hasAgreed, setHasAgreed] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  /** The conversation as it goes on here. An earlier one comes from the backend first. */
  const [live, setLive] = useState<Live | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const current = useRef(openId);

  const sessions = useApiData<ChatSession[]>(aiApi.sessions, []);
  const isLive = !!live && (!openId || live.id === openId);
  const saved = useApiData<Live | null>(
    () => (openId && !isLive ? aiApi.session(openId) : Promise.resolve(null)),
    null,
    [openId],
  );
  const messages = isLive ? live.messages : openId ? (saved.data?.messages ?? []) : [];

  useEffect(() => {
    current.current = openId;
  }, [openId]);

  useEffect(() => {
    if (live) end.current?.scrollIntoView({ block: 'center' });
  }, [live]);

  const startNew = () => {
    setLive(null);
    setError('');
    if (openId) router.push('/patient/chat');
    input.current?.focus();
  };

  const ask = (question: string) => {
    const message = question.trim();
    if (!message || isBusy) return;
    const id = openId ?? live?.id;
    const mine: ChatMessage = {
      id: `mine-${messages.length}`,
      role: 'USER',
      content: message,
      kind: null,
      times: null,
    };
    setLive({ id, messages: [...messages, mine] });
    setText('');
    setError('');
    input.current?.focus({ preventScroll: true });
    void run(() => aiApi.ask(message, id), {
      isQuiet: true,
      then: ({ sessionId, reply }) => {
        if (!id) void sessions.refetch();
        // Somebody who opened another conversation meanwhile stays there
        if (current.current !== openId) return;
        const answer: ChatMessage = {
          id: `answer-${messages.length}`,
          role: 'MODEL',
          content: reply.text,
          kind: reply.kind,
          times: reply.times,
        };
        setLive({ id: sessionId, messages: [...messages, mine, answer] });
        if (!openId) router.replace(`/patient/chat/${sessionId}`, { scroll: false });
      },
      onError: (problem) => {
        if (current.current !== openId) return;
        // Nothing was saved: give the question back
        setLive(messages.length ? { id, messages } : null);
        setText(message);
        setError(errorText(problem));
      },
    });
  };

  const isNew = !openId && !messages.length;
  const hasList = isOn && (sessions.data.length > 0 || !isNew || hasAgreed);

  return (
    <PatientPage title={t('title')} subtitle={t('subtitle')}>
      <div
        className={cn(
          'grid grid-cols-[minmax(0,1fr)] items-start gap-3.5',
          hasList && 'md:grid-cols-[248px_minmax(0,1fr)] md:gap-7',
        )}
      >
        {hasList && (
          <ChatHistory
            sessions={sessions.data}
            openId={openId}
            isBusy={isBusy}
            onNew={startNew}
            onRemoved={(id) => {
              if (id === openId || id === live?.id) startNew();
              void sessions.refetch();
            }}
          />
        )}
        <Surface
          as="section"
          look="large"
          padding="none"
          aria-label={t('conversation')}
          className="flex min-h-[calc(100dvh-20rem)] flex-col md:min-h-[min(680px,calc(100dvh-13rem))]"
        >
          {!isOn ? (
            <EmptyState
              icon={PhoneIcon}
              title={t('off')}
              hint={t('offHint')}
              className="m-auto"
              action={
                phone && (
                  <Button asChild>
                    <a href={phoneLink(phone)}>{phone}</a>
                  </Button>
                )
              }
            />
          ) : isNew && !hasAgreed ? (
            <ChatNotice phone={phone} onAgree={() => setHasAgreed(true)} />
          ) : (
            <>
              {isNew ? (
                <div className="my-auto grid gap-4.5 px-4.5 py-7 md:px-7 md:py-9">
                  <h2 className="text-[26px] font-bold tracking-[-0.032em]">{t('ask')}</h2>
                  <ul className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((key) => (
                      <li key={key}>
                        <Button variant="secondary" onClick={() => ask(t(`suggestions.${key}`))}>
                          {t(`suggestions.${key}`)}
                        </Button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <DataState
                  {...saved}
                  data={messages}
                  error={isLive ? null : saved.error}
                  isLoading={!isLive && saved.isLoading}
                  onRetry={saved.refetch}
                  loading={<Skeleton className="m-5 h-60 rounded-2xl" />}
                >
                  {(shown) => (
                    <div
                      role="log"
                      aria-label={t('conversation')}
                      className="flex flex-1 flex-col gap-5.5 px-4 py-5 md:px-7 md:py-6.5"
                    >
                      {shown.map((message) => (
                        <ChatBubble key={message.id} message={message} phone={phone} />
                      ))}
                      {isBusy && isLive && <Typing />}
                      <div ref={end} />
                    </div>
                  )}
                </DataState>
              )}
              <ChatInput
                ref={input}
                value={text}
                error={error}
                isBusy={isBusy}
                onValueChange={setText}
                onSend={() => ask(text)}
              />
            </>
          )}
        </Surface>
      </div>
    </PatientPage>
  );
}
