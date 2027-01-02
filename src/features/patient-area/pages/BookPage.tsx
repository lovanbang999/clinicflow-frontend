'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { TestTubeIcon } from '@phosphor-icons/react';
import { TextField } from '@/components/core/fields';
import { MoneyRow } from '@/components/clinic/MoneyRow';
import { Panel } from '@/components/core/Panel';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { Icon } from '@/components/core/Icon';
import { Skeleton } from '@/components/ui/skeleton';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { Link, useRouter } from '@/i18n/navigation';
import { meApi } from '../api/me';
import type { BookingOptions, FamilyMember, FollowUp } from '../api/types';
import { DoctorChoice, PersonChoice } from '../components/Choices';
import { PatientPage } from '../components/PatientPage';
import { TimePicker, useHeldTime } from '../components/TimePicker';
import { useWho } from '../hooks/useWho';

/** What a free time on another page brought along. */
interface Asked {
  doctorId: string | null;
  date: string | null;
  startTime: string | null;
}

interface Start {
  options: BookingOptions;
  people: FamilyMember[];
  followUp: FollowUp | undefined;
}

/** Everything on one page: who, which doctor, when, and why. */
export default function BookPage() {
  const t = useTranslations('portalBooking.book');
  const query = useSearchParams();
  const askedVisit = query.get('followUp');
  const start = useApiData<Start | null>(async () => {
    const [options, people, appointments] = await Promise.all([
      meApi.bookingOptions(),
      meApi.people(),
      askedVisit ? meApi.appointments() : null,
    ]);
    return {
      options,
      people,
      followUp: appointments?.followUps.find(({ visitId }) => visitId === askedVisit),
    };
  }, null);

  return (
    <PatientPage
      title={t('title')}
      subtitle={t('subtitle')}
      back={{ href: '/patient/bookings', label: t('back') }}
    >
      <DataState
        {...start}
        onRetry={start.refetch}
        loading={<Skeleton className="h-120 rounded-2xl" />}
      >
        {(found) => (
          <BookForm
            {...found}
            asked={{
              doctorId: query.get('doctorId'),
              date: query.get('date'),
              startTime: query.get('time'),
            }}
          />
        )}
      </DataState>
    </PatientPage>
  );
}

function BookForm({ options, people: known, followUp, asked }: Start & { asked: Asked }) {
  const t = useTranslations('portalBooking.book');
  const router = useRouter();
  const format = useFormat();
  const doctorName = useDoctorName();
  const [people, setPeople] = useState(known);
  const { who } = useWho(people);
  const [personId, setPersonId] = useState(
    followUp?.patientProfileId ?? who ?? people.find((p) => p.isSelf)?.id ?? '',
  );
  const [doctorId, setDoctorId] = useState(followUp?.doctor.id ?? asked.doctorId ?? '');
  const [date, setDate] = useState(() => {
    const days = options.doctors.find(({ id }) => id === doctorId)?.days;
    return days?.some((day) => day.isOpen && day.date === asked.date) ? asked.date! : '';
  });
  const [startTime, setStartTime] = useState(date && personId ? (asked.startTime ?? '') : '');
  const [reason, setReason] = useState(followUp ? t('followUpReason') : '');
  const [version, setVersion] = useState(0);
  const { hold, letGo, forget } = useHeldTime();
  const { run, isBusy } = useAction();

  const person = people.find(({ id }) => id === personId);
  const doctor = options.doctors.find(({ id }) => id === doctorId);
  // The lower price is for the same person with the same doctor, until a day
  const followUpPrice =
    followUp &&
    followUp.price !== null &&
    followUp.patientProfileId === personId &&
    followUp.doctor.id === doctorId &&
    (!date || !followUp.priceUntil || date <= followUp.priceUntil.slice(0, 10))
      ? followUp.price
      : null;

  const clearTime = () => {
    letGo();
    setStartTime('');
  };
  const holdTime = (time: string) =>
    void run(() => hold({ patientProfileId: personId, doctorId, date, startTime: time }), {
      onError: () => {
        setStartTime('');
        setVersion((now) => now + 1);
      },
    });
  const pickTime = (time: string) => {
    setStartTime(time);
    holdTime(time);
  };

  // Kept for them from the start, or said to be gone
  useEffect(() => {
    if (startTime) holdTime(startTime);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const book = () =>
    void run(
      () =>
        meApi.book({
          patientProfileId: personId,
          doctorId,
          date,
          startTime,
          reason: reason.trim(),
        }),
      {
        then: ({ id }) => {
          forget();
          router.push(`/patient/bookings/${id}?new=1`);
        },
        onError: () => {
          clearTime();
          setVersion((now) => now + 1);
        },
      },
    );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <Link
          href="/patient/services"
          className="focus-ring flex items-center gap-3 rounded-2xl bg-soft px-4 py-3.5 text-primary"
        >
          <Icon icon={TestTubeIcon} active />
          <span className="font-semibold">{t('servicesInstead')}</span>
        </Link>

        <Panel title={t('who')}>
          <PersonChoice
            people={people}
            value={personId}
            onPeopleChange={setPeople}
            onValueChange={(id) => {
              setPersonId(id);
              clearTime();
            }}
          />
        </Panel>

        <Panel title={t('doctor')}>
          <DoctorChoice
            doctors={options.doctors}
            age={person?.age}
            value={doctorId}
            onValueChange={(id) => {
              setDoctorId(id);
              setDate('');
              clearTime();
            }}
          />
        </Panel>

        {doctor && (
          <Panel title={t('when')}>
            <TimePicker
              doctor={doctor}
              date={date}
              startTime={startTime}
              version={version}
              onDateChange={(next) => {
                setDate(next);
                clearTime();
              }}
              onTimeChange={pickTime}
            />
          </Panel>
        )}

        <Panel>
          <TextField
            label={t('reason')}
            hint={t('reasonHint')}
            rows={3}
            maxLength={300}
            value={reason}
            onValueChange={setReason}
          />
        </Panel>
      </div>

      <Panel title={t('summary')} className="lg:sticky lg:top-22">
        <dl className="grid gap-3">
          <Line label={t('who')} value={person?.fullName} />
          <Line label={t('doctor')} value={doctor && doctorName(doctor.fullName)} />
          <Line
            label={t('when')}
            value={date && `${startTime ? `${startTime}, ` : ''}${format.longDate(date)}`}
          />
        </dl>
        {doctor && (
          <div className="mt-4 border-t border-border pt-2">
            <MoneyRow
              label={t(followUpPrice === null ? 'fee' : 'followUpFee')}
              detail={t('payThere')}
              amount={followUpPrice ?? doctor.fee}
            />
          </div>
        )}
        <Button
          className="mt-4 w-full"
          size="lg"
          disabled={!person || !startTime || isBusy}
          onClick={book}
        >
          {t('submit')}
        </Button>
        {!startTime && (
          <p className="mt-2 text-center text-sm text-muted-foreground">{t('pickFirst')}</p>
        )}
        <p className="mt-4 rounded-xl bg-destructive-soft px-3.5 py-2.5 text-sm text-destructive">
          {t('emergency')}
        </p>
      </Panel>
    </div>
  );
}

const Line = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div>
    <dt className="text-sm text-muted-foreground">{label}</dt>
    <dd className="font-medium">{value || '...'}</dd>
  </div>
);
