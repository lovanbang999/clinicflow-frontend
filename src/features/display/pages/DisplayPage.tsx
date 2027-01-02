'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Surface } from '@/components/core/Surface';
import { TextField } from '@/components/core/fields';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { LearningNotice } from '@/components/shared/LearningNotice';
import { Button } from '@/components/core/Button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAction } from '@/hooks/useAction';
import { useErrorText } from '@/hooks/useErrorText';
import { useFormat } from '@/hooks/useFormat';
import { useNow } from '@/hooks/useNow';
import { ApiError } from '@/lib/api/client';
import { BRAND_NAME } from '@/lib/seo/site';
import { displaysApi, type QueueRoom, type QueueScreen, type Ticket } from '../api/displays';

const KEY_NAME = 'seedwell-display';
const KEY_CHANGED = 'seedwell-display-key';
const RELOAD_EVERY_MS = 5_000;
const CODE_LENGTH = 8;

const subscribe = (tell: () => void) => {
  window.addEventListener(KEY_CHANGED, tell);
  return () => window.removeEventListener(KEY_CHANGED, tell);
};
const saveKey = (key: string | null) => {
  if (key) localStorage.setItem(KEY_NAME, key);
  else localStorage.removeItem(KEY_NAME);
  window.dispatchEvent(new Event(KEY_CHANGED));
};

/** The television in the waiting room. Nobody signs in on it. Dark whatever the theme is. */
export default function DisplayPage() {
  // Undefined on the server, so that nothing flashes before the key is read
  const key = useSyncExternalStore<string | null | undefined>(
    subscribe,
    () => localStorage.getItem(KEY_NAME),
    () => undefined,
  );
  return (
    <main data-theme="dark" className="flex min-h-dvh flex-col bg-canvas text-foreground">
      <LearningNotice />
      {key === null && <OpenForm />}
      {key && <Board accessKey={key} />}
    </main>
  );
}

function OpenForm() {
  const t = useTranslations('display');
  const { errorText } = useErrorText();
  const { run, isBusy } = useAction();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="m-auto w-full max-w-md px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <Image src="/logo.svg" alt={BRAND_NAME} width={44} height={44} priority />
        <LanguageSwitcher />
      </div>
      <h1 className="text-[32px] font-bold leading-tight tracking-[-0.03em]">{t('openTitle')}</h1>
      <p className="mt-2 text-muted-foreground">{t('openText')}</p>
      <form
        noValidate
        className="mt-7 grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (code.length < CODE_LENGTH) return setError(t('needCode'));
          void run(() => displaysApi.open(code), {
            isQuiet: true,
            onError: (reason) => setError(errorText(reason)),
            then: ({ key }) => saveKey(key),
          });
        }}
      >
        <TextField
          label={t('code')}
          value={code}
          onValueChange={(next) => setCode(next.replace(/\D/g, '').slice(0, CODE_LENGTH))}
          inputMode="numeric"
          error={error}
          autoFocus
        />
        <Button type="submit" size="lg" disabled={isBusy}>
          {t('open')}
        </Button>
      </form>
    </div>
  );
}

function useQueueScreen(accessKey: string) {
  const [board, setBoard] = useState<QueueScreen | null>(null);
  const [isLost, setIsLost] = useState(false);

  const load = useCallback(async () => {
    try {
      setBoard(await displaysApi.board(accessKey));
      setIsLost(false);
    } catch (error) {
      // Taken off at the front desk: back to the code
      if (error instanceof ApiError && (error.statusCode === 401 || error.statusCode === 403))
        saveKey(null);
      else setIsLost(true);
    }
  }, [accessKey]);

  useEffect(() => {
    // The first one right away, but not inside the effect itself
    const first = setTimeout(load, 0);
    const timer = setInterval(load, RELOAD_EVERY_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [load]);

  return { board, isLost };
}

function Board({ accessKey }: { accessKey: string }) {
  const t = useTranslations('display');
  const format = useFormat();
  const now = useNow();
  const { board, isLost } = useQueueScreen(accessKey);

  return (
    <>
      <header className="flex items-center justify-between gap-6 px-6 pt-6 xl:px-10">
        <p className="flex items-center gap-3 text-[22px] font-bold tracking-[-0.02em]">
          <Image src="/logo.svg" alt="" width={40} height={40} priority />
          {BRAND_NAME}
        </p>
        <p className="text-right">
          <span className="block text-[34px] font-bold leading-none">{format.time(now)}</span>
          <span className="text-muted-foreground">{format.longDate(now)}</span>
        </p>
      </header>
      <h1 className="sr-only">{t('title')}</h1>
      {isLost && (
        <p
          role="status"
          className="mx-6 mt-4 rounded-2xl bg-warn-soft px-4 py-3 font-semibold text-warn xl:mx-10"
        >
          {t('lost')}
        </p>
      )}
      <div className="grid flex-1 auto-rows-fr gap-4 p-6 sm:grid-cols-2 xl:grid-cols-[repeat(auto-fit,minmax(min(100%,24rem),1fr))] xl:px-10">
        {!board && !isLost && <Skeleton className="min-h-80 rounded-3xl" />}
        {board?.rooms.map((room) => (
          <Room key={room.id} room={room} />
        ))}
        {board?.rooms.length === 0 && (
          <p className="m-auto text-[26px] text-muted-foreground">{t('noRooms')}</p>
        )}
      </div>
      <footer className="flex flex-wrap justify-between gap-x-8 gap-y-1 px-6 pb-6 text-[17px] text-muted-foreground xl:px-10">
        <p>{t('note')}</p>
        <p>{board?.screen}</p>
      </footer>
    </>
  );
}

function Room({ room: { name, current, next, waiting, missed } }: { room: QueueRoom }) {
  const t = useTranslations('display');
  return (
    <Surface as="section" look="flat" padding="none" className="flex min-w-0 flex-col p-6">
      <h2 className="text-[24px] font-semibold tracking-[-0.02em]">{name}</h2>
      <div
        aria-live="polite"
        className="mt-4 rounded-2xl bg-soft px-5 py-6 text-center text-primary"
      >
        <p className="text-[17px] font-medium">{t('now')}</p>
        {current.length ? (
          current.map(({ number, name: who }) => (
            <div key={number}>
              <p className="text-[88px] font-bold leading-none tracking-[-0.05em] 2xl:text-[112px]">
                {number}
              </p>
              <p className="mt-2 text-[22px] font-semibold">{who}</p>
            </div>
          ))
        ) : (
          <p className="py-8 text-[26px] font-semibold">{t('free')}</p>
        )}
      </div>
      <Tickets title={t('next')} tickets={next} />
      {waiting > next.length && (
        <p className="mt-2 text-muted-foreground">{t('more', { count: waiting - next.length })}</p>
      )}
      {missed.length > 0 && (
        <p className="mt-auto pt-5 text-[19px] text-warn">
          <span className="font-semibold">{t('missed')}</span>{' '}
          {missed.map(({ number }) => number).join(', ')}
        </p>
      )}
    </Surface>
  );
}

function Tickets({ title, tickets }: { title: string; tickets: Ticket[] }) {
  if (!tickets.length) return null;
  return (
    <>
      <h3 className="mt-5 text-[17px] text-muted-foreground">{title}</h3>
      <ul className="mt-1 divide-y divide-border text-[24px]">
        {tickets.map(({ number, name }) => (
          <li key={number} className="flex items-baseline justify-between gap-4 py-2.5">
            <span className="font-bold">{number}</span>
            <span className="truncate text-[20px]">{name}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
