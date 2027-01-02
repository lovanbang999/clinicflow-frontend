'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { SelectField, TextField } from '@/components/clinic/fields';
import { ListTable, type Column } from '@/components/clinic/ListTable';
import { Panel } from '@/components/clinic/StaffPage';
import { TablePagination } from '@/components/shared/TablePagination';
import { DataState } from '@/components/ui/data-state';
import { EmptyState } from '@/components/ui/empty-state';
import { useBoard } from '@/hooks/useBoard';
import { useDebounce } from '@/hooks/useDebounce';
import { useFormat } from '@/hooks/useFormat';
import { STAFF_ROLES, type StaffRole } from '@/lib/auth/permissions';
import { accessApi, AUDIT_ACTIONS, type AuditAction, type AuditLogEntry } from '../api/access';

const PAGE_SIZE = 20;
const ALL = 'ALL';

/** A calendar day at the clinic (UTC+7, no summer time) as a moment. */
const dayStart = (day: string) => (day ? `${day}T00:00:00+07:00` : undefined);
const dayEnd = (day: string) => (day ? `${day}T23:59:59.999+07:00` : undefined);

const textOf = (entry: AuditLogEntry, key: string) => {
  const value = entry.newValue?.[key];
  return typeof value === 'string' ? value : null;
};

/** Who did what with whose record. It only grows, nobody can change it. */
export function AccessLog() {
  const t = useTranslations('staff.accessLog');
  const tRoles = useTranslations('domain.roles');
  const format = useFormat();
  const [filters, setFilters] = useState({
    search: '',
    action: ALL as AuditAction | typeof ALL,
    from: '',
    to: '',
    page: 1,
  });
  const query = useDebounce(filters, 300);
  const log = useBoard(
    () =>
      accessApi.getLogs({
        search: query.search.trim() || undefined,
        action: query.action === ALL ? undefined : query.action,
        from: dayStart(query.from),
        to: dayEnd(query.to),
        page: query.page,
        limit: PAGE_SIZE,
      }),
    [query],
  );
  const filter = (change: Partial<typeof filters>) => setFilters((now) => ({ ...now, page: 1, ...change }));

  const roleNames = (roles: string | null) =>
    (roles ?? '')
      .split(',')
      .filter(Boolean)
      .map((role) => (STAFF_ROLES.includes(role as StaffRole) ? tRoles(role as StaffRole) : t('patientRole')))
      .join(', ');

  const columns: Column<AuditLogEntry>[] = [
    {
      key: 'time',
      header: t('columns.time'),
      className: 'whitespace-nowrap tabular-nums',
      cell: ({ createdAt }) => format.dateTime(createdAt),
    },
    {
      key: 'actor',
      header: t('columns.actor'),
      cell: ({ actor, actorRoles }) => (
        <>
          <p className="font-semibold">{actor?.fullName}</p>
          <p className="text-sm text-muted-foreground">{roleNames(actorRoles)}</p>
        </>
      ),
    },
    {
      key: 'action',
      header: t('columns.action'),
      cell: (entry) => (
        <>
          <p>{t(`actions.${entry.action}`)}</p>
          {textOf(entry, 'reason') && (
            <p className="max-w-sm text-sm text-muted-foreground">{textOf(entry, 'reason')}</p>
          )}
        </>
      ),
    },
    {
      key: 'subject',
      header: t('columns.subject'),
      cell: (entry) =>
        entry.patient ? (
          <>
            <p>{entry.patient.fullName}</p>
            <p className="text-sm text-muted-foreground">{entry.patient.patientCode}</p>
          </>
        ) : (
          <span className="break-all">{textOf(entry, 'path')}</span>
        ),
    },
    {
      key: 'ip',
      header: t('columns.ip'),
      className: 'text-muted-foreground tabular-nums @max-2xl:hidden',
      cell: ({ ipAddress }) => ipAddress,
    },
  ];

  return (
    <>
      <Panel>
        <p className="mb-4 text-sm text-muted-foreground">{t('subtitle')}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1.4fr_1fr_1fr]">
          <TextField label={t('search')} value={filters.search} onValueChange={(search) => filter({ search })} />
          <SelectField
            label={t('action')}
            value={filters.action}
            onValueChange={(action) => filter({ action })}
            options={[
              { value: ALL, label: t('allActions') },
              ...AUDIT_ACTIONS.map((action) => ({ value: action, label: t(`actions.${action}`) })),
            ]}
          />
          <TextField
            label={t('from')}
            type="date"
            max={filters.to || undefined}
            value={filters.from}
            onValueChange={(from) => filter({ from })}
          />
          <TextField
            label={t('to')}
            type="date"
            min={filters.from || undefined}
            value={filters.to}
            onValueChange={(to) => filter({ to })}
          />
        </div>
      </Panel>
      <Panel isFlush>
        <DataState
          {...log}
          onRetry={log.reload}
          isEmpty={({ items }) => items.length === 0}
          empty={<EmptyState title={t('empty')} />}
        >
          {({ items, pagination }) => (
            <>
              <ListTable label={t('title')} columns={columns} rows={items} />
              <TablePagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={(page) => filter({ page })}
                previousLabel={t('previous')}
                nextLabel={t('next')}
              >
                {t('showing', {
                  page: pagination.page,
                  totalPages: pagination.totalPages,
                  total: pagination.total,
                })}
              </TablePagination>
            </>
          )}
        </DataState>
      </Panel>
    </>
  );
}
