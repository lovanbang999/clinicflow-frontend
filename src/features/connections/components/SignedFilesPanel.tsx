'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { DownloadSimpleIcon } from '@phosphor-icons/react';
import { FileButton } from '@/components/core/FileButton';
import { Facts } from '@/components/core/Facts';
import { Notice } from '@/components/core/Notice';
import { Panel } from '@/components/core/Panel';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { Icon } from '@/components/core/Icon';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { useFormat } from '@/hooks/useFormat';
import { downloadBlob } from '@/lib/utils/download';
import { connectionsApi, type CheckedDocument, type ConnectionJob } from '../api/connections';
import { JobProblem, RetryButton } from './JobState';

interface SignedFilesPanelProps {
  visitId: string;
  visitCode: string;
  /** Prescriptions that were replaced are not worth a line. */
  prescription: { id: string; code: string | null } | null;
  /** What was added after signing, oldest first. Each one is a file of its own. */
  additions: { id: string; reason: string }[];
  /** May send again. */
  maySign: boolean;
}

/** The signed files of a visit, where its prescription is, and a check of a file somebody brings. */
export function SignedFilesPanel({
  visitId,
  visitCode,
  prescription,
  additions,
  maySign,
}: SignedFilesPanelProps) {
  const t = useTranslations('connections');
  const { run, isBusy } = useAction();
  // Signing takes a moment after the doctor has pressed the button
  const board = useBoard(
    () => connectionsApi.ofVisit(visitId),
    [visitId, prescription?.id, additions.length],
  );

  const save = (get: () => Promise<Blob>, name: string) =>
    run(get, { done: t('files.saved'), then: (file) => downloadBlob(file, name) });

  return (
    <Panel title={t('files.title')}>
      <DataState {...board} onRetry={board.reload}>
        {({ documents, jobs, signature, prescription: gateway }) => {
          const jobOf = (kind: ConnectionJob['kind'], refId?: string) =>
            jobs.find((job) => job.kind === kind && (!refId || job.refId === refId));
          const files = [
            {
              key: 'record',
              kind: 'RECORD',
              name: t('files.record'),
              text: null,
              refId: undefined,
              job: jobOf('SIGN_RECORD'),
            },
            ...(prescription
              ? [
                  {
                    key: 'prescription',
                    kind: 'PRESCRIPTION',
                    name: t('files.prescription'),
                    text: null,
                    refId: prescription.id,
                    job: jobOf('SIGN_PRESCRIPTION', prescription.id),
                  },
                ]
              : []),
            ...additions.map(({ id, reason }, index) => ({
              key: `addendum-${index + 1}`,
              kind: 'ADDENDUM',
              name: t('files.addition', { number: index + 1 }),
              text: reason,
              refId: id,
              job: jobOf('SIGN_ADDENDUM', id),
            })),
          ];
          const sent = prescription && jobOf('SEND_PRESCRIPTION', prescription.id);
          return (
            <div className="grid gap-3">
              <ul className="divide-y divide-border">
                {files.map(({ key, kind, name, text, refId, job }) => {
                  const file = documents.find(
                    (one) => one.kind === kind && (!refId || one.refId === refId),
                  );
                  return (
                    <li key={key} className="grid gap-1.5 py-3 first:pt-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold">{name}</p>
                        {file ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={isBusy}
                            aria-label={t('files.downloadLabel', { name })}
                            onClick={() =>
                              save(
                                () => connectionsApi.signedPdf(visitId, file.id),
                                `${visitCode}-${key}.pdf`,
                              )
                            }
                          >
                            <Icon icon={DownloadSimpleIcon} size={16} />
                            PDF
                          </Button>
                        ) : (
                          job && <StatusBadge kind="job" status={job.status} />
                        )}
                      </div>
                      {text && (
                        <p className="text-sm wrap-anywhere text-muted-foreground">{text}</p>
                      )}
                      {!job && !file && (
                        <p className="text-sm text-muted-foreground">{t('files.before')}</p>
                      )}
                      {job && !file && <JobProblem job={job} />}
                      {job && maySign && (
                        <RetryButton job={job} label={name} onDone={board.reload} />
                      )}
                    </li>
                  );
                })}
                {sent && (
                  <li className="grid gap-1.5 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold">{t('files.national')}</p>
                      <StatusBadge kind="job" status={sent.status} />
                    </div>
                    <JobProblem job={sent} />
                    {maySign && (
                      <RetryButton job={sent} label={t('files.national')} onDone={board.reload} />
                    )}
                  </li>
                )}
                <li className="flex items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold">{t('files.fhir')}</p>
                    <p className="text-sm text-muted-foreground">{t('files.fhirText')}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={isBusy}
                    aria-label={t('files.downloadLabel', { name: t('files.fhir') })}
                    onClick={() =>
                      save(() => connectionsApi.fhir(visitId), `${visitCode}.fhir.json`)
                    }
                  >
                    <Icon icon={DownloadSimpleIcon} size={16} />
                    FHIR
                  </Button>
                </li>
              </ul>
              {(signature === 'SIMULATED' || gateway === 'SIMULATED') && (
                <p className="text-sm text-muted-foreground">{t('files.simulated')}</p>
              )}
              <CheckFile />
            </div>
          );
        }}
      </DataState>
    </Panel>
  );
}

/** A file from outside: is it still what a doctor here has signed? */
function CheckFile() {
  const t = useTranslations('connections.check');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const [result, setResult] = useState<(CheckedDocument & { file: string }) | null>(null);
  const isGood = result?.isIntact && result.isFromHere;

  return (
    <div className="grid gap-3">
      <FileButton
        accept="application/pdf"
        size="sm"
        variant="secondary"
        className="justify-self-start"
        disabled={isBusy}
        onFiles={([file]) => {
          setResult(null);
          void run(() => connectionsApi.check(file), {
            then: (checked) => setResult({ ...checked, file: file.name }),
          });
        }}
      >
        {t('button')}
      </FileButton>
      {result && (
        <div role="status">
          <Notice
            tone={isGood ? 'info' : result.isIntact ? 'warn' : 'danger'}
            title={t(isGood ? 'good' : result.isIntact ? 'stranger' : 'changed')}
          >
            <Facts
              className="mt-1 text-foreground"
              facts={[
                [t('file'), result.file],
                [t('signer'), result.signerName],
                [t('signedAt'), format.dateTime(result.signedAt)],
              ]}
            />
          </Notice>
        </div>
      )}
    </div>
  );
}
