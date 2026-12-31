'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { FormDialog } from '@/components/clinic/FormDialog';
import { TextField } from '@/components/clinic/fields';
import { useAction } from '@/hooks/useAction';
import { useErrorText } from '@/hooks/useErrorText';
import { useAuthStore } from '@/lib/store/authStore';
import { phoneApi, type SentCode } from '../api/phone';
import { CODE_LENGTH, CodeField } from './CodeForm';

/** Confirms the number somebody signs in with, or changes it. */
export function PhoneDialog({ onClose, onDone }: { onClose: () => void; onDone?: () => void }) {
  const t = useTranslations('phoneLogin');
  const { errorText } = useErrorText();
  const { run, isBusy } = useAction();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState<{ answer: SentCode; count: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = () =>
    void run(() => phoneApi.sendCode(phone), {
      isQuiet: true,
      onError: (reason) => setError(errorText(reason)),
      then: (answer) => {
        setError(null);
        setCode('');
        setSent((last) => ({ answer, count: (last?.count ?? 0) + 1 }));
      },
    });
  const confirm = () =>
    void run(() => phoneApi.confirm(phone, code), {
      isQuiet: true,
      done: t('confirmed'),
      onError: (reason) => setError(errorText(reason)),
      then: () => {
        const { user, setUser } = useAuthStore.getState();
        if (user) setUser({ ...user, phoneConfirmed: true });
        onDone?.();
        onClose();
      },
    });

  return (
    <FormDialog
      isOpen
      onOpenChange={onClose}
      title={t('dialogTitle')}
      description={sent ? t('sentTo', { phone: sent.answer.sentTo }) : t('dialogText')}
      submitLabel={t(sent ? 'confirm' : 'send')}
      isBusy={isBusy}
      blocked={sent ? code.length < CODE_LENGTH && t('needCode') : !phone.trim() && t('needPhone')}
      onSubmit={sent ? confirm : send}
    >
      {sent ? (
        <CodeField
          key={sent.count}
          sent={sent.answer}
          value={code}
          onValueChange={setCode}
          error={error}
          onResend={send}
          isBusy={isBusy}
        />
      ) : (
        <TextField
          label={t('phone')}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={phone}
          onValueChange={setPhone}
          error={error}
          maxLength={16}
          autoFocus
        />
      )}
    </FormDialog>
  );
}
