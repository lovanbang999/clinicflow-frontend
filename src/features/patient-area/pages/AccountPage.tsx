'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PlusIcon, ReceiptIcon } from '@phosphor-icons/react';
import { Facts } from '@/components/core/Facts';
import { FormDialog } from '@/components/core/FormDialog';
import { ChoiceField, SelectField, TextField } from '@/components/core/fields';
import { Panel } from '@/components/core/Panel';
import { Avatar } from '@/components/core/Avatar';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { Icon } from '@/components/core/Icon';
import { Switch } from '@/components/core/Switch';
import { PhoneDialog } from '@/features/auth/components/PhoneDialog';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { STAFF_ROLES, type StaffRole } from '@/lib/auth/permissions';
import { MESSAGE_CHANNELS } from '@/types';
import { meApi } from '../api/me';
import {
  DATA_REQUESTS,
  type DataRequestKind,
  type FamilyMember,
  type MyAccount,
} from '../api/types';
import { PersonDialog } from '../components/Family';
import { PatientPage } from '../components/PatientPage';
import { Row, Rows } from '../components/Rows';
import { useFamilyLine } from '../hooks/useFamilyLine';
import { phoneText } from '../utils/person';

export default function AccountPage() {
  const t = useTranslations('portal.account');
  const found = useApiData<{ people: FamilyMember[]; account: MyAccount } | null>(async () => {
    const [people, account] = await Promise.all([meApi.people(), meApi.account()]);
    return { people, account };
  }, null);
  return (
    <PatientPage title={t('title')}>
      <DataState {...found} onRetry={found.refetch}>
        {(data) => <Account {...data} onChanged={() => void found.refetch()} />}
      </DataState>
    </PatientPage>
  );
}

function Account({
  people,
  account,
  onChanged,
}: {
  people: FamilyMember[];
  account: MyAccount;
  onChanged: () => void;
}) {
  const t = useTranslations('portal.account');
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <Details account={account} onChanged={onChanged} />
        <Family people={people} onChanged={onChanged} />
        <Privacy account={account} onChanged={onChanged} />
      </div>
      <aside className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <Health account={account} />
        <Rows>
          <Row
            icon={ReceiptIcon}
            href="/patient/invoices"
            title={t('invoices')}
            detail={t('invoicesText')}
          />
        </Rows>
        <OpenedBy account={account} />
      </aside>
    </div>
  );
}

function Details({ account, onChanged }: { account: MyAccount; onChanged: () => void }) {
  const t = useTranslations('portal.account');
  const tDomain = useTranslations('domain');
  const format = useFormat();
  const [isChanging, setIsChanging] = useState(false);
  const { loginPhone, phone, nationalId, dateOfBirth, gender } = account;
  const emergency = [account.emergencyContactName, account.emergencyContactPhone]
    .filter(Boolean)
    .join(', ');
  return (
    <Panel
      title={t('details')}
      actions={
        <Button size="sm" variant="secondary" onClick={() => setIsChanging(true)}>
          {t(loginPhone ? 'changePhone' : 'addPhone')}
        </Button>
      }
    >
      <Facts
        facts={[
          [
            t('name'),
            <span key="name" className="font-semibold">
              {account.fullName}
            </span>,
          ],
          [t('code'), account.patientCode],
          [t('born'), dateOfBirth && format.date(dateOfBirth)],
          [t('gender'), gender && tDomain(`gender.${gender}`)],
          [t('loginPhone'), loginPhone && phoneText(loginPhone)],
          [t('phone'), phone && phone !== loginPhone && phoneText(phone)],
          [t('nationalId'), nationalId && t('endsIn', { digits: nationalId.slice(-4) })],
          [t('address'), account.address],
          [t('occupation'), account.occupation],
          [t('emergency'), emergency],
        ]}
      />
      <p className="mt-4 text-sm text-muted-foreground">{t('detailsHint')}</p>
      {isChanging && <PhoneDialog onClose={() => setIsChanging(false)} onDone={onChanged} />}
    </Panel>
  );
}

function Family({ people, onChanged }: { people: FamilyMember[]; onChanged: () => void }) {
  const t = useTranslations('portal.family');
  const line = useFamilyLine();
  const { run, isBusy } = useAction();
  const [isAdding, setIsAdding] = useState(false);
  const [removing, setRemoving] = useState<FamilyMember | null>(null);
  const relatives = people.filter(({ isSelf }) => !isSelf);
  return (
    <Panel
      title={t('title')}
      actions={
        <Button size="sm" variant="secondary" onClick={() => setIsAdding(true)}>
          <Icon icon={PlusIcon} size={17} />
          {t('add')}
        </Button>
      }
    >
      {relatives.length ? (
        <ul className="divide-y divide-border">
          {relatives.map((person) => (
            <li key={person.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
              <Avatar name={person.fullName} />
              <div className="min-w-0 flex-1 basis-40">
                <p className="font-semibold">{person.fullName}</p>
                <p className="text-sm text-muted-foreground">{line(person)}</p>
              </div>
              <Badge
                variant={
                  person.status === 'VERIFIED'
                    ? 'done'
                    : person.status === 'WAITING'
                      ? 'warn'
                      : 'secondary'
                }
              >
                {t(`status.${person.status}`)}
              </Badge>
              <Button
                size="sm"
                variant="destructive"
                aria-label={t('removeName', { name: person.fullName })}
                onClick={() => setRemoving(person)}
              >
                {t('remove')}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">{t('none')}</p>
      )}
      <p className="mt-3 text-sm text-muted-foreground">{t('hint')}</p>
      {isAdding && <PersonDialog onClose={() => setIsAdding(false)} onAdded={onChanged} />}
      {removing && (
        <FormDialog
          isOpen
          onOpenChange={() => setRemoving(null)}
          title={t('removeTitle', { name: removing.fullName })}
          description={t('removeText')}
          submitLabel={t('remove')}
          isDestructive
          isBusy={isBusy}
          onSubmit={() =>
            void run(() => meApi.removePerson(removing.linkId ?? ''), {
              done: t('removed'),
              then: () => {
                setRemoving(null);
                onChanged();
              },
            })
          }
        />
      )}
    </Panel>
  );
}

function Privacy({ account, onChanged }: { account: MyAccount; onChanged: () => void }) {
  const t = useTranslations('portal.privacy');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const [isAsking, setIsAsking] = useState(false);
  const tChannel = useTranslations('domain.channel');
  const {
    allowsReminders,
    messageChannel,
    allowsStatistics,
    remindersSince,
    statisticsSince,
    requests,
  } = account;
  const decided = { allowsReminders, messageChannel, allowsStatistics };
  const consents = [
    { name: 'allowsReminders', isOn: allowsReminders, since: remindersSince },
    { name: 'allowsStatistics', isOn: allowsStatistics, since: statisticsSince },
  ] as const;
  return (
    <Panel title={t('title')}>
      <ul className="divide-y divide-border">
        {consents.map(({ name, isOn, since }) => (
          <li key={name}>
            <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
              <span>
                <span className="block font-semibold">{t(`${name}.title`)}</span>
                <span className="block text-sm text-muted-foreground">
                  {t(`${name}.text`)}
                  {since &&
                    ` ${t(isOn ? 'agreedOn' : 'withdrawnOn', { date: format.date(since) })}`}
                </span>
              </span>
              <Switch
                checked={isOn}
                disabled={isBusy}
                onCheckedChange={(next) =>
                  void run(() => meApi.setConsents({ ...decided, [name]: next }), {
                    done: t(next ? 'agreed' : 'withdrawn'),
                    then: onChanged,
                  })
                }
              />
            </label>
            {name === 'allowsReminders' && isOn && (
              <SelectField
                className="max-w-sm pb-4"
                label={t('messageChannel.title')}
                hint={t('messageChannel.text')}
                value={messageChannel}
                disabled={isBusy}
                onValueChange={(next) =>
                  void run(() => meApi.setConsents({ ...decided, messageChannel: next }), {
                    done: t('messageChannel.saved'),
                    then: onChanged,
                  })
                }
                options={MESSAGE_CHANNELS.map((value) => ({ value, label: tChannel(value) }))}
              />
            )}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-muted-foreground">{t('careData')}</p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <h3 className="font-semibold">{t('requests')}</h3>
        <Button size="sm" variant="secondary" onClick={() => setIsAsking(true)}>
          {t('ask')}
        </Button>
      </div>
      {requests.length > 0 && (
        <ul className="mt-2 divide-y divide-border">
          {requests.map(({ id, kind, number, detail, dueOn, status, result }) => (
            <li key={id} className="flex flex-wrap items-start justify-between gap-2 py-3">
              <div className="min-w-0 flex-1 basis-52">
                <p className="font-medium">{t(`kind.${kind}`)}</p>
                <p className="text-sm text-muted-foreground">
                  {number}. {detail}
                </p>
                {result && <p className="mt-1 text-sm">{t('answer', { text: result })}</p>}
              </div>
              <Badge
                variant={status === 'DONE' ? 'done' : status === 'OPEN' ? 'warn' : 'secondary'}
              >
                {status === 'OPEN'
                  ? t('due', { date: format.date(dueOn) })
                  : t(status === 'DONE' ? 'done' : 'refused')}
              </Badge>
            </li>
          ))}
        </ul>
      )}
      {isAsking && <RequestDialog onClose={() => setIsAsking(false)} onAsked={onChanged} />}
    </Panel>
  );
}

const MIN_DETAIL = 5;

function RequestDialog({ onClose, onAsked }: { onClose: () => void; onAsked: () => void }) {
  const t = useTranslations('portal.privacy');
  const { run, isBusy } = useAction();
  const [kind, setKind] = useState<DataRequestKind>('COPY');
  const [detail, setDetail] = useState('');
  return (
    <FormDialog
      isOpen
      onOpenChange={onClose}
      title={t('askTitle')}
      submitLabel={t('send')}
      isBusy={isBusy}
      blocked={detail.trim().length < MIN_DETAIL && t('needDetail')}
      onSubmit={() =>
        void run(() => meApi.askAboutData(kind, detail.trim()), {
          done: t('sent'),
          then: () => {
            onAsked();
            onClose();
          },
        })
      }
    >
      <ChoiceField
        label={t('what')}
        value={kind}
        onValueChange={setKind}
        options={DATA_REQUESTS.map((value) => ({ value, label: t(`short.${value}`) }))}
      />
      <p className="rounded-xl bg-muted px-3.5 py-2.5 text-sm text-muted-ink">
        {t(`about.${kind}`)}
      </p>
      <TextField
        label={t('detail')}
        rows={3}
        value={detail}
        onValueChange={setDetail}
        maxLength={500}
      />
    </FormDialog>
  );
}

function Health({ account }: { account: MyAccount }) {
  const t = useTranslations('portal.health');
  const { bloodType, allergyList, allergyStatus, chronicConditions, familyHistory } = account;
  return (
    <Panel title={t('title')}>
      <dl className="grid gap-3">
        {(
          [
            [t('blood'), bloodType],
            [
              t('allergies'),
              allergyList.map(({ substance }) => substance).join(', ') ||
                (allergyStatus === 'NONE' && t('noAllergy')),
            ],
            [t('conditions'), chronicConditions],
            [t('family'), familyHistory],
          ] as const
        ).map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value || t('unknown')}</dd>
          </div>
        ))}
      </dl>
      <Button asChild variant="secondary" className="mt-4 w-full">
        <Link href="/patient/meds">{t('toMedicines')}</Link>
      </Button>
    </Panel>
  );
}

const ACTIONS = [
  'RECORD_VIEW',
  'RECORD_EDIT',
  'RECORD_PRINT',
  'RECORD_EXPORT',
  'EMERGENCY_OPEN',
] as const;
type Action = (typeof ACTIONS)[number];
const isAction = (action: string): action is Action => ACTIONS.some((known) => known === action);
const isRole = (role: string): role is StaffRole => STAFF_ROLES.some((known) => known === role);
const SHOWN = 5;

function OpenedBy({ account }: { account: MyAccount }) {
  const t = useTranslations('portal.openedBy');
  const tRole = useTranslations('domain.roles');
  const format = useFormat();
  const doctorName = useDoctorName();
  const [isAll, setIsAll] = useState(false);
  const rows = account.openedBy.filter(({ action }) => isAction(action));
  return (
    <Panel title={t('title')}>
      {rows.length ? (
        <ul className="divide-y divide-border">
          {rows.slice(0, isAll ? undefined : SHOWN).map(({ id, action, createdAt, by, roles }) => (
            <li key={id} className="py-2.5">
              <p className="font-medium">
                {(roles.includes('DOCTOR') ? doctorName(by) : by) || t('somebody')}
              </p>
              <p className="text-sm text-muted-foreground">
                {[
                  ...roles.filter(isRole).map((role) => tRole(role)),
                  isAction(action) && t(`action.${action}`),
                  format.dateTime(createdAt),
                ]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">{t('none')}</p>
      )}
      {rows.length > SHOWN && !isAll && (
        <Button variant="ghost" size="sm" className="mt-2" onClick={() => setIsAll(true)}>
          {t('all', { count: rows.length })}
        </Button>
      )}
    </Panel>
  );
}
