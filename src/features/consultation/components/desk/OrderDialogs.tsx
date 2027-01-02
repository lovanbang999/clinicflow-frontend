'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckField, ChoiceField, SelectField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { DataState } from '@/components/core/DataState';
import { SearchBox } from '@/components/core/SearchBox';
import { servicesApi } from '@/features/services/api/services';
import { visitsApi } from '@/features/visits/api/visits';
import { PregnancyDialog } from '@/features/visits/components/PregnancyDialog';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import { useTestName } from '@/hooks/useTestName';
import { useToggleSet } from '@/hooks/useToggleSet';
import { useAuthStore } from '@/lib/store/authStore';
import { matchesText } from '@/lib/utils/search-text';
import type { Service, VisitDetail } from '@/types';

interface OrderDialogProps {
  visit: VisitDetail;
  onClose: () => void;
  onDone: (visit: VisitDetail) => void;
}

const wasOrdered = (visit: VisitDetail, { id }: Service) =>
  visit.orders.some(({ serviceId, progress }) => serviceId === id && progress !== 'NOT_DONE');

/** Tests and pictures. X-rays need the question about pregnancy first. */
export function OrderDialog({ visit, onClose, onDone }: OrderDialogProps) {
  const t = useTranslations('consult.orders');
  const tCare = useTranslations('care');
  const format = useFormat();
  const testName = useTestName();
  const { run, isBusy } = useAction();
  const [query, setQuery] = useState('');
  const { values: chosen, toggle } = useToggleSet<string>();
  const [form, set] = useForm({ note: '', repeat: '', radiation: '' });
  const [pregnant, setPregnant] = useState(visit.pregnant ?? null);
  const [isAsking, setIsAsking] = useState(false);
  const services = useApiData<Service[]>(
    () => servicesApi.getAll({ isActive: true, performedBy: 'TECHNICIAN' }),
    [],
  );

  const tests = services.data.filter(({ isProcedure }) => !isProcedure);
  const picked = tests.filter(({ id }) => chosen.has(id));
  const nameOf = (service: Service) => testName({ testName: service.name, service });
  const shown = tests.filter(
    (service) => matchesText(nameOf(service), query) || chosen.has(service.id),
  );
  const repeated = picked.filter((service) => wasOrdered(visit, service));
  const hasRays =
    picked.some(({ radiation }) => radiation) && visit.patientProfile.gender === 'FEMALE';
  const needsRadiationReason = hasRays && pregnant === true;

  const send = () =>
    run(
      () =>
        visitsApi.order(
          visit.id,
          picked.map((service) => ({
            serviceId: service.id,
            note: form.note.trim() || undefined,
            repeatReason: repeated.includes(service) ? form.repeat.trim() : undefined,
            radiationReason:
              needsRadiationReason && service.radiation ? form.radiation.trim() : undefined,
          })),
        ),
      { done: t('sent'), then: onDone },
    );

  const blocked = () => {
    if (!picked.length) return t('choose');
    if (repeated.length && form.repeat.trim().length < 5)
      return `${t('why')} ${tCare('tooShort', { min: 5 })}`;
    return needsRadiationReason && form.radiation.trim().length < 5 && t('radiation');
  };

  if (isAsking) {
    return (
      <PregnancyDialog
        visitId={visit.id}
        patientName={visit.patientProfile.fullName}
        onClose={() => setIsAsking(false)}
        onAnswered={(answer) => {
          setPregnant(answer);
          setIsAsking(false);
          if (!answer) void send();
        }}
      />
    );
  }

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      description={t('after')}
      submitLabel={t('send')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={() => (hasRays && pregnant === null ? setIsAsking(true) : send())}
    >
      <SearchBox label={t('search')} value={query} onValueChange={setQuery} autoFocus />
      <DataState {...services} onRetry={services.refetch}>
        {() => (
          <div className="grid max-h-[42vh] gap-1 overflow-y-auto">
            {shown.map((service) => (
              <div
                key={service.id}
                className="flex items-start justify-between gap-3 rounded-xl px-2 py-2.5"
              >
                <CheckField
                  label={nameOf(service)}
                  hint={[
                    wasOrdered(visit, service) && t('again'),
                    !!service.fastingHours && t('fasting', { hours: service.fastingHours }),
                  ]
                    .filter(Boolean)
                    .join(', ')}
                  checked={chosen.has(service.id)}
                  onCheckedChange={() => toggle(service.id)}
                />
                <span className="shrink-0 font-medium whitespace-nowrap">
                  {format.money(Number(service.price))}
                </span>
              </div>
            ))}
          </div>
        )}
      </DataState>
      {picked.length > 0 && (
        <p className="font-semibold">
          {t('total', {
            amount: format.money(picked.reduce((sum, { price }) => sum + Number(price), 0)),
          })}
        </p>
      )}
      {repeated.length > 0 && (
        <TextField
          label={`${t('why')} ${repeated.map(nameOf).join(', ')}`}
          hint={t('whyHint')}
          value={form.repeat}
          onValueChange={(repeat) => set({ repeat })}
          maxLength={500}
        />
      )}
      {needsRadiationReason && (
        <TextField
          label={t('radiation')}
          value={form.radiation}
          onValueChange={(radiation) => set({ radiation })}
          maxLength={500}
        />
      )}
      <TextField
        label={t('note')}
        value={form.note}
        onValueChange={(note) => set({ note })}
        maxLength={500}
      />
    </FormDialog>
  );
}

/** Injections, dressings and small procedures: by a nurse, or by the doctor in this room. */
export function ProcedureOrderDialog({ visit, onClose, onDone }: OrderDialogProps) {
  const t = useTranslations('consult.procedures');
  const tOrders = useTranslations('consult.orders');
  const tCare = useTranslations('care');
  const format = useFormat();
  const testName = useTestName();
  const me = useAuthStore((state) => state.user?.id);
  const { run, isBusy } = useAction();
  const [form, set] = useForm({
    serviceId: '',
    note: '',
    who: 'nurse' as 'nurse' | 'me',
    explained: false,
    repeat: '',
  });
  const services = useApiData<Service[]>(() => servicesApi.getAll({ isActive: true }), []);
  const procedures = services.data.filter(({ isProcedure }) => isProcedure);
  const service = procedures.find(({ id }) => id === form.serviceId);
  const isRepeated = !!service && wasOrdered(visit, service);

  const blocked = () => {
    if (!service) return t('service');
    if (form.note.trim().length < 3) return `${t('note')}: ${tCare('tooShort', { min: 3 })}`;
    if (isRepeated && form.repeat.trim().length < 5)
      return `${tOrders('why')} ${tCare('tooShort', { min: 5 })}`;
    return !!service.invasive && !form.explained && t('explainFirst');
  };

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      submitLabel={t('save')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={() =>
        run(
          () =>
            visitsApi.order(visit.id, [
              {
                serviceId: form.serviceId,
                note: form.note.trim(),
                performedBy: form.who === 'me' ? me : undefined,
                repeatReason: isRepeated ? form.repeat.trim() : undefined,
              },
            ]),
          { done: tOrders('sent'), then: onDone },
        )
      }
    >
      <DataState {...services} onRetry={services.refetch}>
        {() => (
          <SelectField
            label={t('service')}
            value={form.serviceId}
            onValueChange={(serviceId) => set({ serviceId })}
            options={procedures.map((procedure) => ({
              value: procedure.id,
              label: `${testName({ testName: procedure.name, service: procedure })}, ${format.money(Number(procedure.price))}`,
            }))}
          />
        )}
      </DataState>
      <TextField
        label={t('note')}
        value={form.note}
        onValueChange={(note) => set({ note })}
        maxLength={500}
      />
      {isRepeated && (
        <TextField
          label={tOrders('why')}
          value={form.repeat}
          onValueChange={(repeat) => set({ repeat })}
          maxLength={500}
        />
      )}
      <ChoiceField
        label={t('who')}
        value={form.who}
        onValueChange={(who) => set({ who })}
        options={(['nurse', 'me'] as const).map((value) => ({ value, label: t(value) }))}
      />
      <Notice title={t(form.who === 'me' ? 'meText' : 'nurseText')} />
      {service?.invasive && (
        <CheckField
          label={t('explained')}
          checked={form.explained}
          onCheckedChange={(explained) => set({ explained })}
        />
      )}
    </FormDialog>
  );
}
