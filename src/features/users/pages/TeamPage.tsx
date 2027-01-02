'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { DotsThreeIcon, PlusIcon } from '@phosphor-icons/react';
import { TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Notice } from '@/components/core/Notice';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Avatar } from '@/components/core/Avatar';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Icon } from '@/components/core/Icon';
import { MissingTranslations } from '@/features/catalogue/components/MissingTranslations';
import { HoursForm } from '@/features/appointments/components/HoursForm';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { useAuthStore } from '@/lib/store/authStore';
import { useDoctorName } from '@/hooks/useDoctorName';
import { STAFF_ROLES } from '@/lib/auth/permissions';
import { teamApi, type TeamMember } from '../api/team';
import { StaffDialog, type NewAccount } from '../components/StaffDialog';
import {
  TemporaryPasswordDialog,
  type TemporaryPassword,
} from '../components/TemporaryPasswordDialog';

type Dialog =
  | { kind: 'form'; member: TeamMember | null }
  | { kind: 'reset' | 'lock'; member: TeamMember }
  | { kind: 'hours'; doctor: { id: string; fullName: string } };

const STATE_TONES = {
  IN_USE: 'done',
  NEW: 'warn',
  PAUSED: 'destructive',
  LOCKED: 'secondary',
} as const;

/** Everybody who has an account here, what they may do, and whether they can get in. */
export default function TeamPage() {
  const t = useTranslations('team');
  const tTemp = useTranslations('staff.temporaryPassword');
  const tRoles = useTranslations('domain.roles');
  const doctorName = useDoctorName();
  // Nobody locks themselves out, and their own password is changed in their account
  const ownId = useAuthStore((state) => state.user?.id);
  const { run, isBusy } = useAction();
  const board = useBoard(() => teamApi.list());
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [issued, setIssued] = useState<TemporaryPassword | null>(null);
  const [newDoctor, setNewDoctor] = useState<{ id: string; fullName: string } | null>(null);
  const [reason, setReason] = useState('');

  const team = board.data ?? [];
  const active = team.filter(({ isActive }) => isActive);
  const hasLead = active.some(({ roles }) => roles.includes('CLINICAL_LEAD'));
  const close = () => setDialog(null);
  const finish = () => {
    close();
    void board.reload();
  };
  const open = (next: Dialog) => {
    setReason('');
    setDialog(next);
  };

  const created = (account?: NewAccount) => {
    finish();
    if (!account) return;
    setIssued(account);
    if (account.isDoctor) setNewDoctor({ id: account.id, fullName: account.fullName });
  };

  const columns: Column<TeamMember>[] = [
    {
      key: 'person',
      header: t('columns.person'),
      className: '@max-2xl:basis-full',
      cell: (member) => (
        <div className="flex items-center gap-3">
          <Avatar name={member.fullName} />
          <div className="min-w-0">
            <p className="font-semibold">
              {member.doctor ? doctorName(member.fullName) : member.fullName}
            </p>
            <p className="text-sm break-all text-muted-foreground">
              {member.username ?? member.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'roles',
      header: t('columns.roles'),
      cell: ({ roles }) => (
        <div className="flex flex-wrap gap-1.5">
          {STAFF_ROLES.filter((role) => roles.includes(role)).map((role) => (
            <Badge key={role} variant="secondary">
              {tRoles(role)}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'license',
      header: t('columns.license'),
      className: '@max-2xl:hidden',
      cell: ({ licenseNumber }) =>
        licenseNumber ?? <span className="text-muted-foreground">{t('noLicense')}</span>,
    },
    {
      key: 'account',
      header: t('columns.account'),
      cell: ({ state, lockReason, doctor, isActive }) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={STATE_TONES[state]}>{t(`state.${state}`)}</Badge>
          {doctor && isActive && !doctor.hasHours && <Badge variant="warn">{t('noHours')}</Badge>}
          {state === 'LOCKED' && lockReason && (
            <span className="block w-full text-sm text-muted-foreground">
              {t('because', { reason: lockReason })}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: t('edit'),
      align: 'right',
      isAction: true,
      cell: (member) => (
        <div className="inline-flex items-center gap-2">
          {member.state === 'PAUSED' && (
            <Button
              size="sm"
              disabled={isBusy}
              onClick={() =>
                run(() => teamApi.unlock(member.id), { done: t('unlocked'), then: finish })
              }
            >
              {t('unlock')}
            </Button>
          )}
          {member.isActive ? (
            <Button
              size="sm"
              variant="secondary"
              aria-label={`${t('edit')}: ${member.fullName}`}
              onClick={() => open({ kind: 'form', member })}
            >
              {t('edit')}
            </Button>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              aria-label={`${t('reopen')}: ${member.fullName}`}
              disabled={isBusy}
              onClick={() =>
                run(() => teamApi.setActive(member.id, true), { done: t('reopened'), then: finish })
              }
            >
              {t('reopen')}
            </Button>
          )}
          {member.isActive && member.id !== ownId && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={t('more', { name: member.fullName })}
                >
                  <Icon icon={DotsThreeIcon} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {member.doctor && !member.doctor.hasHours && (
                  <DropdownMenuItem onSelect={() => open({ kind: 'hours', doctor: member })}>
                    {t('hours')}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onSelect={() => open({ kind: 'reset', member })}>
                  {t('reset')}
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => open({ kind: 'lock', member })}
                >
                  {t('lock')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      ),
    },
  ];

  return (
    <StaffPage
      title={t('title')}
      subtitle={
        board.data &&
        [
          t('subtitle', { active: active.length }),
          active.length < team.length && t('locked', { count: team.length - active.length }),
        ]
          .filter(Boolean)
          .join(', ')
      }
      actions={
        <Button onClick={() => open({ kind: 'form', member: null })}>
          <Icon icon={PlusIcon} size={18} />
          {t('add')}
        </Button>
      }
    >
      <MissingTranslations types={['doctor']} />
      {board.data && !hasLead && (
        <Notice tone="warn" title={t('noLead')}>
          {t('noLeadText')}
        </Notice>
      )}
      <Panel isFlush>
        <DataState {...board} onRetry={board.reload}>
          {(rows) => <ListTable label={t('title')} columns={columns} rows={rows} />}
        </DataState>
      </Panel>

      {dialog?.kind === 'form' && (
        <StaffDialog
          member={dialog.member}
          taken={team.flatMap(({ username }) => username ?? [])}
          onClose={close}
          onDone={created}
        />
      )}
      {dialog?.kind === 'reset' && (
        <FormDialog
          isOpen
          onOpenChange={close}
          title={tTemp('resetTitle', { name: dialog.member.fullName })}
          description={tTemp('resetDescription')}
          submitLabel={tTemp('reset')}
          isBusy={isBusy}
          onSubmit={() =>
            run(() => teamApi.resetPassword(dialog.member.id), {
              then: (password) => {
                setIssued({
                  fullName: dialog.member.fullName,
                  username: dialog.member.username,
                  password,
                });
                finish();
              },
            })
          }
        />
      )}
      {dialog?.kind === 'lock' && (
        <FormDialog
          isOpen
          onOpenChange={close}
          title={t('lockTitle', { name: dialog.member.fullName })}
          description={t('lockText')}
          submitLabel={t('lock')}
          isDestructive
          isBusy={isBusy}
          onSubmit={() =>
            run(() => teamApi.setActive(dialog.member.id, false, reason.trim()), {
              done: t('lockedDone'),
              then: finish,
            })
          }
        >
          {dialog.member.patientsWaiting > 0 && (
            <Notice
              tone="warn"
              title={t('lockWaiting', { count: dialog.member.patientsWaiting })}
            />
          )}
          <TextField
            label={t('lockReason')}
            value={reason}
            onValueChange={setReason}
            maxLength={500}
            autoFocus
          />
        </FormDialog>
      )}
      {dialog?.kind === 'hours' && (
        <HoursForm
          doctor={{
            ...dialog.doctor,
            workingHours: [],
            doctorProfile: null,
            offDays: [],
            breakTimes: [],
          }}
          onClose={close}
          onDone={finish}
        />
      )}
      <TemporaryPasswordDialog
        issued={issued}
        onClose={() => {
          setIssued(null);
          if (newDoctor) open({ kind: 'hours', doctor: newDoctor });
          setNewDoctor(null);
        }}
      />
    </StaffPage>
  );
}
