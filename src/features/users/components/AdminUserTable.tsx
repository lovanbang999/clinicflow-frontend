'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import {
  PencilSimpleIcon,
  KeyIcon,
  ProhibitIcon,
  TrashIcon,
  CaretUpDownIcon,
  CaretUpIcon,
  CaretDownIcon,
} from '@phosphor-icons/react';
import { User } from '@/types';
import { SuspendUserDialog } from './SuspendUserDialog';
import { DeleteUserDialog } from './DeleteUserDialog';
import { getLeadingInitials } from '@/lib/utils/helpers';
import { useFormat } from '@/hooks/useFormat';

type Status = 'Active' | 'Inactive';
type SortKey = 'fullName' | 'createdAt';
type SortDir = 'asc' | 'desc';

const STATUS_STYLES: Record<Status, { wrapper: string; dot: string }> = {
  Active: {
    wrapper: 'bg-done-soft text-done border-done/25',
    dot: 'bg-done',
  },
  Inactive: {
    wrapper: 'bg-destructive-soft text-destructive border-destructive/25',
    dot: 'bg-destructive',
  },
};

interface AdminUserTableProps {
  users: User[];
  loadingList: boolean;
  onEdit: (user: User) => void;
  onResetPassword: (user: User) => void;
  onToggleStatus: (user: User, reason: string) => void;
  onDelete: (id: string) => void;
}

function SortIcon({ col, sortKey, sortDir }: { col: SortKey; sortKey: SortKey; sortDir: SortDir }) {
  if (col !== sortKey) return <CaretUpDownIcon size={13} className="text-muted-foreground" />;
  return sortDir === 'asc' ? <CaretUpIcon size={13} className="text-primary" /> : <CaretDownIcon size={13} className="text-primary" />;
}

export function AdminUserTable({
  users,
  loadingList,
  onEdit,
  onResetPassword,
  onToggleStatus,
  onDelete,
}: AdminUserTableProps) {
  const t = useTranslations('adminUsers');
  const formats = useFormat();
  const tRoles = useTranslations('domain.roles');
  const tPassword = useTranslations('staff.temporaryPassword');
  const [suspendConfirmUser, setSuspendConfirmUser] = useState<User | null>(null);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<User | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('createdAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sortedUsers = useMemo(() => {
    return [...users].sort((a, b) => {
      let valA: string | number = '';
      let valB: string | number = '';
      if (sortKey === 'fullName') { valA = a.fullName.toLowerCase(); valB = b.fullName.toLowerCase(); }
      else if (sortKey === 'createdAt') { valA = a.createdAt; valB = b.createdAt; }
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [users, sortKey, sortDir]);

  return (
    <div className="overflow-x-auto flex-1">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface border-b border-border">
            {/* Sortable: user (fullName) */}
            <th
              onClick={() => handleSort('fullName')}
              className="py-4 px-6 text-xs font-medium text-muted-foreground cursor-pointer hover:text-primary select-none"
            >
              <span className="flex items-center gap-1.5">
                {t('table.columns.user')}
                <SortIcon col="fullName" sortKey={sortKey} sortDir={sortDir} />
              </span>
            </th>
            <th className="py-4 px-6 text-xs font-medium text-muted-foreground">
              {t('table.columns.role')}
            </th>
            {/* Status - not sortable */}
            <th className="py-4 px-6 text-xs font-medium text-muted-foreground">
              {t('table.columns.status')}
            </th>
            {/* Sortable: joinedDate */}
            <th
              onClick={() => handleSort('createdAt')}
              className="py-4 px-6 text-xs font-medium text-muted-foreground cursor-pointer hover:text-primary select-none"
            >
              <span className="flex items-center gap-1.5">
                {t('table.columns.joinedDate')}
                <SortIcon col="createdAt" sortKey={sortKey} sortDir={sortDir} />
              </span>
            </th>
            <th className="py-4 px-6 text-xs font-medium text-muted-foreground text-right">
              {t('table.columns.action')}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {sortedUsers.length === 0 && !loadingList ? (
            <tr>
              <td colSpan={5} className="py-16 text-center text-muted-foreground text-sm">
                {t('table.empty')}
              </td>
            </tr>
          ) : (
            sortedUsers.map((u) => {
              const derivedStatus = u.isActive ? 'Active' : 'Inactive';
              const statusStyle = STATUS_STYLES[derivedStatus];
              return (
                <tr
                  key={u.id}
                  className="hover:bg-surface transition-colors group"
                >
                  {/* User */}
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-4">
                      {u.avatar ? (
                        <div
                          className="size-10 rounded-full bg-cover bg-center border border-border shrink-0"
                          style={{ backgroundImage: `url("${u.avatar}")` }}
                        />
                      ) : (
                        <div
                          className="size-10 rounded-full flex items-center justify-center font-bold text-sm border shrink-0 bg-soft text-primary border-primary/25"
                        >
                          {getLeadingInitials(u.fullName)}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-bold text-foreground">{u.fullName}</p>
                        <p className="text-xs text-muted-foreground">{u.username ?? u.email}</p>
                      </div>
                    </div>
                  </td>

                  {/* Role */}
                  <td className="py-4 px-6">
                    <div className="flex flex-wrap gap-1.5">
                      {u.roles.map((role) => (
                        <span
                          key={role}
                          className="rounded-full border border-border bg-surface px-2.5 py-1 text-xs text-muted-ink"
                        >
                          {tRoles(role)}
                        </span>
                      ))}
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-4 px-6">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${statusStyle.wrapper}`}
                    >
                      <span className={`size-1.5 rounded-full ${statusStyle.dot}`} />
                      {t(`table.statuses.${derivedStatus}`)}
                    </span>
                  </td>

                  {/* Joined Date */}
                  <td className="py-4 px-6">
                    <p className="text-sm font-medium text-muted-foreground">
                      {formats.date(u.createdAt)}
                    </p>
                  </td>

                  {/* Actions */}
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onEdit(u)}
                        title={t('table.actions.edit')}
                        aria-label={t('table.actions.edit')}
                        className="p-1.5 hover:bg-soft text-muted-foreground hover:text-primary rounded-lg transition-colors cursor-pointer"
                      >
                        <PencilSimpleIcon size={18} />
                      </button>
                      <button
                        onClick={() => onResetPassword(u)}
                        title={tPassword('reset')}
                        aria-label={tPassword('reset')}
                        className="p-1.5 hover:bg-soft text-muted-foreground hover:text-primary rounded-lg transition-colors cursor-pointer"
                      >
                        <KeyIcon size={18} />
                      </button>
                      <button
                        onClick={() => setSuspendConfirmUser(u)}
                        title={u.isActive ? t('table.actions.suspend') : t('table.actions.reinstate')}
                        className="p-1.5 hover:bg-warn-soft text-muted-foreground hover:text-warn rounded-lg transition-colors cursor-pointer"
                      >
                        <ProhibitIcon size={18} className={!u.isActive ? 'text-warn' : ''} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmUser(u)}
                        title={t('table.actions.delete')}
                        aria-label={t('table.actions.delete')}
                        className="p-1.5 hover:bg-destructive-soft text-muted-foreground hover:text-destructive rounded-lg transition-colors cursor-pointer"
                      >
                        <TrashIcon size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      <SuspendUserDialog
        user={suspendConfirmUser}
        open={!!suspendConfirmUser}
        onOpenChange={(open) => !open && setSuspendConfirmUser(null)}
        onConfirm={(u, reason) => {
          onToggleStatus(u, reason);
          setSuspendConfirmUser(null);
        }}
        loading={loadingList}
      />

      <DeleteUserDialog
        user={deleteConfirmUser}
        open={!!deleteConfirmUser}
        onOpenChange={(open) => !open && setDeleteConfirmUser(null)}
        onConfirm={(id) => {
          onDelete(id);
          setDeleteConfirmUser(null);
        }}
        loading={loadingList}
      />
    </div>
  );
}
