'use client';

import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ArrowLeftIcon, EnvelopeSimpleIcon, EyeIcon, EyeSlashIcon, LockIcon, PhoneIcon, UserIcon } from '@phosphor-icons/react';

import { useAuth } from '@/features/auth/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { validateEmail, validatePassword, validatePhone } from '@/lib/utils/validators';
import { Spinner } from '@/components/ui/spinner';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { useRouter } from '@/i18n/navigation';
import { BRAND_NAME } from '@/lib/seo/site';
import { useErrorText } from '@/hooks/useErrorText';

export default function RegisterPage() {
  const router = useRouter();

  const t = useTranslations('auth.register');
  const tValidation = useTranslations('validation');
  const tFields = useTranslations('validation.fields');
  const tCommon = useTranslations('common');

  const { register, isLoading } = useAuth();
  const { fieldErrors } = useErrorText();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error when user types
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors = {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    };

    // Full Name validation
    if (!formData.fullName.trim()) {
      newErrors.fullName = tValidation('required', { field: tFields('fullName') });
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = tValidation('minLength', { field: tFields('fullName'), min: 2 });
    }

    // Email validation
    if (!formData.email) {
      newErrors.email = tValidation('required', { field: tFields('email') });
    } else if (!validateEmail(formData.email)) {
      newErrors.email = tValidation('email');
    }

    // PhoneIcon validation
    if (!formData.phone) {
      newErrors.phone = tValidation('required', { field: tFields('phoneNumber') });
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = tValidation('phone');
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = tValidation('required', { field: tFields('password') });
    } else if (!validatePassword(formData.password)) {
      newErrors.password = tValidation('minLength', { field: tFields('password'), min: 6 });
    }

    // Confirm Password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = tValidation('required', {
        field: tFields('confirmPassword'),
      });
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = tValidation('passwordMismatch');
    }

    setErrors(newErrors);
    return Object.values(newErrors).every((error) => !error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      await register({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      });
    } catch (error) {
      // useAuth shows the toast; what is wrong with a field goes next to it
      setErrors((current) => ({ ...current, ...fieldErrors(error) }));
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-surface">

      {/* Language Switcher - Top Right */}
      <div className="absolute top-4 right-4 z-10">
        <LanguageSwitcher />
      </div>

      {/* Back to Home - Top Left */}
      <div className="absolute top-4 left-4 z-10">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="flex items-center gap-2 rounded-lg bg-card px-3 py-2 text-sm font-medium text-muted-ink shadow-sm backdrop-blur hover:bg-card hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25 cursor-pointer"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          {tCommon('backToHome')}
        </button>
      </div>

      <div className="relative flex min-h-screen items-center justify-center p-4 py-12">
        <Card className="w-full max-w-md border border-border bg-card shadow-xl backdrop-blur supports-backdrop-filter:bg-card">
          <CardHeader className="space-y-3 text-center">
            {/* Logo */}
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl">
              <Image
                src="/logo.svg"
                alt={BRAND_NAME}
                width={56}
                height={56}
                className="object-contain"
                priority
              />
            </div>

            <div className="space-y-1">
              <CardTitle className="text-2xl font-semibold tracking-tight">
                {t('title')}
              </CardTitle>
              <CardDescription className="text-sm">{t('subtitle')}</CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-sm font-medium">
                  {t('fullName')} <span className="text-destructive">*</span>
                </Label>

                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder={t('fullNamePlaceholder')}
                    value={formData.fullName}
                    onChange={handleChange}
                    disabled={isLoading}
                    className={[
                      'h-11 pl-10',
                      'bg-card',
                      'focus-visible:ring-2 focus-visible:ring-lab/25',
                      errors.fullName ? 'border-destructive focus-visible:ring-destructive/25' : '',
                    ].join(' ')}
                  />
                </div>

                {errors.fullName && (
                  <p className="text-sm text-destructive">{errors.fullName}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  {t('email')} <span className="text-destructive">*</span>
                </Label>

                <div className="relative">
                  <EnvelopeSimpleIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isLoading}
                    className={[
                      'h-11 pl-10',
                      'bg-card',
                      'focus-visible:ring-2 focus-visible:ring-lab/25',
                      errors.email ? 'border-destructive focus-visible:ring-destructive/25' : '',
                    ].join(' ')}
                  />
                </div>

                {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
              </div>

              {/* PhoneIcon */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium">
                  {t('phoneNumber')} <span className="text-destructive">*</span>
                </Label>

                <div className="relative">
                  <PhoneIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder={t('phonePlaceholder')}
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={isLoading}
                    className={[
                      'h-11 pl-10',
                      'bg-card',
                      'focus-visible:ring-2 focus-visible:ring-lab/25',
                      errors.phone ? 'border-destructive focus-visible:ring-destructive/25' : '',
                    ].join(' ')}
                  />
                </div>

                {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">
                  {t('password')} <span className="text-destructive">*</span>
                </Label>

                <div className="relative">
                  <LockIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={isLoading}
                    className={[
                      'h-11 pl-10 pr-11',
                      'bg-card',
                      'focus-visible:ring-2 focus-visible:ring-lab/25',
                      errors.password ? 'border-destructive focus-visible:ring-destructive/25' : '',
                    ].join(' ')}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-muted-ink focus:outline-none focus:ring-2 focus:ring-lab/25 cursor-pointer"
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeIcon className="h-5 w-5" />
                    ) : (
                      <EyeSlashIcon className="h-5 w-5" />
                    )}
                  </button>
                </div>

                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-sm font-medium">
                  {t('confirmPassword')} <span className="text-destructive">*</span>
                </Label>

                <div className="relative">
                  <LockIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    disabled={isLoading}
                    className={[
                      'h-11 pl-10 pr-11',
                      'bg-card',
                      'focus-visible:ring-2 focus-visible:ring-lab/25',
                      errors.confirmPassword
                        ? 'border-destructive focus-visible:ring-destructive/25'
                        : '',
                    ].join(' ')}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-muted-ink focus:outline-none focus:ring-2 focus:ring-lab/25 cursor-pointer"
                    disabled={isLoading}
                  >
                    {showConfirmPassword ? (
                      <EyeIcon className="h-5 w-5" />
                    ) : (
                      <EyeSlashIcon className="h-5 w-5" />
                    )}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <p className="text-sm text-destructive">{errors.confirmPassword}</p>
                )}
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={isLoading}
                className="h-11 w-full rounded-xl bg-primary text-base font-medium shadow-sm hover:bg-primary/90 cursor-pointer"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <Spinner />
                    {t('registering')}
                  </span>
                ) : (
                  t('registerButton')
                )}
              </Button>

              {/* Divider */}
              <div className="relative py-1">
                <div className="h-px w-full bg-fill-strong" />
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
                  {tCommon('or')}
                </span>
              </div>

              {/* Login Link */}
              <div className="text-center text-sm text-muted-ink">
                {t('hasAccount')}{' '}
                <Link href="/login" className="font-semibold text-primary hover:underline">
                  {t('loginNow')}
                </Link>
              </div>
            </form>

            {/* Footer tiny note */}
            <p className="mt-5 text-center text-xs text-muted-foreground">
              {t('termsPrefix')}{' '}
              <Link href="/terms" className="hover:underline">
                {t('terms')}
              </Link>{' '}
              {t('and')}{' '}
              <Link href="/privacy" className="hover:underline">
                {t('privacy')}
              </Link>
              .
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
