'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import {
  EMPTY_STAFF_FORM,
  toStaffForm,
  toStaffPayload,
  validateStaffForm,
  type StaffFormErrors,
} from '@/features/users/lib/staff-form';
import { STAFF_ROLES, type StaffRole } from '@/lib/auth/permissions';
import type { AdminCreateUserDto, User } from '@/types';
import { StaffIdentityFields } from './StaffIdentityFields';
import { fieldProblems } from '@/lib/utils/error-helper';

interface StaffFormDialogProps {
  /** Nobody means a new account. */
  user: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Rejects when it failed; the form then stays open. */
  onSave: (data: AdminCreateUserDto) => Promise<unknown>;
}

export function StaffFormDialog({ user, open, onOpenChange, onSave }: StaffFormDialogProps) {
  const t = useTranslations('staff.form');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t(user ? 'editTitle' : 'addTitle')}</DialogTitle>
        </DialogHeader>
        {/* Mounted with the dialog, so every opening starts from fresh values */}
        <StaffForm user={user} onSave={onSave} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function StaffForm({
  user,
  onSave,
  onClose,
}: Pick<StaffFormDialogProps, 'user' | 'onSave'> & { onClose: () => void }) {
  const t = useTranslations('staff');
  const tRoles = useTranslations('domain.roles');
  const [values, setValues] = useState(() => (user ? toStaffForm(user) : EMPTY_STAFF_FORM));
  const [errors, setErrors] = useState<StaffFormErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  const toggleRole = (role: StaffRole) => {
    setErrors((current) => ({ ...current, roles: undefined }));
    setValues((current) => ({
      ...current,
      roles: STAFF_ROLES.filter((item) =>
        item === role ? !current.roles.includes(role) : current.roles.includes(item),
      ),
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validateStaffForm(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      await onSave(toStaffPayload(values));
      onClose();
    } catch (error) {
      // The caller shows a toast. Each refused field gets its own rule next to it
      setErrors(
        Object.fromEntries(
          fieldProblems(error)
            .filter(({ field }) => field in values)
            .map(({ field }) => [field, field]),
        ),
      );
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <fieldset aria-describedby={errors.roles ? 'staff-roles-error' : 'staff-roles-hint'}>
        <legend className="text-sm font-medium">{t('form.roles')}</legend>
        <p id="staff-roles-hint" className="mt-1 text-xs text-muted-foreground">
          {t('form.rolesHint')}
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {STAFF_ROLES.map((role) => (
            <label
              key={role}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 transition-colors hover:bg-surface has-data-[state=checked]:border-primary has-data-[state=checked]:bg-soft"
            >
              <Checkbox
                checked={values.roles.includes(role)}
                onCheckedChange={() => toggleRole(role)}
                className="mt-0.5"
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-foreground">{tRoles(role)}</span>
                <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                  {t(`roleHints.${role}`)}
                </span>
              </span>
            </label>
          ))}
        </div>
        {errors.roles && (
          <p id="staff-roles-error" className="mt-2 text-xs text-destructive">
            {t(`form.errors.${errors.roles}`)}
          </p>
        )}
      </fieldset>

      <StaffIdentityFields
        values={values}
        errors={errors}
        onChange={(field, value) => {
          setValues((current) => ({ ...current, [field]: value }));
          setErrors((current) => ({ ...current, [field]: undefined }));
        }}
      />

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
          {t('form.cancel')}
        </Button>
        <Button type="submit" disabled={isSaving} className="bg-primary hover:bg-primary/90">
          {isSaving && <Spinner />}
          {t(isSaving ? 'form.saving' : user ? 'form.save' : 'form.create')}
        </Button>
      </DialogFooter>
    </form>
  );
}
