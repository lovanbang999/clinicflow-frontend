'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { ArrowLeftIcon, ArrowsClockwiseIcon, EnvelopeOpenIcon } from '@phosphor-icons/react';

import { useAuth } from '@/features/auth/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useRouter } from '@/i18n/navigation';

const OTP_LENGTH = 6;
const RESEND_COUNTDOWN = 60; // seconds

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') ?? '';

  const t = useTranslations('auth.verify');
  const tCommon = useTranslations('common');

  const { verifyEmail, resendVerification, isLoading } = useAuth();

  // OTP digits state
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Resend countdown
  const [countdown, setCountdown] = useState(RESEND_COUNTDOWN);
  const [canResend, setCanResend] = useState(false);
  const [resending, setResending] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Start countdown on mount
  useEffect(() => {
    if (countdown <= 0) {
      setCanResend(true);
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // Focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Redirect to login after success
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => router.push('/login'), 2000);
      return () => clearTimeout(timer);
    }
  }, [success, router]);

  const focusNext = (index: number) => {
    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const focusPrev = (index: number) => {
    if (index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleChange = (index: number, value: string) => {
    // Accept only digits
    const digit = value.replace(/\D/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    setError('');

    if (digit) {
      focusNext(index);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (otp[index]) {
        const newOtp = [...otp];
        newOtp[index] = '';
        setOtp(newOtp);
      } else {
        focusPrev(index);
      }
    } else if (e.key === 'ArrowLeft') {
      focusPrev(index);
    } else if (e.key === 'ArrowRight') {
      focusNext(index);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;

    const newOtp = Array(OTP_LENGTH).fill('');
    for (let i = 0; i < pasted.length; i++) {
      newOtp[i] = pasted[i];
    }
    setOtp(newOtp);
    setError('');

    // Focus last filled or next empty
    const nextEmpty = pasted.length < OTP_LENGTH ? pasted.length : OTP_LENGTH - 1;
    inputRefs.current[nextEmpty]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = otp.join('');

    if (otpCode.length < OTP_LENGTH) {
      setError(t('incompleteOtp'));
      return;
    }

    try {
      await verifyEmail(email, otpCode);
      setSuccess(true);
    } catch {
      // Error toast shown in useAuth
      setOtp(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    }
  };

  const handleResend = useCallback(async () => {
    if (!canResend || resending) return;
    try {
      setResending(true);
      await resendVerification(email);
      setCountdown(RESEND_COUNTDOWN);
      setCanResend(false);
      setOtp(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    } catch {
      // Error toast already shown in useAuth
    } finally {
      setResending(false);
    }
  }, [canResend, resending, email, resendVerification]);

  const otpFilled = otp.every((d) => d !== '');

  return (
    <div className="relative min-h-screen overflow-hidden bg-surface">
      {/* Background blobs */}

      {/* Language Switcher */}
      <div className="absolute top-4 right-4 z-10">
        <LanguageSwitcher />
      </div>

      {/* Back to login */}
      <div className="absolute top-4 left-4 z-10">
        <button
          type="button"
          onClick={() => router.push('/login')}
          className="flex items-center gap-2 rounded-lg bg-card px-3 py-2 text-sm font-medium text-muted-ink shadow-sm backdrop-blur hover:bg-card hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25 cursor-pointer"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          {tCommon('backToLogin')}
        </button>
      </div>

      <div className="relative flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md border border-border bg-card shadow-xl backdrop-blur supports-backdrop-filter:bg-card">
          <CardHeader className="space-y-4 text-center pb-4">
            {/* Icon */}
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-soft ring-4 ring-primary/25">
              <EnvelopeOpenIcon className="h-7 w-7 text-primary" />
            </div>

            <div className="space-y-1">
              <CardTitle className="text-2xl font-semibold tracking-tight">
                {t('title')}
              </CardTitle>
              <CardDescription className="text-sm">
                {t('subtitle')}
              </CardDescription>
              {email && (
                <p className="mt-1 text-sm font-medium text-foreground break-all">
                  {email}
                </p>
              )}
            </div>
          </CardHeader>

          <CardContent>
            {success ? (
              /* ── Success state ── */
              <div className="flex flex-col items-center gap-3 py-6 text-center animate-in fade-in duration-500">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-soft">
                  <EnvelopeOpenIcon className="h-8 w-8 text-primary" />
                </div>
                <p className="text-lg font-semibold text-foreground">{t('success')}</p>
                <p className="text-sm text-muted-foreground">{t('successDescription')}</p>
                <p className="text-xs text-muted-foreground">{t('redirectingToLogin')}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* OTP Boxes */}
                <div className="space-y-2">
                  <div
                    className="flex justify-center gap-2 sm:gap-3"
                    onPaste={handlePaste}
                  >
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => { inputRefs.current[index] = el; }}
                        id={`otp-${index}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        disabled={isLoading}
                        autoComplete="one-time-code"
                        className={[
                          'h-12 w-10 sm:h-14 sm:w-12 rounded-xl border-2 text-center text-lg font-semibold',
                          'bg-card text-foreground outline-none transition-all duration-200',
                          'focus:border-primary focus:ring-2 focus:ring-primary/25',
                          digit ? 'border-primary bg-soft' : 'border-border',
                          error ? 'border-destructive bg-destructive-soft focus:border-destructive focus:ring-destructive/25' : '',
                          isLoading ? 'opacity-50 cursor-not-allowed' : '',
                        ].join(' ')}
                      />
                    ))}
                  </div>

                  {error && (
                    <p className="text-center text-sm text-destructive animate-in fade-in duration-200">
                      {error}
                    </p>
                  )}
                </div>

                {/* Submit */}
                <Button
                  type="submit"
                  disabled={isLoading || !otpFilled}
                  className="h-11 w-full rounded-xl bg-primary text-base font-medium shadow-sm hover:bg-primary/90 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Spinner />
                      {t('verifying')}
                    </span>
                  ) : (
                    t('verifyButton')
                  )}
                </Button>

                {/* Resend */}
                <div className="flex flex-col items-center gap-1 text-sm text-muted-foreground">
                  <span>{t('noCode')}</span>
                  {canResend ? (
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={resending}
                      className="flex items-center gap-1.5 font-semibold text-primary hover:underline disabled:opacity-50 cursor-pointer"
                    >
                      {resending ? (
                        <>
                          <ArrowsClockwiseIcon className="h-3.5 w-3.5 animate-spin" />
                          {t('resendingOtp')}
                        </>
                      ) : (
                        t('resendOtp')
                      )}
                    </button>
                  ) : (
                    <span className="text-muted-foreground">
                      {t('resendIn', { seconds: countdown })}
                    </span>
                  )}
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
