'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { SelectField, TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { officialText } from '@/features/catalogue/api/translations';
import { TranslationFields } from '@/features/catalogue/components/TranslationFields';
import { useCatalogueTexts } from '@/features/catalogue/hooks/useCatalogueTexts';
import { useAction } from '@/hooks/useAction';
import { useForm } from '@/hooks/useForm';
import { adminRoomsApi, ROOM_TYPES, type AdminRoom, type RoomType } from '../api/admin-rooms';

interface RoomDialogProps {
  /** Nobody means a new one. */
  room: AdminRoom | null;
  onClose: () => void;
  onDone: () => void;
}

export function RoomDialog({ room, onClose, onDone }: RoomDialogProps) {
  const t = useTranslations('clinic');
  const { run, isBusy } = useAction();
  const texts = useCatalogueTexts('room');
  const { load } = texts;
  const [form, set] = useForm(() => ({
    name: room ? officialText(room, 'name') : '',
    type: room?.type ?? ('CONSULTATION' as RoomType),
    floor: room?.floor ?? '',
    capacity: String(room?.capacity ?? 1),
    notes: room?.notes ?? '',
  }));

  useEffect(() => load(room), [load, room]);

  const problem = () => {
    if (!form.name.trim()) return t('rooms.nameNeeded');
    return /^[1-9]\d*$/.test(form.capacity.trim()) ? null : t('rooms.capacityWrong');
  };

  const save = async () => {
    const input = {
      name: form.name.trim(),
      type: form.type,
      floor: form.floor.trim(),
      capacity: Number(form.capacity),
      notes: form.notes.trim(),
    };
    const saved = await (room
      ? adminRoomsApi.updateRoom(room.id, input)
      : adminRoomsApi.createRoom(input));
    await texts.save(saved.id);
  };

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={room ? t('rooms.edit', { name: room.name }) : t('rooms.add')}
      submitLabel={t(room ? 'rooms.save' : 'rooms.add')}
      isBusy={isBusy}
      blocked={problem()}
      onSubmit={() => run(save, { done: t(room ? 'saved' : 'rooms.added'), then: onDone })}
    >
      <TextField
        label={t('rooms.name')}
        value={form.name}
        onValueChange={(name) => set({ name })}
        maxLength={200}
        autoFocus={!room}
      />
      <SelectField
        label={t('rooms.columns.type')}
        value={form.type}
        onValueChange={(type) => set({ type })}
        options={ROOM_TYPES.map((type) => ({ value: type, label: t(`rooms.type.${type}`) }))}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={t('rooms.floor')}
          value={form.floor}
          onValueChange={(floor) => set({ floor })}
          maxLength={50}
        />
        <TextField
          label={t('rooms.capacity')}
          unit={t('rooms.people')}
          inputMode="numeric"
          value={form.capacity}
          onValueChange={(capacity) => set({ capacity })}
        />
      </div>
      <TextField
        label={t('rooms.notes')}
        rows={2}
        maxLength={500}
        value={form.notes}
        onValueChange={(notes) => set({ notes })}
      />
      <TranslationFields texts={texts} fields={[{ name: 'name', label: t('rooms.name') }]} />
    </FormDialog>
  );
}
