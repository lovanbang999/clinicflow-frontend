'use client';

import { useTranslations } from 'next-intl';
import { ListTable, type Column } from '@/components/clinic/ListTable';
import { Panel } from '@/components/clinic/StaffPage';
import { STAFF_ROLES } from '@/lib/auth/permissions';

const ROLES = [...STAFF_ROLES, 'PATIENT'] as const;
type Row = { id: (typeof ROLES)[number] };

/** The rules of the backend in plain words, for whoever asks who can see what. */
export function RoleTable() {
  const t = useTranslations('compliance.roles');
  const tRoles = useTranslations('domain.roles');
  const columns: Column<Row>[] = [
    {
      key: 'role',
      header: t('columns.role'),
      className: 'font-semibold @max-2xl:basis-full',
      cell: ({ id }) => (id === 'PATIENT' ? t('PATIENT.name') : tRoles(id)),
    },
    { key: 'read', header: t('columns.read'), cell: ({ id }) => t(`${id}.read`) },
    { key: 'write', header: t('columns.write'), cell: ({ id }) => t(`${id}.write`) },
    { key: 'sign', header: t('columns.sign'), cell: ({ id }) => t(`${id}.sign`) },
  ];
  return (
    <>
      <p className="max-w-3xl text-muted-foreground">{t('text')}</p>
      <Panel isFlush>
        <ListTable label={t('columns.role')} columns={columns} rows={ROLES.map((id) => ({ id }))} />
      </Panel>
    </>
  );
}
