'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

import { AuthFrame } from '@/features/auth/components/AuthFrame';
import { BackLink } from '@/components/core/TextLink';
import { useAuth } from '@/features/auth/hooks/useAuth';

// Step components
import { StepEmail } from '@/features/auth/components/forgot-password/StepEmail';
import { StepOtp } from '@/features/auth/components/forgot-password/StepOtp';
import { StepResetPassword } from '@/features/auth/components/forgot-password/StepResetPassword';
import { StepDone } from '@/features/auth/components/forgot-password/StepDone';
import { StepIndicator } from '@/features/auth/components/forgot-password/StepIndicator';
import { type Step, STEP_INDEX } from '@/features/auth/components/forgot-password/types';

export default function ForgotPasswordPage() {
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

  const title = {
    email: 'title',
    otp: 'verifyOtpTitle',
    reset: 'resetTitle',
    done: 'resetSuccess',
  } as const;
  const text = {
    email: t('subtitle'),
    otp: `${t('verifyOtpSubtitle')} ${email}`,
    reset: t('resetSubtitle'),
    done: t('resetSuccessDescription'),
  };

  return (
    <AuthFrame title={t(title[step])} subtitle={text[step]}>
      <div className="grid gap-5">
        {step !== 'done' && <StepIndicator currentIndex={stepIndex} />}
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
        {step === 'done' && <StepDone />}
        {step === 'email' && (
          <BackLink href="/login" className="justify-self-start">
            {tCommon('backToLogin')}
          </BackLink>
        )}
        {(step === 'otp' || step === 'reset') && (
          <BackLink onClick={goBack} className="justify-self-start">
            {tCommon('back')}
          </BackLink>
        )}
      </div>
    </AuthFrame>
  );
}
