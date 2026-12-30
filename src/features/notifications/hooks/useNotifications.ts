import { useCallback } from 'react';
import { useApiHandler } from '@/hooks/useApiHandler';
import { notificationsApi } from '../api/notifications';
import { useNotificationStore } from '../store/notificationStore';

/** The bell is not worth an error message: it tries again on the next page. */
const QUIET = { showErrorToast: false, onError: () => {} };

/** The person's notifications. `useNotificationFeed`, in the bell, fills the list. */
export function useNotifications() {
  const { notifications, unreadCount, isLoading, read, readAll } = useNotificationStore();
  const { execute } = useApiHandler();

  const markAsRead = useCallback(
    (id: string) =>
      execute(async () => {
        await notificationsApi.markAsRead(id);
        read(id);
      }, QUIET),
    [execute, read],
  );
  const markAllAsRead = useCallback(
    () =>
      execute(async () => {
        await notificationsApi.markAllAsRead();
        readAll();
      }, QUIET),
    [execute, readAll],
  );

  return { notifications, unreadCount, loading: isLoading, markAsRead, markAllAsRead };
}
