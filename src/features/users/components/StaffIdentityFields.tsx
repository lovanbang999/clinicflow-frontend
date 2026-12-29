'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { needsLicense, type StaffFormErrors, type StaffFormValues } from '@/features/users/lib/staff-form';

type TextField = Exclude<keyof StaffFormValues, 'roles'>;

interface StaffIdentityFieldsProps {
  values: StaffFormValues;
  errors: StaffFormErrors;
  onChange: (field: TextField, value: string) => void;
}

const FIELDS: Array<{ name: TextField; type?: string; isWide?: boolean }> = [
  { name: 'fullName', isWide: true },
  { name: 'username' },
  { name: 'phone', type: 'tel' },
  { name: 'email', type: 'email', isWide: true },
];

const LICENSE_FIELDS: typeof FIELDS = [
  { name: 'licenseNumber' },
  { name: 'licenseIssuedAt', type: 'date' },
];

/** Who somebody is and how they sign in; the certificate only for roles that need one. */
export function StaffIdentityFields({ values, errors, onChange }: StaffIdentityFieldsProps) {
  const t = useTranslations('staff.form');
  const baseId = useId();
  const fields = needsLicense(values.roles) ? [...FIELDS, ...LICENSE_FIELDS] : FIELDS;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map(({ name, type = 'text', isWide }) => {
        const id = `${baseId}-${name}`;
        const error = errors[name];
        const hint = name === 'username' ? t('usernameHint') : undefined;
        return (
          <div key={name} className={isWide ? 'space-y-2 sm:col-span-2' : 'space-y-2'}>
            <Label htmlFor={id}>{t(name)}</Label>
            <Input
              id={id}
              type={type}
              value={values[name]}
              onChange={(event) => onChange(name, event.target.value)}
              autoComplete="off"
              aria-invalid={Boolean(error)}
              aria-describedby={error || hint ? `${id}-help` : undefined}
              className="h-10 rounded-xl"
            />
            {(error || hint) && (
              <p id={`${id}-help`} className={error ? 'text-xs text-destructive' : 'text-xs text-muted-foreground'}>
                {error ? t(`errors.${error}`) : hint}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
