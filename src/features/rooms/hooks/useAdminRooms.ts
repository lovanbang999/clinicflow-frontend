import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { adminRoomsApi, AdminRoom, AdminRoomFilters, CreateRoomDto, UpdateRoomDto, AdminRoomPagination } from '@/features/rooms/api/admin-rooms';
import { useTranslations } from 'next-intl';
import { useErrorText } from '@/hooks/useErrorText';

export function useAdminRooms() {
  const { errorText } = useErrorText();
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
      toast.error(t('createFailed'), { description: errorText(err) });
      return null;
    }
  }, [t, errorText]);

  const updateRoom = useCallback(async (id: string, dto: UpdateRoomDto): Promise<AdminRoom | null> => {
    try {
      const room = await adminRoomsApi.updateRoom(id, dto);
      return room;
    } catch (err) {
      toast.error(t('updateFailed'), { description: errorText(err) });
      return null;
    }
  }, [t, errorText]);

  const deleteRoom = useCallback(async (id: string): Promise<boolean> => {
    try {
      await adminRoomsApi.deleteRoom(id);
      return true;
    } catch (err) {
      toast.error(t('closeFailed'), { description: errorText(err) });
      return false;
    }
  }, [t, errorText]);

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
