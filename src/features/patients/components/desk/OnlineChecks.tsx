'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { Person } from '@/components/clinic/Person';
import { Panel } from '@/components/core/Panel';
import { Button } from '@/components/core/Button';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { can } from '@/lib/auth/permissions';
import { useAuthStore } from '@/lib/store/authStore';
import { patientsDeskApi, type FamilyCheck, type OnlinePerson } from '../../api/patients-desk';

const MIN_NOTE = 3;
const MIN_REASON = 5;

/** Relatives and accounts added online, to compare with papers at the desk. */
export function OnlineChecks({ onChanged }: { onChanged: () => void }) {
  const mayCheck = useAuthStore(({ user }) => !!user && can(user, 'patient.edit'));
  return mayCheck && <Checks onChanged={onChanged} />;
}

function Checks({ onChanged }: { onChanged: () => void }) {
  const t = useTranslations('patientDesk.online');
  const tRelation = useTranslations('domain.relation');
  const { run, isBusy } = useAction();
  const { data, reload } = useBoard(patientsDeskApi.online);
  const [asked, setAsked] = useState<{ check: FamilyCheck; opens: boolean } | null>(null);
  if (!data || (!data.links.length && !data.newcomers.length)) return null;

  const done = () => {
    setAsked(null);
    void reload();
    onChanged();
  };

  return (
    <Panel title={t('title')}>
      <p className="-mt-2 text-muted-foreground">{t('text')}</p>
      <ul className="mt-1 divide-y divide-border">
        {data.links.map((check) => (
          <li
            key={check.id}
            className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 py-4 last:pb-0"
          >
            <div className="min-w-0 flex-1 basis-72">
              <Person patient={check.relative} code={check.relative.patientCode} />
              <p className="mt-1 text-sm">
                {t('addedBy', {
                  name: check.holder?.fullName ?? '',
                  code: check.holder?.patientCode ?? '',
                  relation: tRelation(check.relation),
                })}
              </p>
              <Alike people={check.alike} />
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                aria-label={t('refuseName', { name: check.relative.fullName })}
                onClick={() => setAsked({ check, opens: false })}
              >
                {t('refuse')}
              </Button>
              <Button
                size="sm"
                aria-label={t('verifyName', { name: check.relative.fullName })}
                onClick={() => setAsked({ check, opens: true })}
              >
                {t('verify')}
              </Button>
            </div>
          </li>
        ))}
        {data.newcomers.map(({ alike, ...person }) => (
          <li
            key={person.id}
            className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 py-4 last:pb-0"
          >
            <div className="min-w-0 flex-1 basis-72">
              <Person patient={person} code={person.patientCode} />
              <p className="mt-1 text-sm">{t('newcomer', { phone: person.phone ?? '' })}</p>
              <Alike people={alike} />
            </div>
            <Button
              size="sm"
              variant="secondary"
              disabled={isBusy}
              aria-label={t('otherPersonName', { name: person.fullName })}
              onClick={() =>
                void run(() => patientsDeskApi.phoneChecked(person.id), {
                  done: t('checked'),
                  then: done,
                })
              }
            >
              {t('otherPerson')}
            </Button>
          </li>
        ))}
      </ul>
      {asked && <DecideDialog {...asked} onClose={() => setAsked(null)} onDone={done} />}
    </Panel>
  );
}

function Alike({ people }: { people: OnlinePerson[] }) {
  const t = useTranslations('patientDesk.online');
  if (!people.length) return null;
  return (
    <p className="mt-1 text-sm font-medium text-warn">
      {t('alike', {
        list: people.map(({ fullName, patientCode }) => `${fullName} (${patientCode})`).join(', '),
      })}
    </p>
  );
}

interface DecideDialogProps {
  check: FamilyCheck;
  opens: boolean;
  onClose: () => void;
  onDone: () => void;
}

function DecideDialog({
  check: { id, relative, holder, mustAgree },
  opens,
  onClose,
  onDone,
}: DecideDialogProps) {
  const t = useTranslations('patientDesk.online');
  const { run, isBusy } = useAction();
  const [text, setText] = useState('');
  const [agrees, setAgrees] = useState(false);
  const said = text.trim();
  const names = { name: relative.fullName, holder: holder?.fullName ?? '' };

  return (
    <FormDialog
      isOpen
      onOpenChange={onClose}
      title={t(opens ? 'verifyTitle' : 'refuseTitle', names)}
      description={t(opens ? 'verifyText' : 'refuseText', names)}
      submitLabel={t(opens ? 'verify' : 'refuse')}
      isDestructive={!opens}
      isBusy={isBusy}
      blocked={
        said.length < (opens ? MIN_NOTE : MIN_REASON)
          ? t(opens ? 'noteNeeded' : 'reasonNeeded')
          : opens && mustAgree && !agrees && t('agreeNeeded')
      }
      onSubmit={() =>
        void run(
          () =>
            opens
              ? patientsDeskApi.verifyFamily(id, { note: said, agrees })
              : patientsDeskApi.refuseFamily(id, said),
          { done: t(opens ? 'verified' : 'refused'), then: onDone },
        )
      }
    >
      <TextField
        label={t(opens ? 'note' : 'reason')}
        hint={t(opens ? 'noteHint' : 'reasonHint')}
        value={text}
        onValueChange={setText}
        maxLength={300}
        autoFocus
      />
      {opens && mustAgree && (
        <>
          <Notice tone="warn" title={t('adult')}>
            {t('adultText')}
          </Notice>
          <CheckField label={t('agrees', names)} checked={agrees} onCheckedChange={setAgrees} />
        </>
      )}
    </FormDialog>
  );
}
