'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { FirstAidIcon } from '@phosphor-icons/react';
import { Panel } from '@/components/core/Panel';
import { Icon } from '@/components/core/Icon';
import { TextField } from '@/components/core/fields';
import { Button } from '@/components/core/Button';
import { StaffPage } from '@/components/clinic/StaffPage';
import {
  accessApi,
  type EmergencyAccess,
  type EmergencyPatient,
} from '@/features/access/api/access';
import { DoctorPatientDrawer } from '@/features/medical-records/components/DoctorPatientDrawer';
import { useApiHandler } from '@/hooks/useApiHandler';
import { ApiError } from '@/lib/api/client';
import { useErrorText } from '@/hooks/useErrorText';
import { useFormat } from '@/hooks/useFormat';

const MIN_QUERY = 6;
const MIN_REASON = 5;

type OpenRecord = Pick<EmergencyPatient, 'id' | 'fullName' | 'patientCode'>;

export default function EmergencyAccessPage() {
  const formats = useFormat();
  const t = useTranslations('staff.emergency');
  const { errorText } = useErrorText();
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
          error instanceof ApiError && error.statusCode === 404 ? t('notFound') : errorText(error),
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
    <StaffPage title={t('title')} subtitle={t('subtitle')} className="max-w-3xl">
      <Panel>
        <form onSubmit={handleSearch} noValidate className="flex items-start gap-3">
          <TextField
            label={t('searchLabel')}
            hint={t('searchHint')}
            error={searchError}
            value={query}
            onValueChange={setQuery}
            className="min-w-0 flex-1"
          />
          <Button type="submit" variant="secondary" disabled={isLoading} className="mt-5.5">
            {isLoading && !patient ? t('searching') : t('search')}
          </Button>
        </form>

        {patient && (
          <div className="mt-5 border-t border-border pt-5">
            <h2 className="text-[18px] font-semibold">{patient.fullName}</h2>
            <p className="text-muted-foreground">
              {[patient.patientCode, patient.dateOfBirth && formats.date(patient.dateOfBirth)]
                .filter(Boolean)
                .join(', ')}
            </p>

            {patient.canOpen ? (
              <div className="mt-4 grid justify-items-start gap-4">
                <p>{t('canOpen')}</p>
                <Button onClick={() => setRecord(patient)}>{t('viewRecord')}</Button>
              </div>
            ) : (
              <form onSubmit={handleOpen} noValidate className="mt-4 grid gap-4">
                <TextField
                  label={t('reasonLabel')}
                  rows={3}
                  maxLength={1000}
                  value={reason}
                  onValueChange={setReason}
                  error={reasonError}
                />
                <p className="text-sm text-muted-ink">{t('notice')}</p>
                <Button
                  type="submit"
                  variant="danger"
                  isBusy={isLoading}
                  className="justify-self-start"
                >
                  <Icon icon={FirstAidIcon} active size={18} />
                  {t(isLoading ? 'opening' : 'open')}
                </Button>
              </form>
            )}
          </div>
        )}
      </Panel>

      <Panel title={t('active')}>
        {active.length === 0 ? (
          <p className="text-muted-foreground">{t('activeEmpty')}</p>
        ) : (
          <ul className="divide-y divide-border">
            {active.map((access) => (
              <li key={access.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">
                    {access.patientProfile.fullName} ({access.patientProfile.patientCode})
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t('until', { time: formats.time(access.expiresAt) })}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setRecord({ ...access.patientProfile, id: access.patientProfileId })
                  }
                >
                  {t('viewRecord')}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <DoctorPatientDrawer
        patient={record}
        open={record !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setRecord(null);
        }}
      />
    </StaffPage>
  );
}
