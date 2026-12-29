'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { authApi } from '@/features/auth/api/auth';
import { useRouter } from '@/i18n/navigation';
import { IDLE_LIMIT_MS, IDLE_WARNING_MS, idleFor, markActivity } from '@/lib/auth/idle';

const ACTIVITY_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'];
/** Moving the mouse fires all the time; writing it down this often is enough. */
const WRITE_EVERY_MS = 5_000;

/** Signs staff out when nobody touches the page, after asking first. */
export function IdleLogout() {
  const t = useTranslations('staff.idle');
  const router = useRouter();
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const isAsking = secondsLeft !== null;

  useEffect(() => {
    // While the question is open only the button counts as an answer
    if (isAsking) return;
    let lastWrite = 0;
    const onActivity = () => {
      if (Date.now() - lastWrite < WRITE_EVERY_MS) return;
      lastWrite = Date.now();
      markActivity(lastWrite);
    };
    onActivity();
    ACTIVITY_EVENTS.forEach((name) =>
      window.addEventListener(name, onActivity, { passive: true }),
    );
    return () =>
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, onActivity));
  }, [isAsking]);

  useEffect(() => {
    let isLeaving = false;
    const timer = setInterval(() => {
      const left = IDLE_LIMIT_MS - idleFor();
      if (left > IDLE_WARNING_MS) return setSecondsLeft(null);
      if (left > 0) return setSecondsLeft(Math.ceil(left / 1000));
      if (isLeaving) return;
      isLeaving = true;
      void authApi.logout().then(() => router.push('/staff/login?reason=idle'));
    }, 1000);
    return () => clearInterval(timer);
  }, [router]);

  return (
    <AlertDialog open={isAsking}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('title')}</AlertDialogTitle>
          <AlertDialogDescription>
            {t('description', { seconds: secondsLeft ?? 0 })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction
            className="cursor-pointer bg-[#0f75bd] hover:bg-[#0b5c96]"
            onClick={() => {
              markActivity();
              setSecondsLeft(null);
            }}
          >
            {t('stay')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
