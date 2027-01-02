'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowLeftIcon, CheckCircleIcon, KeyIcon, ShieldCheckIcon } from '@phosphor-icons/react';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';

// Step components
import { StepEmail } from '@/features/auth/components/forgot-password/StepEmail';
import { StepOtp } from '@/features/auth/components/forgot-password/StepOtp';
import { StepResetPassword } from '@/features/auth/components/forgot-password/StepResetPassword';
import { StepDone } from '@/features/auth/components/forgot-password/StepDone';
import { StepIndicator } from '@/features/auth/components/forgot-password/StepIndicator';
import { type Step, STEP_INDEX } from '@/features/auth/components/forgot-password/types';

// Back-button shared style
const BACK_BTN_CLASS =
  'flex items-center gap-2 rounded-lg bg-card px-3 py-2 text-sm font-medium ' +
  'text-muted-ink shadow-sm backdrop-blur hover:bg-card hover:text-foreground ' +
  'focus:outline-none focus:ring-2 focus:ring-primary/25 cursor-pointer';

// Page
export default function ForgotPasswordPage() {
  const router = useRouter();
  const t = useTranslations('auth.forgotPassword');
  const tCommon = useTranslations('common');

  const { forgotPassword, verifyResetOtp, resetPassword, isLoading } = useAuth();

  // Shared state that steps need to hand off
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState(''); // captured after step 2

  const stepIndex = STEP_INDEX[step];

  // Step navigation
  const goBack = () => {
    if (step === 'otp') setStep('email');
    else if (step === 'reset') setStep('otp');
  };

  // Render
  return (
    <div className="relative min-h-screen overflow-hidden bg-surface">
      {/* Background blobs */}

      {/* Language Switcher */}
      <div className="absolute top-4 right-4 z-10">
        <LanguageSwitcher />
      </div>

      {/* Back Button */}
      {step !== 'done' && (
        <div className="absolute top-4 left-4 z-10">
          {step === 'email' ? (
            <button type="button" onClick={() => router.push('/login')} className={BACK_BTN_CLASS}>
              <ArrowLeftIcon className="h-4 w-4" />
              {tCommon('backToLogin')}
            </button>
          ) : (
            <button type="button" onClick={goBack} className={BACK_BTN_CLASS}>
              <ArrowLeftIcon className="h-4 w-4" />
              {tCommon('back')}
            </button>
          )}
        </div>
      )}

      <div className="relative flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md border border-border bg-card shadow-xl backdrop-blur supports-backdrop-filter:bg-card">

          {/* Card Header */}
          <CardHeader className="space-y-4 text-center pb-4">
            {/* Step icon */}
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-soft ring-4 ring-primary/25">
              {step === 'done'
                ? <CheckCircleIcon className="h-7 w-7 text-done" />
                : step === 'otp'
                  ? <ShieldCheckIcon className="h-7 w-7 text-primary" />
                  : <KeyIcon className="h-7 w-7 text-primary" />
              }
            </div>

            {/* Step progress dots */}
            {step !== 'done' && <StepIndicator currentIndex={stepIndex} />}

            {/* Title + subtitle */}
            <div className="space-y-1">
              <CardTitle className="text-2xl font-semibold tracking-tight">
                {step === 'email' && t('title')}
                {step === 'otp' && t('verifyOtpTitle')}
                {step === 'reset' && t('resetTitle')}
                {step === 'done' && t('resetSuccess')}
              </CardTitle>
              <CardDescription className="text-sm">
                {step === 'email' && t('subtitle')}
                {step === 'otp' && (
                  <>{t('verifyOtpSubtitle')}{' '}
                    <span className="font-medium text-muted-ink break-all">{email}</span>
                  </>
                )}
                {step === 'reset' && t('resetSubtitle')}
                {step === 'done' && t('resetSuccessDescription')}
              </CardDescription>
            </div>
          </CardHeader>

          {/* Card Content (active step) */}
          <CardContent>
            {step === 'email' && (
              <StepEmail
                email={email}
                onChange={setEmail}
                isLoading={isLoading}
                onSubmitApi={forgotPassword}
                onSuccess={() => setStep('otp')}
              />
            )}

            {step === 'otp' && (
              <StepOtp
                email={email}
                isLoading={isLoading}
                onVerifyApi={verifyResetOtp}
                onResendApi={forgotPassword}
                onSuccess={(code) => {
                  setOtpCode(code);
                  setStep('reset');
                }}
              />
            )}

            {step === 'reset' && (
              <StepResetPassword
                email={email}
                otpCode={otpCode}
                isLoading={isLoading}
                onSubmitApi={resetPassword}
                onSuccess={() => setStep('done')}
              />
            )}

            {step === 'done' && (
              <StepDone onGoToLogin={() => router.push('/login')} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
