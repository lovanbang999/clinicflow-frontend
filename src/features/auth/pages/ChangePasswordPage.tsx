'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { SignOutIcon } from '@phosphor-icons/react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { AuthFrame } from '@/features/auth/components/AuthFrame';
import { PasswordField } from '@/features/auth/components/PasswordField';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { usersApi } from '@/features/users/api/users';
import { ApiError } from '@/lib/api/client';
import { useAuthStore } from '@/lib/store/authStore';

const MIN_LENGTH = 8;

type Field = 'currentPassword' | 'newPassword' | 'confirmPassword';

const EMPTY: Record<Field, string> = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

/** Whoever has a temporary password stops here first, patients and staff alike. */
export default function ChangePasswordPage() {
  const t = useTranslations('auth.changePassword');
  const tValidation = useTranslations('validation');
  const { logout } = useAuth();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const found: Partial<Record<Field, string>> = {};
    for (const field of Object.keys(EMPTY) as Field[]) {
      if (!values[field]) found[field] = tValidation('required', { field: t(field) });
    }
    if (!found.newPassword && values.newPassword.length < MIN_LENGTH) {
      found.newPassword = t('passwordTooShort');
    } else if (!found.newPassword && values.newPassword === values.currentPassword) {
      found.newPassword = t('passwordSameAsOld');
    }
    if (!found.confirmPassword && values.confirmPassword !== values.newPassword) {
      found.confirmPassword = t('passwordMismatch');
    }
    return found;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSubmitting(true);
    try {
      await usersApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success(t('success'));
      // `PublicRoute` sees the change and opens the first screen
      const { user, setUser } = useAuthStore.getState();
      if (user) setUser({ ...user, isPasswordTemp: false });
    } catch (error) {
      setIsSubmitting(false);
      if (error instanceof ApiError && error.messageCode === 'AUTH.LOGIN.INVALID_CREDENTIALS') {
        setErrors({ currentPassword: t('wrongCurrent') });
      } else {
        toast.error(t('failed'));
      }
    }
  };

  const field = (name: Field) => (
    <PasswordField
      label={t(name)}
      value={values[name]}
      onChange={(value) => setValues((current) => ({ ...current, [name]: value }))}
      autoComplete={name === 'currentPassword' ? 'current-password' : 'new-password'}
      showLabel={t('showPassword')}
      hideLabel={t('hidePassword')}
      error={errors[name]}
      disabled={isSubmitting}
    />
  );

  return (
    <AuthFrame
      title={t('title')}
      subtitle={t('subtitle')}
      action={
        <Button variant="outline" size="sm" onClick={() => void logout()}>
          <SignOutIcon />
          {t('logoutButton')}
        </Button>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {field('currentPassword')}
        {field('newPassword')}
        {field('confirmPassword')}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 w-full rounded-xl bg-[#0f75bd] text-base hover:bg-[#0b5c96]"
        >
          {isSubmitting && <Spinner />}
          {isSubmitting ? t('submitting') : t('submitButton')}
        </Button>
      </form>
    </AuthFrame>
  );
}
