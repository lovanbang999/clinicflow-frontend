'use client';

import { useEffect, useState } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  PlusIcon, PencilSimpleIcon, TrashIcon, CheckCircleIcon, XCircleIcon,
  MagnifyingGlassIcon, DoorIcon,
} from '@phosphor-icons/react';
import { useAdminRooms } from '@/features/rooms/hooks/useAdminRooms';
import { useDebounce } from '@/hooks/useDebounce';
import { useTranslations } from 'next-intl';
import { AdminRoom, CreateRoomDto } from '@/features/rooms/api/admin-rooms';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Spinner } from '@/components/ui/spinner';
import { toast } from 'sonner';
import { Link } from '@/i18n/navigation';
import { PaginationValue, TablePagination } from '@/components/shared/TablePagination';
import { getPageRange } from '@/lib/utils/pagination';
import { officialText } from '@/features/catalogue/api/translations';
import { useCatalogueTexts } from '@/features/catalogue/hooks/useCatalogueTexts';
import { TranslationFields } from '@/features/catalogue/components/TranslationFields';
import { MissingTranslations } from '@/features/catalogue/components/MissingTranslations';

const ROOM_TYPES = [
  'CONSULTATION', 'ULTRASOUND', 'PROCEDURE', 'LAB', 'WAITING'
] as const;

type FormData = {
  name: string;
  type: string;
  floor: string;
  capacity: string;
  notes: string;
  isActive: boolean;
};

const DEFAULT_FORM: FormData = {
  name: '', type: 'CONSULTATION', floor: '', capacity: '1', notes: '', isActive: true,
};

const LIMIT = 10;

export default function AdminRoomsPage() {
  const tIcon = useTranslations('ui.iconButtons');
  const t = useTranslations('adminRooms');

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<boolean | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<AdminRoom | null>(null);
  const [deletingRoom, setDeletingRoom] = useState<AdminRoom | null>(null);
  const [formData, setFormData] = useState<FormData>(DEFAULT_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { rooms, pagination, isLoading, fetchRooms, createRoom, updateRoom, deleteRoom } = useAdminRooms();
  const texts = useCatalogueTexts('room');
  const debouncedSearch = useDebounce(search, 500);

  useEffect(() => {
    fetchRooms({ page, limit: LIMIT, search: debouncedSearch || undefined, isActive: activeFilter });
  }, [fetchRooms, page, activeFilter, debouncedSearch]);

  const refresh = () => fetchRooms({ page, limit: LIMIT, search: search || undefined, isActive: activeFilter });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (page !== 1) {
      setPage(1);
    } else if (search !== debouncedSearch) {
      fetchRooms({ page: 1, limit: LIMIT, search: search || undefined, isActive: activeFilter });
    }
  };

  const handleOpenAdd = () => {
    setEditingRoom(null);
    setFormData(DEFAULT_FORM);
    texts.load(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (room: AdminRoom) => {
    setEditingRoom(room);
    texts.load(room);
    setFormData({
      name: officialText(room, 'name'),
      type: room.type ?? 'CONSULTATION',
      floor: room.floor ?? '',
      capacity: String(room.capacity ?? 1),
      notes: officialText(room, 'notes'),
      isActive: room.isActive,
    });
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const dto: CreateRoomDto = {
      name: formData.name,
      type: formData.type || undefined,
      floor: formData.floor || undefined,
      capacity: parseInt(formData.capacity, 10) || 1,
      notes: formData.notes || undefined,
      isActive: formData.isActive,
    };

    const saved = editingRoom ? await updateRoom(editingRoom.id, dto) : await createRoom(dto);
    if (saved) {
      await texts.save(saved.id);
      toast.success(t(editingRoom ? 'toast.updateSuccess' : 'toast.createSuccess'));
      setIsFormOpen(false);
      refresh();
    }
    setIsSubmitting(false);
  };

  const handleOpenDelete = (room: AdminRoom) => {
    setDeletingRoom(room);
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingRoom) return;
    const success = await deleteRoom(deletingRoom.id);
    setIsDeleteOpen(false);
    if (success) { toast.success(t('toast.deleteSuccess')); refresh(); }
  };

  const { from, to } = getPageRange(page, LIMIT, pagination?.total ?? 0);

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <DoorIcon className="w-7 h-7 text-primary" weight="fill" />
            {t('title')}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">{t('description')}</p>
        </div>
        <Button onClick={handleOpenAdd} className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl">
          <PlusIcon className="w-5 h-5 mr-2" />
          {t('addRoom')}
        </Button>
      </div>

      <MissingTranslations types={['room']} onSaved={refresh} />

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-center gap-4 bg-card p-4 rounded-2xl border border-border">
        <form onSubmit={handleSearch} className="relative flex-1 max-w-sm">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input
            placeholder={t('searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 rounded-xl"
          />
        </form>
        <div className="flex gap-2 flex-wrap">
          {[
            { label: t('filterAll'), value: undefined },
            { label: t('filterActive'), value: true },
            { label: t('filterInactive'), value: false },
          ].map((f) => (
            <button
              key={String(f.value)}
              onClick={() => { setActiveFilter(f.value); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeFilter === f.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-fill-strong'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground bg-surface border-b border-border">
              <tr>
                <th className="px-6 py-4 font-semibold">{t('table.name')}</th>
                <th className="px-6 py-4 font-semibold">{t('table.type')}</th>
                <th className="px-6 py-4 font-semibold">{t('table.relatedService')}</th>
                <th className="px-6 py-4 font-semibold">{t('table.floor')}</th>
                <th className="px-6 py-4 font-semibold">{t('table.capacity')}</th>
                <th className="px-6 py-4 font-semibold">{t('table.scheduleCount')}</th>
                <th className="px-6 py-4 font-semibold">{t('table.isActive')}</th>
                <th className="px-6 py-4 font-semibold text-right">{t('table.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && rooms.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-muted-foreground">
                    <Spinner className="w-6 h-6 mx-auto mb-2" />
                    {t('tableState.loading')}
                  </td>
                </tr>
              ) : rooms.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-muted-foreground">
                    <DoorIcon className="w-10 h-10 mx-auto mb-2 text-muted-foreground" />
                    {t('tableState.empty')}
                  </td>
                </tr>
              ) : (
                rooms.map((room) => (
                  <tr key={room.id} className="hover:bg-surface transition-colors">
                    <td className="px-6 py-4 font-semibold text-foreground">{room.name}</td>
                    <td className="px-6 py-4 text-muted-foreground">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-muted text-xs font-medium">
                        {t(`roomType.${room.type}` as Parameters<typeof t>[0])}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground text-xs max-w-[200px] truncate" title={t(`relatedServices.${room.type}` as Parameters<typeof t>[0])}>
                      {t(`relatedServices.${room.type}` as Parameters<typeof t>[0])}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{room.floor || '—'}</td>
                    <td className="px-6 py-4 text-muted-foreground">{room.capacity}</td>
                    <td className="px-6 py-4 text-muted-foreground">
                      <div className="flex flex-col gap-1.5 text-xs font-semibold">
                        <div className="flex items-center gap-1">
                          <span className="text-muted-foreground font-normal">{t('table.scheduleLabel')}</span>
                          <Link href="/admin/schedules" className="text-primary hover:underline">
                            {room._count?.scheduleSlots ?? 0}
                          </Link>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-muted-foreground font-normal">{t('table.doctorLabel')}</span>
                          <Link href="/admin/doctors" className="text-done hover:underline">
                            {room._count?.doctorProfiles ?? 0}
                          </Link>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {room.isActive ? (
                        <span className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-md text-xs font-medium bg-soft text-primary">
                          <CheckCircleIcon weight="fill" className="w-3.5 h-3.5" />
                          {t('status.active')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-md text-xs font-medium bg-muted text-muted-foreground">
                          <XCircleIcon weight="fill" className="w-3.5 h-3.5" />
                          {t('status.inactive')}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right space-x-1">
                      <Button
                        aria-label={tIcon('edit')}
                        variant="ghost" size="sm"
                        onClick={() => handleOpenEdit(room)}
                        className="text-primary hover:text-primary hover:bg-soft rounded-lg px-2"
                      >
                        <PencilSimpleIcon className="w-4 h-4" />
                      </Button>
                      <Button
                        aria-label={tIcon('delete')}
                        variant="ghost" size="sm"
                        onClick={() => handleOpenDelete(room)}
                        className="text-destructive hover:text-destructive hover:bg-destructive-soft rounded-lg px-2"
                        disabled={!room.isActive}
                      >
                        <TrashIcon className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          page={page}
          totalPages={pagination?.totalPages ?? 0}
          onPageChange={setPage}
          previousLabel={t('pagination.prev')}
          nextLabel={t('pagination.next')}
          className="p-4"
        >
          {t('pagination.showing')} <PaginationValue>{rooms.length > 0 ? `${from}–${to}` : '0'}</PaginationValue>{' '}
          {t('pagination.of')} <PaginationValue>{pagination?.total || 0}</PaginationValue> {t('pagination.results')}
        </TablePagination>
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-h-[90vh] w-full overflow-y-auto sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {editingRoom ? t('form.editTitle') : t('form.addTitle')}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 mt-4">
            {/* Name */}
            <div className="space-y-1.5">
              <Label htmlFor="room-name" className="text-sm font-semibold text-foreground">{t('form.name')}</Label>
              <Input
                id="room-name"
                placeholder={t('form.namePlaceholder')}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="rounded-xl border-border focus:border-primary h-11"
              />
            </div>

            {/* Type + Floor */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="room-type" className="text-sm font-semibold text-foreground">{t('form.type')}</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger id="room-type" className="h-11 rounded-xl border-border w-full">
                    <SelectValue placeholder={t('form.typePlaceholder')} />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    {ROOM_TYPES.map((rt) => (
                      <SelectItem key={rt} value={rt}>
                        {t(`roomType.${rt}` as Parameters<typeof t>[0])}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1 italic">
                  {t('table.relatedService')}: {t(`relatedServices.${formData.type}` as Parameters<typeof t>[0])}
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="room-floor" className="text-sm font-semibold text-foreground">{t('form.floor')}</Label>
                <Input
                  id="room-floor"
                  placeholder={t('form.floorPlaceholder')}
                  value={formData.floor}
                  onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                  className="rounded-xl border-border focus:border-primary h-11"
                />
              </div>
            </div>

            {/* Capacity */}
            <div className="space-y-1.5">
              <Label htmlFor="room-capacity" className="text-sm font-semibold text-foreground">{t('form.capacity')}</Label>
              <Input
                id="room-capacity"
                type="number"
                min={1}
                placeholder={t('form.capacityPlaceholder')}
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                className="rounded-xl border-border focus:border-primary h-11"
              />
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <Label htmlFor="room-notes" className="text-sm font-semibold text-foreground">{t('form.notes')}</Label>
              <Textarea
                id="room-notes"
                placeholder={t('form.notesPlaceholder')}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="rounded-xl border-border focus:border-primary min-h-[80px] resize-none"
              />
            </div>

            <TranslationFields
              texts={texts}
              fields={[
                { name: 'name', label: t('form.name') },
                { name: 'notes', label: t('form.notes'), isLong: true },
              ]}
            />

            {/* isActive toggle */}
            <div className="flex items-center justify-between p-4 bg-surface rounded-xl border border-border">
              <div>
                <Label htmlFor="room-active" className="text-sm font-semibold text-foreground cursor-pointer block">
                  {t('form.isActive')}
                </Label>
                <p className="text-xs text-muted-foreground mt-0.5">{t('form.isActiveHint')}</p>
              </div>
              <Switch
                id="room-active"
                checked={formData.isActive}
                onCheckedChange={(v) => setFormData({ ...formData, isActive: v })}
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-border pt-5">
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)} className="rounded-xl px-6 h-11">
                {t('form.cancel')}
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-8 h-11 font-semibold"
              >
                {isSubmitting ? <Spinner className="w-4 h-4 mr-2" /> : null}
                {t('form.save')}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Alert */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('deleteModal.title')}</AlertDialogTitle>
            <AlertDialogDescription>{t('deleteModal.description')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">{t('deleteModal.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive hover:bg-destructive/90 text-card rounded-xl"
            >
              {t('deleteModal.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
