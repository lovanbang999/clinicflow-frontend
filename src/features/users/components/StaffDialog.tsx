'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  CheckField,
  DateField,
  MoneyField,
  SelectField,
  TextField,
} from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { priceListApi } from '@/features/catalogue/api/price-list';
import { adminRoomsApi, type RoomType } from '@/features/rooms/api/admin-rooms';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useForm } from '@/hooks/useForm';
import { STAFF_ROLES, type StaffRole } from '@/lib/auth/permissions';
import { fieldProblems } from '@/lib/utils/error-helper';
import { teamApi, type TeamMember } from '../api/team';
import {
  EMPTY_STAFF_FORM,
  needsLicense,
  suggestUsername,
  toStaffForm,
  validateStaffForm,
  type StaffFormErrors,
  type StaffFormValues,
  toStaffPayload,
} from '../lib/staff-form';

/** Where a doctor can see patients. */
const DOCTOR_ROOMS: readonly RoomType[] = ['CONSULTATION', 'ULTRASOUND', 'PROCEDURE'];

export interface NewAccount {
  id: string;
  fullName: string;
  username: string;
  password: string;
  isDoctor: boolean;
}

interface StaffDialogProps {
  /** Nobody means a new account. */
  member: TeamMember | null;
  taken: readonly string[];
  onClose: () => void;
  /** With the temporary password when the account is new. */
  onDone: (account?: NewAccount) => void;
}

const NO_ROOM = 'NONE';
const MAX_YEARS = 70;
const listOf = (text: string, separator = ',') => [
  ...new Set(
    text
      .split(separator)
      .map((part) => part.trim())
      .filter(Boolean),
  ),
];

interface DoctorForm {
  specialties: string;
  roomId: string;
  fee: number | null;
  serviceIds: string[];
  qualifications: string;
  years: string;
  bio: string;
}

function DoctorFields({
  form,
  set,
  isNew,
}: {
  form: DoctorForm;
  set: (change: Partial<DoctorForm>) => void;
  isNew: boolean;
}) {
  const t = useTranslations('team.form');
  const { data } = useApiData(
    async () => {
      const [rooms, services] = await Promise.all([
        adminRoomsApi.getActiveRooms(),
        priceListApi.services(),
      ]);
      return { rooms, services: services.filter(({ isActive }) => isActive) };
    },
    null,
    [],
  );

  const rooms = (data?.rooms ?? []).filter(
    ({ id, type }) => DOCTOR_ROOMS.includes(type) || id === form.roomId,
  );

  return (
    <fieldset className="grid gap-4 rounded-2xl bg-muted p-4 [--field:var(--card)]">
      <legend className="sr-only">{t('doctor')}</legend>
      <p aria-hidden className="font-semibold">
        {t('doctor')}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          className="sm:col-span-2"
          label={t('specialties')}
          hint={t('specialtiesHint')}
          value={form.specialties}
          onValueChange={(specialties) => set({ specialties })}
          maxLength={400}
        />
        <SelectField
          label={t('room')}
          value={form.roomId}
          onValueChange={(roomId) => set({ roomId })}
          options={[
            { value: NO_ROOM, label: t('noRoom') },
            ...rooms.map(({ id, name }) => ({ value: id, label: name })),
          ]}
        />
        {isNew ? (
          <MoneyField label={t('fee')} value={form.fee} onValueChange={(fee) => set({ fee })} />
        ) : (
          <p className="self-end text-sm text-muted-foreground sm:pb-3">{t('feeLater')}</p>
        )}
      </div>
      <div role="group" aria-label={t('services')} className="grid gap-2">
        <p aria-hidden className="text-sm leading-none font-medium">
          {t('services')}
        </p>
        <div className="grid max-h-52 gap-3 overflow-y-auto rounded-xl bg-card p-3.5 sm:grid-cols-2">
          {data?.services.map(({ id, name }) => (
            <CheckField
              key={id}
              label={name}
              checked={form.serviceIds.includes(id)}
              onCheckedChange={(checked) =>
                set({
                  serviceIds: checked
                    ? [...form.serviceIds, id]
                    : form.serviceIds.filter((one) => one !== id),
                })
              }
            />
          ))}
          {data?.services.length === 0 && (
            <p className="text-sm text-muted-foreground">{t('noServices')}</p>
          )}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          className="sm:col-span-2"
          label={t('bio')}
          hint={t('publicHint')}
          rows={3}
          maxLength={1000}
          value={form.bio}
          onValueChange={(bio) => set({ bio })}
        />
        <TextField
          label={t('qualifications')}
          hint={t('qualificationsHint')}
          rows={2}
          maxLength={1000}
          value={form.qualifications}
          onValueChange={(qualifications) => set({ qualifications })}
        />
        <TextField
          className="self-start"
          label={t('years')}
          inputMode="numeric"
          maxLength={2}
          value={form.years}
          onValueChange={(years) => set({ years })}
        />
      </div>
      {isNew && <p className="text-sm text-muted-foreground">{t('hoursNext')}</p>}
    </fieldset>
  );
}

/** Who somebody is, what they may do and, for a doctor, where and what they examine. */
export function StaffDialog({ member, taken, onClose, onDone }: StaffDialogProps) {
  const t = useTranslations('team.form');
  const tStaff = useTranslations('staff');
  const tRoles = useTranslations('domain.roles');
  const { run, isBusy } = useAction();
  const [form, set] = useForm<StaffFormValues>(() =>
    member ? toStaffForm(member) : EMPTY_STAFF_FORM,
  );
  const [doctor, setDoctor] = useForm<DoctorForm>(() => ({
    specialties: member?.doctor?.specialties.join(', ') ?? '',
    roomId: member?.doctor?.room?.id ?? NO_ROOM,
    fee: null,
    serviceIds: member?.doctor?.serviceIds ?? [],
    qualifications: member?.doctor?.qualifications.join('\n') ?? '',
    years: String(member?.doctor?.yearsOfExperience ?? 0),
    bio: member?.doctor?.bio ?? '',
  }));
  const [errors, setErrors] = useState<StaffFormErrors>({});
  const [ownUsername, setOwnUsername] = useState(!!member);
  const isDoctor = form.roles.includes('DOCTOR');
  const isNewDoctor = isDoctor && !member?.doctor;

  const change = (part: Partial<StaffFormValues>) => {
    set(part);
    setErrors((now) => ({
      ...now,
      ...Object.fromEntries(Object.keys(part).map((key) => [key, undefined])),
    }));
  };
  const setRole = (role: StaffRole, isOn: boolean) =>
    change({
      roles: STAFF_ROLES.filter((one) => (one === role ? isOn : form.roles.includes(one))),
    });
  const errorOf = (field: keyof StaffFormValues) => {
    const error = errors[field];
    return error && tStaff(`form.errors.${error}`);
  };

  const doctorProblem = () => {
    if (!isDoctor) return null;
    if (!listOf(doctor.specialties).length) return t('needSpecialty');
    if (!member && !doctor.fee) return t('needFee');
    return (
      !(/^\d{1,2}$/.test(doctor.years) && Number(doctor.years) <= MAX_YEARS) && t('yearsWrong')
    );
  };

  const save = () => {
    const found = validateStaffForm(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const input = {
      ...toStaffPayload(form),
      ...(isDoctor && {
        doctor: {
          specialties: listOf(doctor.specialties),
          roomId: doctor.roomId === NO_ROOM ? undefined : doctor.roomId,
          serviceIds: doctor.serviceIds,
          fee: member ? undefined : (doctor.fee ?? undefined),
          qualifications: listOf(doctor.qualifications, '\n'),
          yearsOfExperience: Number(doctor.years),
          bio: doctor.bio.trim(),
        },
      }),
    };
    // Each refused field gets its own rule next to it, and the toast says why
    const onError = (error: Error) =>
      setErrors(
        Object.fromEntries(
          fieldProblems(error)
            .filter(({ field }) => field in form)
            .map(({ field }) => [field, field]),
        ),
      );
    if (member)
      return run(() => teamApi.update(member.id, input), {
        done: t('saved'),
        then: () => onDone(),
        onError,
      });
    return run(() => teamApi.create(input), {
      then: ({ id, temporaryPassword }) =>
        onDone({
          id,
          fullName: input.fullName,
          username: input.username,
          password: temporaryPassword,
          isDoctor,
        }),
      onError,
    });
  };

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={member ? tStaff('form.editTitle') : tStaff('form.addTitle')}
      submitLabel={member ? t('save') : tStaff('form.create')}
      isBusy={isBusy}
      blocked={doctorProblem()}
      onSubmit={() => void save()}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={tStaff('form.fullName')}
          value={form.fullName}
          error={errorOf('fullName')}
          autoFocus={!member}
          onValueChange={(fullName) =>
            change({
              fullName,
              ...(!ownUsername && { username: suggestUsername(fullName, taken) }),
            })
          }
        />
        <TextField
          label={tStaff('form.username')}
          hint={tStaff('form.usernameHint')}
          value={form.username}
          error={errorOf('username')}
          onValueChange={(username) => {
            setOwnUsername(username !== '');
            change({ username });
          }}
        />
        <TextField
          label={t('email')}
          type="email"
          value={form.email}
          error={errorOf('email')}
          onValueChange={(email) => change({ email })}
        />
        <TextField
          label={tStaff('form.phone')}
          type="tel"
          value={form.phone}
          error={errorOf('phone')}
          onValueChange={(phone) => change({ phone })}
        />
      </div>

      <fieldset className="grid gap-3">
        <legend className="mb-3 font-semibold">{tStaff('form.roles')}</legend>
        <p className="-mt-2 text-sm text-muted-foreground">
          {tStaff('form.rolesHint')} {t('one')}
        </p>
        <div className="grid gap-x-5 gap-y-3.5 sm:grid-cols-2">
          {STAFF_ROLES.map((role) => (
            <CheckField
              key={role}
              label={<span className="font-medium">{tRoles(role)}</span>}
              hint={tStaff(`roleHints.${role}`)}
              checked={form.roles.includes(role)}
              onCheckedChange={(isOn) => setRole(role, isOn)}
            />
          ))}
        </div>
        {errors.roles && (
          <p role="alert" className="text-sm text-destructive">
            {errorOf('roles')}
          </p>
        )}
      </fieldset>

      {needsLicense(form.roles) && (
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label={t('license')}
            value={form.licenseNumber}
            error={errorOf('licenseNumber')}
            onValueChange={(licenseNumber) => change({ licenseNumber })}
          />
          <DateField
            label={tStaff('form.licenseIssuedAt')}
            value={form.licenseIssuedAt}
            error={errorOf('licenseIssuedAt')}
            onValueChange={(licenseIssuedAt) => change({ licenseIssuedAt })}
          />
          {isDoctor && (
            <TextField
              className="sm:col-span-2"
              label={t('prescriberCode')}
              hint={t('prescriberCodeHint')}
              value={form.prescriberCode}
              onValueChange={(prescriberCode) => change({ prescriberCode })}
              maxLength={50}
            />
          )}
        </div>
      )}
      {isDoctor && <DoctorFields form={doctor} set={setDoctor} isNew={isNewDoctor && !member} />}
      {!member && <p className="text-sm text-muted-foreground">{t('after')}</p>}
    </FormDialog>
  );
}
