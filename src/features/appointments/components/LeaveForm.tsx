'use client';

import { useTranslations } from 'next-intl';
import { DateField, SelectField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useForm } from '@/hooks/useForm';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import type { CalendarDoctor, DayPart } from '../api/appointments';
import { leavesApi } from '../api/leaves';

const CLINIC = 'clinic';
const ALL_DAY = 'ALL';

interface LeaveFormProps {
  /** Only the owner chooses who. Everybody else asks for themselves. */
  mayChoose: boolean;
  ownId: string;
  doctors: readonly CalendarDoctor[];
  onClose: () => void;
  onDone: () => void;
}

export function LeaveForm({ mayChoose, ownId, doctors, onClose, onDone }: LeaveFormProps) {
  const t = useTranslations('rota');
  const tCare = useTranslations('care');
  const doctorName = useDoctorName();
  const today = getClinicDateString();
  const [form, set] = useForm({
    who: mayChoose ? CLINIC : ownId,
    from: today,
    to: today,
    part: ALL_DAY as DayPart | typeof ALL_DAY,
    reason: '',
  });
  const { run, isBusy } = useAction();
  const period = {
    doctorId: form.who === CLINIC ? undefined : form.who,
    from: form.from,
    to: form.to,
    part: form.part === ALL_DAY ? undefined : form.part,
  };
  const isPeriod = !!form.from && form.to >= form.from;
  const { data: preview } = useApiData(
    () => (isPeriod ? leavesApi.preview(period) : Promise.resolve(null)),
    null,
    [form.who, form.from, form.to, form.part],
  );

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t(mayChoose ? 'add' : 'ask')}
      submitLabel={mayChoose ? t('add') : t('form.send')}
      isBusy={isBusy}
      blocked={
        (!isPeriod && t('form.days')) ||
        (form.reason.trim().length < 3 && tCare('tooShort', { min: 3 }))
      }
      onSubmit={() =>
        run(() => leavesApi.ask({ ...period, reason: form.reason.trim() }), {
          done: t(mayChoose ? 'form.added' : 'form.sent'),
          then: () => {
            onClose();
            onDone();
          },
        })
      }
    >
      {mayChoose && (
        <SelectField
          label={t('form.who')}
          value={form.who}
          onValueChange={(who) => set({ who })}
          options={[
            { value: CLINIC, label: t('clinic') },
            ...doctors.map(({ id, fullName }) => ({ value: id, label: doctorName(fullName) })),
          ]}
        />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <DateField
          label={t('form.from')}
          min={today}
          value={form.from}
          onValueChange={(from) => set({ from, to: form.to < from ? from : form.to })}
        />
        <DateField
          label={t('form.to')}
          min={form.from}
          value={form.to}
          onValueChange={(to) => set({ to })}
        />
      </div>
      <SelectField
        label={t('form.part')}
        value={form.part}
        onValueChange={(part) => set({ part })}
        options={([ALL_DAY, 'MORNING', 'AFTERNOON'] as const).map((value) => ({
          value,
          label: t(`part.${value}`),
        }))}
      />
      <TextField
        label={t('form.reason')}
        hint={!mayChoose && t('form.private')}
        value={form.reason}
        onValueChange={(reason) => set({ reason })}
        maxLength={500}
      />
      {preview && (
        <Notice
          tone={preview.count ? 'warn' : 'info'}
          title={preview.count ? t('form.hit', { count: preview.count }) : t('form.noHit')}
        />
      )}
    </FormDialog>
  );
}
