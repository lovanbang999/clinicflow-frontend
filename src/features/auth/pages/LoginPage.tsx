'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ArrowLeftIcon } from '@phosphor-icons/react';
import { CheckField, SelectField, TextField } from '@/components/clinic/fields';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { LearningNotice } from '@/components/shared/LearningNotice';
import { BirthDateInput } from '@/components/ui/birth-date-input';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { useAction } from '@/hooks/useAction';
import { useErrorText } from '@/hooks/useErrorText';
import { useForm } from '@/hooks/useForm';
import { Link } from '@/i18n/navigation';
import { markActivity } from '@/lib/auth/idle';
import { BRAND_NAME } from '@/lib/seo/site';
import type { Gender } from '@/types/user';
import { authApi } from '../api/auth';
import { phoneApi, type SentCode } from '../api/phone';
import { CODE_LENGTH, CodeField } from '../components/CodeForm';
import { PasswordField } from '../components/PasswordField';

type Step = 'phone' | 'code' | 'account' | 'email';

/**
 * Patients sign in with a code sent to their phone. Accounts made with an email
 * keep working. `PublicRoute` opens the next page when the session appears.
 */
export default function LoginPage() {
  const t = useTranslations('phoneLogin');
  const { errorText } = useErrorText();
  const { run, isBusy } = useAction();
  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState<{ answer: SentCode; count: number } | null>(null);
  const [ticket, setTicket] = useState('');
  const [error, setError] = useState<string | null>(null);

  const goTo = (next: Step) => {
    setError(null);
    setStep(next);
  };
  const failed = (reason: Error) => setError(errorText(reason));

  const send = () => {
    if (!phone.trim()) return setError(t('needPhone'));
    void run(() => phoneApi.sendCode(phone), {
      isQuiet: true,
      onError: failed,
      then: (answer) => {
        setCode('');
        setSent((last) => ({ answer, count: (last?.count ?? 0) + 1 }));
        goTo('code');
      },
    });
  };
  const check = () => {
    if (code.length < CODE_LENGTH) return setError(t('needCode'));
    void run(() => phoneApi.signIn(phone, code), {
      isQuiet: true,
      onError: failed,
      then: (answer) => {
        if (!answer) return;
        setTicket(answer.ticket);
        goTo('account');
      },
    });
  };

  return (
    <div className="grid min-h-dvh bg-canvas p-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="relative overflow-hidden rounded-[28px] max-lg:hidden">
        <Image src="/images/patient/kham.jpg" alt="" fill priority sizes="(min-width: 1024px) 50vw, 1px" className="object-cover" />
      </div>
      <div className="flex flex-col px-3 sm:px-8">
        <LearningNotice className="pt-0" />
        <div className="flex items-center justify-between py-3">
          <Link href="/" className="focus-ring flex items-center gap-2.5 rounded-xl text-[17px] font-bold tracking-[-0.02em]">
            <Image src="/logo.svg" alt="" width={32} height={32} priority />
            {BRAND_NAME}
          </Link>
          <LanguageSwitcher />
        </div>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          {step !== 'phone' && (
            <button
              type="button"
              onClick={() => goTo('phone')}
              className="focus-ring mb-2 inline-flex min-h-11 items-center gap-1.5 self-start rounded-md font-medium text-muted-ink hover:text-primary"
            >
              <Icon icon={ArrowLeftIcon} size={18} />
              {t(step === 'email' ? 'usePhone' : 'otherPhone')}
            </button>
          )}
          <h1 className="text-[32px] font-bold leading-tight tracking-[-0.03em]">{t(`title.${step}`)}</h1>
          <p className="mt-2 text-muted-ink">
            {step === 'code' ? t('sentTo', { phone: sent?.answer.sentTo ?? '' }) : t(`subtitle.${step}`)}
          </p>
          <div className="mt-7">
            {step === 'phone' && (
              <Form onSubmit={send} submitLabel={t('send')} isBusy={isBusy}>
                <TextField
                  label={t('phone')}
                  hint={t('phoneHint')}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onValueChange={setPhone}
                  error={error}
                  maxLength={16}
                  autoFocus
                />
              </Form>
            )}
            {step === 'code' && sent && (
              <Form onSubmit={check} submitLabel={t('signIn')} isBusy={isBusy}>
                <CodeField
                  key={sent.count}
                  sent={sent.answer}
                  value={code}
                  onValueChange={setCode}
                  error={error}
                  onResend={send}
                  isBusy={isBusy}
                />
              </Form>
            )}
            {step === 'account' && <AccountForm ticket={ticket} />}
            {step === 'email' && <EmailForm />}
          </div>
          {step === 'phone' && (
            <div className="mt-6 grid justify-items-start gap-1 text-sm">
              <button
                type="button"
                onClick={() => goTo('email')}
                className="focus-ring rounded-md py-1.5 font-medium text-primary hover:underline"
              >
                {t('useEmail')}
              </button>
              <Link href="/staff/login" className="focus-ring rounded-md py-1.5 text-muted-ink hover:underline">
                {t('staff')}
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function Form({
  onSubmit,
  submitLabel,
  isBusy,
  error,
  children,
}: {
  onSubmit: () => void;
  submitLabel: string;
  isBusy: boolean;
  /** One that belongs to no single field. */
  error?: string | null;
  children: React.ReactNode;
}) {
  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      {children}
      {error && (
        <p role="alert" className="rounded-xl bg-destructive-soft px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={isBusy}>
        {submitLabel}
      </Button>
    </form>
  );
}

const GENDERS = ['FEMALE', 'MALE', 'OTHER'] as const;

/** The number is confirmed and new here. */
function AccountForm({ ticket }: { ticket: string }) {
  const t = useTranslations('phoneLogin.account');
  const tGender = useTranslations('domain.gender');
  const { errorText } = useErrorText();
  const { run, isBusy } = useAction();
  const [isChecked, setIsChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, set] = useForm({
    fullName: '',
    dateOfBirth: '',
    gender: '' as Gender | '',
    agrees: false,
    allowsReminders: true,
  });
  const { fullName, dateOfBirth, gender, agrees, allowsReminders } = form;

  const save = () => {
    setIsChecked(true);
    setError(null);
    if (fullName.trim().length < 2 || !dateOfBirth || !gender || !agrees) return;
    void run(
      () => phoneApi.register({ ticket, fullName: fullName.trim(), dateOfBirth, gender, agrees, allowsReminders }),
      { isQuiet: true, onError: (reason) => setError(errorText(reason)) },
    );
  };

  return (
    <Form onSubmit={save} submitLabel={t('save')} isBusy={isBusy} error={error}>
      <TextField
        label={t('fullName')}
        value={fullName}
        onValueChange={(next) => set({ fullName: next })}
        error={isChecked && fullName.trim().length < 2 && t('nameNeeded')}
        autoComplete="name"
        maxLength={100}
        autoFocus
      />
      <div>
        <BirthDateInput label={t('dateOfBirth')} value={dateOfBirth} onValueChange={(next) => set({ dateOfBirth: next })} />
        {isChecked && !dateOfBirth && (
          <p role="alert" className="mt-1.5 text-sm text-destructive">
            {t('birthNeeded')}
          </p>
        )}
        <p className="mt-1.5 text-sm text-muted-foreground">{t('ageHint')}</p>
      </div>
      <SelectField
        label={t('gender')}
        value={gender}
        onValueChange={(next) => set({ gender: next })}
        options={GENDERS.map((value) => ({ value, label: tGender(value) }))}
        placeholder={t('choose')}
        error={isChecked && !gender && t('genderNeeded')}
      />
      <div className="grid gap-3">
        <CheckField label={t('agrees')} checked={agrees} onCheckedChange={(next) => set({ agrees: next })} />
        {isChecked && !agrees && (
          <p role="alert" className="text-sm text-destructive">
            {t('agreeNeeded')}
          </p>
        )}
        <CheckField
          label={t('reminders')}
          checked={allowsReminders}
          onCheckedChange={(next) => set({ allowsReminders: next })}
        />
      </div>
      <p className="text-sm text-muted-foreground">{t('knownHint')}</p>
    </Form>
  );
}

/** Accounts from before the clinic used phone numbers. */
function EmailForm() {
  const t = useTranslations('phoneLogin.email');
  const { errorText } = useErrorText();
  const { run, isBusy } = useAction();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = () => {
    setIsChecked(true);
    setError(null);
    if (!email.trim() || !password) return;
    // Before the session appears, or an old mark would end it at once
    markActivity();
    void run(() => authApi.login({ email: email.trim(), password }), {
      isQuiet: true,
      onError: (reason) => setError(errorText(reason)),
    });
  };

  return (
    <Form onSubmit={signIn} submitLabel={t('signIn')} isBusy={isBusy} error={error}>
      <TextField
        label={t('email')}
        type="email"
        autoComplete="email"
        value={email}
        onValueChange={setEmail}
        error={isChecked && !email.trim() && t('emailNeeded')}
        autoFocus
      />
      <PasswordField
        label={t('password')}
        value={password}
        onChange={setPassword}
        autoComplete="current-password"
        showLabel={t('show')}
        hideLabel={t('hide')}
        error={isChecked && !password ? t('passwordNeeded') : undefined}
      />
      <Link href="/forgot-password" className="focus-ring justify-self-start rounded-md text-sm font-medium text-primary hover:underline">
        {t('forgot')}
      </Link>
    </Form>
  );
}
