'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { FirstAidIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { accessApi, type EmergencyAccess, type EmergencyPatient } from '@/features/access/api/access';
import { DoctorPatientDrawer } from '@/features/medical-records/components/DoctorPatientDrawer';
import { useApiHandler } from '@/hooks/useApiHandler';
import { ApiError } from '@/lib/api/client';
import { formatDate } from '@/lib/utils/formatters';

const MIN_QUERY = 6;
const MIN_REASON = 5;

type OpenRecord = Pick<EmergencyPatient, 'id' | 'fullName' | 'patientCode'>;

export default function EmergencyAccessPage() {
  const t = useTranslations('staff.emergency');
  const { execute, isLoading } = useApiHandler();
  const [query, setQuery] = useState('');
  const [reason, setReason] = useState('');
  const [searchError, setSearchError] = useState<string | null>(null);
  const [reasonError, setReasonError] = useState<string | null>(null);
  const [patient, setPatient] = useState<EmergencyPatient | null>(null);
  const [active, setActive] = useState<EmergencyAccess[]>([]);
  const [record, setRecord] = useState<OpenRecord | null>(null);

  const loadActive = useCallback(
    () =>
      accessApi
        .getMyOpenAccesses()
        .then(setActive)
        .catch(() => {}),
    [],
  );

  useEffect(() => {
    void loadActive();
  }, [loadActive]);

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    setPatient(null);
    setReason('');
    setReasonError(null);
    if (query.trim().length < MIN_QUERY) return setSearchError(t('tooShort'));
    setSearchError(null);
    await execute(() => accessApi.findPatient(query.trim()), {
      showErrorToast: false,
      onSuccess: setPatient,
      onError: (error) =>
        setSearchError(
          error instanceof ApiError && error.statusCode === 404
            ? t('notFound')
            : error.message,
        ),
    });
  };

  const handleOpen = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!patient) return;
    if (reason.trim().length < MIN_REASON) return setReasonError(t('reasonShort'));
    setReasonError(null);
    await execute(() => accessApi.openEmergency(patient.id, reason.trim()), {
      onSuccess: () => {
        setRecord(patient);
        setPatient(null);
        setQuery('');
        setReason('');
        void loadActive();
      },
      // The toast says it
      onError: () => {},
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6 sm:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111518]">{t('title')}</h1>
        <p className="mt-1.5 text-sm text-slate-600">{t('subtitle')}</p>
      </div>

      <section className="rounded-2xl border border-[#e5e7eb] bg-white p-6">
        <form onSubmit={handleSearch} noValidate className="space-y-2">
          <Label htmlFor="emergency-query">{t('searchLabel')}</Label>
          <div className="flex gap-3">
            <Input
              id="emergency-query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoComplete="off"
              aria-invalid={Boolean(searchError)}
              aria-describedby="emergency-query-help"
              className="h-10 rounded-xl"
            />
            <Button type="submit" variant="outline" disabled={isLoading} className="h-10 rounded-xl">
              {isLoading && !patient ? t('searching') : t('search')}
            </Button>
          </div>
          <p
            id="emergency-query-help"
            role={searchError ? 'alert' : undefined}
            className={searchError ? 'text-sm text-red-600' : 'text-sm text-slate-500'}
          >
            {searchError ?? t('searchHint')}
          </p>
        </form>

        {patient && (
          <div className="mt-6 border-t border-[#e5e7eb] pt-6">
            <p className="text-base font-bold text-[#111518]">{patient.fullName}</p>
            <p className="mt-0.5 text-sm text-slate-600">
              {[patient.patientCode, patient.dateOfBirth && formatDate(patient.dateOfBirth)]
                .filter(Boolean)
                .join(', ')}
            </p>

            {patient.canOpen ? (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-slate-600">{t('canOpen')}</p>
                <Button onClick={() => setRecord(patient)} className="bg-[#0f75bd] hover:bg-[#0b5c96]">
                  {t('viewRecord')}
                </Button>
              </div>
            ) : (
              <form onSubmit={handleOpen} noValidate className="mt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="emergency-reason">{t('reasonLabel')}</Label>
                  <Textarea
                    id="emergency-reason"
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    maxLength={1000}
                    rows={3}
                    aria-invalid={Boolean(reasonError)}
                    aria-describedby={reasonError ? 'emergency-reason-error' : undefined}
                  />
                  {reasonError && (
                    <p id="emergency-reason-error" className="text-sm text-red-600">
                      {reasonError}
                    </p>
                  )}
                </div>
                <p className="text-sm text-slate-600">{t('notice')}</p>
                <Button type="submit" disabled={isLoading} className="bg-red-600 hover:bg-red-700">
                  <FirstAidIcon weight="fill" />
                  {isLoading ? t('opening') : t('open')}
                </Button>
              </form>
            )}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-base font-bold text-[#111518]">{t('active')}</h2>
        {active.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">{t('activeEmpty')}</p>
        ) : (
          <ul className="mt-3 divide-y divide-[#e5e7eb] rounded-2xl border border-[#e5e7eb] bg-white">
            {active.map((access) => (
              <li key={access.id} className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#111518]">
                    {access.patientProfile.fullName} ({access.patientProfile.patientCode})
                  </p>
                  <p className="text-[13px] text-slate-500">
                    {t('until', { time: formatDate(access.expiresAt, 'HH:mm') })}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setRecord({ ...access.patientProfile, id: access.patientProfileId })}
                >
                  {t('viewRecord')}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <DoctorPatientDrawer
        patient={record}
        open={record !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setRecord(null);
        }}
      />
    </div>
  );
}
