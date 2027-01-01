'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ArrowLeftIcon } from '@phosphor-icons/react';
import { CheckField, ChoiceField, TextField } from '@/components/clinic/fields';
import { MoneyRow } from '@/components/clinic/MoneyRow';
import { Notice } from '@/components/clinic/Notice';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataState } from '@/components/ui/data-state';
import { Icon } from '@/components/ui/icon';
import { SearchBox } from '@/components/ui/search-box';
import { Skeleton } from '@/components/ui/skeleton';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useForm } from '@/hooks/useForm';
import { Link, useRouter } from '@/i18n/navigation';
import { withoutAccents } from '@/lib/utils/helpers';
import { meApi } from '../api/me';
import type { BookingOptions, FamilyMember } from '../api/types';
import { CHOICE, DoctorChoice, PersonChoice } from '../components/Choices';
import { TimePicker, useHeldTime } from '../components/TimePicker';
import { useWho } from '../hooks/useWho';
import { longestFast } from '../utils/bookable';

const STEPS = ['choose', 'who', 'time', 'review'] as const;
const YES_NO = ['yes', 'no'] as const;
type Answer = (typeof YES_NO)[number] | '';

/** Services a patient would like before seeing a doctor. A doctor still decides on each. */
export default function ServicesPage() {
  const start = useApiData<{ options: BookingOptions; people: FamilyMember[] } | null>(async () => {
    const [options, people] = await Promise.all([meApi.bookingOptions(), meApi.people()]);
    return { options, people };
  }, null);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 pb-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="sticky top-22 h-[min(34rem,calc(100dvh-7rem))] self-start overflow-hidden rounded-3xl max-lg:hidden">
        <Image
          src="/images/patient/huyet-ap.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 460px, 1px"
          className="object-cover"
        />
      </div>
      <DataState {...start} onRetry={start.refetch} loading={<Skeleton className="h-140 rounded-2xl" />}>
        {(found) => <ServicesForm {...found} />}
      </DataState>
    </div>
  );
}

function ServicesForm({ options, people: known }: { options: BookingOptions; people: FamilyMember[] }) {
  const t = useTranslations('portalBooking.services');
  const router = useRouter();
  const format = useFormat();
  const doctorName = useDoctorName();
  const { run, isBusy } = useAction();
  const { hold, letGo, forget } = useHeldTime();
  const [people, setPeople] = useState(known);
  const { who } = useWho(people);
  const [step, setStep] = useState(0);
  const [search, setSearch] = useState('');
  const [version, setVersion] = useState(0);
  const asked = useSearchParams().getAll('serviceId');
  const [form, set] = useForm({
    serviceIds: options.services.filter(({ id }) => asked.includes(id)).map(({ id }) => id),
    personId: who ?? known.find(({ isSelf }) => isSelf)?.id ?? '',
    symptoms: '' as Answer,
    pregnant: '' as Answer,
    diabetes: '' as Answer,
    doctorId: '',
    date: '',
    startTime: '',
    note: '',
    understands: false,
    agrees: false,
  });
  const chosen = options.services.filter(({ id }) => form.serviceIds.includes(id));
  const total = chosen.reduce((sum, { price }) => sum + price, 0);
  const fast = longestFast(chosen);
  const person = people.find(({ id }) => id === form.personId);
  const asksPregnant = person?.gender === 'FEMALE';
  // The clinic phones people with diabetes: they may not fast by themselves
  const isMorningOnly = fast > 0 && form.diabetes !== 'yes';
  const term = withoutAccents(search);
  const listed = options.services.filter(({ name }) => withoutAccents(name).includes(term));
  const current = STEPS[step];

  const isDone = {
    choose: chosen.length > 0,
    who: !!person && !!form.symptoms && (!asksPregnant || !!form.pregnant) && (!fast || !!form.diabetes),
    time: !!form.startTime,
    review: form.understands && form.agrees,
  };

  const clearTime = () => {
    letGo();
    return { startTime: '' };
  };
  const goTo = (next: number) => {
    setStep(next);
    window.scrollTo({ top: 0 });
  };
  const send = () =>
    void run(
      () =>
        meApi.askServices({
          patientProfileId: form.personId,
          doctorId: form.doctorId,
          date: form.date,
          startTime: form.startTime,
          serviceIds: form.serviceIds,
          hasSymptoms: form.symptoms === 'yes',
          mayBePregnant: asksPregnant ? form.pregnant === 'yes' : undefined,
          hasDiabetes: fast ? form.diabetes === 'yes' : undefined,
          note: form.note.trim(),
        }),
      {
        then: ({ booking }) => {
          forget();
          router.push(`/patient/bookings/${booking.id}?new=1`);
        },
        onError: () => {
          set(clearTime());
          setVersion((now) => now + 1);
          goTo(2);
        },
      },
    );
  const answers = YES_NO.map((value) => ({ value, label: t(value) }));

  return (
    <form
      className="grid grid-cols-[minmax(0,1fr)] content-start gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (!isDone[current] || isBusy) return;
        if (current === 'review') send();
        else goTo(step + 1);
      }}
    >
      <div>
        {step === 0 ? (
          <Link
            href="/patient/book"
            className="focus-ring -ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 font-medium text-muted-ink hover:text-primary"
          >
            <Icon icon={ArrowLeftIcon} size={18} />
            {t('back')}
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            className="focus-ring -ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 font-medium text-muted-ink hover:text-primary"
          >
            <Icon icon={ArrowLeftIcon} size={18} />
            {t('back')}
          </button>
        )}
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.03em]">{t(`title.${current}`)}</h1>
        <p className="mt-1 text-muted-foreground" aria-live="polite">
          {t('step', { step: step + 1, count: STEPS.length })}
        </p>
      </div>

      {current === 'choose' && (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <p className="text-muted-ink">{t('chooseHint')}</p>
          <SearchBox label={t('search')} value={search} onValueChange={setSearch} />
          <div role="group" aria-label={t('title.choose')} className="grid gap-2">
            {listed.map(({ id, name, description, fastingHours, price }) => (
              <label key={id} className={`${CHOICE} bg-card shadow-card`}>
                <input
                  type="checkbox"
                  checked={form.serviceIds.includes(id)}
                  onChange={(event) =>
                    set({
                      serviceIds: event.target.checked
                        ? [...form.serviceIds, id]
                        : form.serviceIds.filter((known) => known !== id),
                      ...clearTime(),
                    })
                  }
                  className="size-5 shrink-0 accent-primary"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{name}</span>
                  {description && <span className="line-clamp-2 text-sm text-muted-foreground">{description}</span>}
                  <span className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    {fastingHours ? (
                      <Badge variant="warn">{t('fast', { hours: fastingHours })}</Badge>
                    ) : (
                      <span className="text-sm text-muted-foreground">{t('noFast')}</span>
                    )}
                    <span className="font-semibold">{format.money(price)}</span>
                  </span>
                </span>
              </label>
            ))}
            {!listed.length && <p className="py-6 text-center text-muted-foreground">{t('noMatch')}</p>}
          </div>
        </div>
      )}

      {current === 'who' && (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
          <PersonChoice
            people={people}
            value={form.personId}
            onPeopleChange={setPeople}
            onValueChange={(personId) => set({ personId, pregnant: '', diabetes: '', ...clearTime() })}
          />
          <ChoiceField
            label={t('symptoms')}
            hint={t('symptomsHint')}
            options={answers}
            value={form.symptoms}
            onValueChange={(symptoms) => set({ symptoms })}
          />
          {form.symptoms === 'yes' && (
            <Notice
              tone="warn"
              title={t('seeDoctor')}
              action={
                <Button asChild size="sm" variant="secondary">
                  <Link href="/patient/book">{t('bookDoctor')}</Link>
                </Button>
              }
            >
              {t('seeDoctorText')}
            </Notice>
          )}
          {asksPregnant && (
            <ChoiceField
              label={t('pregnant')}
              options={answers}
              value={form.pregnant}
              onValueChange={(pregnant) => set({ pregnant })}
            />
          )}
          {fast > 0 && (
            <ChoiceField
              label={t('diabetes')}
              hint={t('diabetesHint')}
              options={answers}
              value={form.diabetes}
              onValueChange={(diabetes) => set({ diabetes, ...clearTime() })}
            />
          )}
        </div>
      )}

      {current === 'time' && (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
          {isMorningOnly && (
            <Notice title={t('morning', { time: options.fastingUntil })}>{t('morningText', { hours: fast })}</Notice>
          )}
          <DoctorChoice
            doctors={options.doctors}
            age={person?.age}
            value={form.doctorId}
            onValueChange={(doctorId) => set({ doctorId, date: '', ...clearTime() })}
          />
          {form.doctorId && (
            <TimePicker
              doctor={options.doctors.find(({ id }) => id === form.doctorId)}
              date={form.date}
              startTime={form.startTime}
              version={version}
              before={isMorningOnly ? options.fastingUntil : undefined}
              onDateChange={(date) => set({ date, ...clearTime() })}
              onTimeChange={(startTime) => {
                set({ startTime });
                void run(
                  () =>
                    hold({
                      patientProfileId: form.personId,
                      doctorId: form.doctorId,
                      date: form.date,
                      startTime,
                    }),
                  {
                    onError: () => {
                      set({ startTime: '' });
                      setVersion((now) => now + 1);
                    },
                  },
                );
              }}
            />
          )}
        </div>
      )}

      {current === 'review' && (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
          <section className="rounded-2xl bg-card p-5 shadow-card">
            <p className="font-semibold">{person?.fullName}</p>
            <p className="text-muted-foreground">
              {form.startTime}, {format.longDate(form.date)}
              {', '}
              {doctorName(options.doctors.find(({ id }) => id === form.doctorId)?.fullName ?? '')}
            </p>
            <div className="mt-3 border-t border-border pt-2">
              {chosen.map(({ id, name, price, preparationNotes }) => (
                <MoneyRow key={id} label={name} detail={preparationNotes} amount={price} />
              ))}
              <MoneyRow isTotal label={t('total')} amount={total} />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{t('payLater')}</p>
          </section>
          <TextField
            label={t('note')}
            hint={t('noteHint')}
            rows={3}
            maxLength={300}
            value={form.note}
            onValueChange={(note) => set({ note })}
          />
          <CheckField
            label={t('understands')}
            checked={form.understands}
            onCheckedChange={(understands) => set({ understands })}
          />
          <CheckField label={t('agrees')} checked={form.agrees} onCheckedChange={(agrees) => set({ agrees })} />
        </div>
      )}

      <div className="sticky bottom-24 z-10 flex items-center justify-between gap-4 rounded-2xl bg-card px-4 py-3 shadow-float md:bottom-4">
        <p className="min-w-0">
          <span className="block text-sm text-muted-foreground">{t('count', { count: chosen.length })}</span>
          <span className="block text-[17px] font-bold">{format.money(total)}</span>
        </p>
        <Button type="submit" size="lg" disabled={!isDone[current] || isBusy}>
          {t(current === 'review' ? 'send' : 'next')}
        </Button>
      </div>
    </form>
  );
}
