'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { FormDialog } from '@/components/core/FormDialog';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Panel } from '@/components/core/Panel';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { MissingTranslations } from '@/features/catalogue/components/MissingTranslations';
import { useAction } from '@/hooks/useAction';
import type { useBoard } from '@/hooks/useBoard';
import { adminRoomsApi, type AdminRoom } from '../api/admin-rooms';
import { RoomDialog } from './RoomDialog';

interface RoomListProps {
  rooms: ReturnType<typeof useBoard<AdminRoom[]>>;
  isAdding: boolean;
  onAdded: () => void;
}

/** The rooms doctors, tests and procedures are given to. A closed room stays in old records. */
export function RoomList({ rooms, isAdding, onAdded }: RoomListProps) {
  const t = useTranslations('clinic.rooms');
  const { run, isBusy } = useAction();
  const [edited, setEdited] = useState<AdminRoom | null>(null);
  const [closing, setClosing] = useState<AdminRoom | null>(null);

  const close = () => {
    setEdited(null);
    setClosing(null);
    onAdded();
  };
  const finish = () => {
    close();
    void rooms.reload();
  };

  const columns: Column<AdminRoom>[] = [
    {
      key: 'room',
      header: t('columns.room'),
      className: '@max-2xl:basis-full',
      cell: ({ name, floor, capacity }) => (
        <>
          <p className="font-semibold">{name}</p>
          <p className="text-sm text-muted-foreground">
            {[floor && t('floorOf', { floor }), t('holds', { count: capacity })]
              .filter(Boolean)
              .join(', ')}
          </p>
        </>
      ),
    },
    { key: 'type', header: t('columns.type'), cell: ({ type }) => t(`type.${type}`) },
    {
      key: 'users',
      header: t('columns.users'),
      className: '@max-2xl:hidden',
      cell: ({ _count }) =>
        _count?.doctorProfiles ? (
          t('doctors', { count: _count.doctorProfiles })
        ) : (
          <span className="text-muted-foreground">{t('nobody')}</span>
        ),
    },
    {
      key: 'state',
      header: t('columns.state'),
      cell: ({ isActive }) => (
        <Badge variant={isActive ? 'done' : 'secondary'}>{t(isActive ? 'inUse' : 'closed')}</Badge>
      ),
    },
    {
      key: 'actions',
      header: t('change'),
      align: 'right',
      isAction: true,
      cell: (room) =>
        room.isActive ? (
          <div className="inline-flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              aria-label={t('edit', { name: room.name })}
              onClick={() => setEdited(room)}
            >
              {t('change')}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              aria-label={`${t('close')}: ${room.name}`}
              onClick={() => setClosing(room)}
            >
              {t('close')}
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="secondary"
            aria-label={`${t('reopen')}: ${room.name}`}
            disabled={isBusy}
            onClick={() =>
              run(() => adminRoomsApi.updateRoom(room.id, { isActive: true }), {
                done: t('reopened'),
                then: finish,
              })
            }
          >
            {t('reopen')}
          </Button>
        ),
    },
  ];

  return (
    <>
      <MissingTranslations types={['room']} onSaved={() => void rooms.reload()} />
      <Panel isFlush>
        <DataState {...rooms} onRetry={rooms.reload} empty={<EmptyState title={t('none')} />}>
          {(rows) => <ListTable label={t('columns.room')} columns={columns} rows={rows} />}
        </DataState>
      </Panel>
      {(isAdding || edited) && <RoomDialog room={edited} onClose={close} onDone={finish} />}
      {closing && (
        <FormDialog
          isOpen
          onOpenChange={close}
          title={t('closeTitle', { name: closing.name })}
          description={t('closeText')}
          submitLabel={t('close')}
          isDestructive
          isBusy={isBusy}
          onSubmit={() =>
            run(() => adminRoomsApi.deleteRoom(closing.id), { done: t('closedDone'), then: finish })
          }
        />
      )}
    </>
  );
}
