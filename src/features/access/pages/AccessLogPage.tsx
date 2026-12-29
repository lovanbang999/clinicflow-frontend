'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { TablePagination } from '@/components/shared/TablePagination';
import { accessApi, AUDIT_ACTIONS, type AuditAction, type AuditLogEntry } from '@/features/access/api/access';
import { useDebounce } from '@/hooks/useDebounce';
import { STAFF_ROLES, type StaffRole } from '@/lib/auth/permissions';
import type { PaginatedResult } from '@/types';
import { useFormat } from '@/hooks/useFormat';

const PAGE_SIZE = 20;
const ALL = 'ALL';

/** A calendar day at the clinic (UTC+7, no summer time) as a moment. */
const dayStart = (day: string) => (day ? `${day}T00:00:00+07:00` : undefined);
const dayEnd = (day: string) => (day ? `${day}T23:59:59.999+07:00` : undefined);

export default function AccessLogPage() {
  const formats = useFormat();
  const t = useTranslations('staff');
  const tRoles = useTranslations('domain.roles');
  const [filters, setFilters] = useState({ search: '', action: ALL, from: '', to: '', page: 1 });
  const [attempt, setAttempt] = useState(0);
  const query = useDebounce(filters, 300);
  const [result, setResult] = useState<PaginatedResult<AuditLogEntry> | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    let isStale = false;
    accessApi
      .getLogs({
        search: query.search.trim() || undefined,
        action: query.action === ALL ? undefined : (query.action as AuditAction),
        from: dayStart(query.from),
        to: dayEnd(query.to),
        page: query.page,
        limit: PAGE_SIZE,
      })
      .then((data) => {
        if (isStale) return;
        setResult(data);
        setHasFailed(false);
      })
      .catch(() => {
        if (!isStale) setHasFailed(true);
      });
    return () => {
      isStale = true;
    };
  }, [query, attempt]);

  const setFilter = (change: Partial<typeof filters>) =>
    setFilters((current) => ({ ...current, page: 1, ...change }));

  const roleNames = (roles: string | null) =>
    (roles ?? '')
      .split(',')
      .filter(Boolean)
      .map((role) =>
        STAFF_ROLES.includes(role as StaffRole)
          ? tRoles(role as StaffRole)
          : t('accessLog.patientRole'),
      )
      .join(', ');

  const subject = (entry: AuditLogEntry) => {
    if (entry.patient) return `${entry.patient.fullName} (${entry.patient.patientCode})`;
    const path = entry.newValue?.path;
    return typeof path === 'string' ? path : '';
  };

  const reason = (entry: AuditLogEntry) => {
    const text = entry.newValue?.reason;
    return typeof text === 'string' ? text : null;
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 sm:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('accessLog.title')}</h1>
        <p className="mt-1.5 text-sm text-muted-ink">{t('accessLog.subtitle')}</p>
      </div>

      <div className="grid gap-4 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1.3fr_1fr_1fr]">
        <div className="space-y-2">
          <Label htmlFor="log-search">{t('accessLog.search')}</Label>
          <Input
            id="log-search"
            type="search"
            value={filters.search}
            onChange={(event) => setFilter({ search: event.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="log-action">{t('accessLog.action')}</Label>
          <Select value={filters.action} onValueChange={(action) => setFilter({ action })}>
            <SelectTrigger id="log-action" className="w-full cursor-pointer">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>{t('accessLog.allActions')}</SelectItem>
              {AUDIT_ACTIONS.map((action) => (
                <SelectItem key={action} value={action}>
                  {t(`accessLog.actions.${action}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="log-from">{t('accessLog.from')}</Label>
          <Input
            id="log-from"
            type="date"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(event) => setFilter({ from: event.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="log-to">{t('accessLog.to')}</Label>
          <Input
            id="log-to"
            type="date"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(event) => setFilter({ to: event.target.value })}
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {hasFailed ? (
          <div role="alert" className="flex flex-wrap items-center gap-4 p-6 text-sm text-muted-ink">
            {t('loadError')}
            <Button variant="outline" size="sm" onClick={() => setAttempt((count) => count + 1)}>
              {t('retry')}
            </Button>
          </div>
        ) : !result ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-8 w-full" />
            ))}
          </div>
        ) : result.items.length === 0 ? (
          <p className="p-6 text-sm text-muted-ink">{t('accessLog.empty')}</p>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  {(['time', 'actor', 'action', 'subject', 'ip'] as const).map((column) => (
                    <TableHead key={column} className="whitespace-nowrap">
                      {t(`accessLog.columns.${column}`)}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.items.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="whitespace-nowrap tabular-nums">
                      {formats.dateTime(entry.createdAt)}
                    </TableCell>
                    <TableCell>
                      <p className="font-medium text-foreground">{entry.actor?.fullName}</p>
                      <p className="text-xs text-muted-foreground">{roleNames(entry.actorRoles)}</p>
                    </TableCell>
                    <TableCell>
                      {t(`accessLog.actions.${entry.action}`)}
                      {reason(entry) && (
                        <p className="max-w-sm text-xs text-muted-foreground">{reason(entry)}</p>
                      )}
                    </TableCell>
                    <TableCell>{subject(entry)}</TableCell>
                    <TableCell className="text-xs tabular-nums text-muted-foreground">{entry.ipAddress}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              page={result.pagination.page}
              totalPages={result.pagination.totalPages}
              onPageChange={(page) => setFilter({ page })}
              previousLabel={t('accessLog.previous')}
              nextLabel={t('accessLog.next')}
            >
              {t('accessLog.showing', {
                page: result.pagination.page,
                totalPages: result.pagination.totalPages,
                total: result.pagination.total,
              })}
            </TablePagination>
          </>
        )}
      </div>
    </div>
  );
}
