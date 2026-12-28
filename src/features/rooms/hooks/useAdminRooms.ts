import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { adminRoomsApi, AdminRoom, AdminRoomFilters, CreateRoomDto, UpdateRoomDto, AdminRoomPagination } from '@/features/rooms/api/admin-rooms';
import { useTranslations } from 'next-intl';

export function useAdminRooms() {
  const t = useTranslations('adminRooms.messages');
  const [rooms, setRooms] = useState<AdminRoom[]>([]);
  const [pagination, setPagination] = useState<AdminRoomPagination | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchRooms = useCallback(async (filters?: AdminRoomFilters) => {
    setIsLoading(true);
    try {
      const res = await adminRoomsApi.getRooms(filters);
      setRooms(res.rooms);
      setPagination(res.pagination);
    } catch {
      toast.error(t('loadFailed'));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  const createRoom = useCallback(async (dto: CreateRoomDto): Promise<AdminRoom | null> => {
    try {
      const room = await adminRoomsApi.createRoom(dto);
      return room;
    } catch (err) {
      const message = err instanceof Error ? err.message : t('createFailed');
      toast.error(message);
      return null;
    }
  }, [t]);

  const updateRoom = useCallback(async (id: string, dto: UpdateRoomDto): Promise<AdminRoom | null> => {
    try {
      const room = await adminRoomsApi.updateRoom(id, dto);
      return room;
    } catch (err) {
      const message = err instanceof Error ? err.message : t('updateFailed');
      toast.error(message);
      return null;
    }
  }, [t]);

  const deleteRoom = useCallback(async (id: string): Promise<boolean> => {
    try {
      await adminRoomsApi.deleteRoom(id);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : t('closeFailed');
      toast.error(message);
      return false;
    }
  }, [t]);

  return {
    rooms,
    pagination,
    isLoading,
    fetchRooms,
    createRoom,
    updateRoom,
    deleteRoom,
  };
}
