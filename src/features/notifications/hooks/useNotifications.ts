import { useState, useCallback, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useApiHandler } from '@/hooks/useApiHandler';
import { InAppNotification, notificationsApi } from '@/features/notifications/api/notifications';
import { SOCKET_URL } from '@/lib/api/client';
import { useAuthStore } from '@/lib/store/authStore';
import { toast } from 'sonner';

export function useNotifications() {
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { execute: executeFetch, isLoading: loading } = useApiHandler();
  const { execute: executeAction } = useApiHandler();
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const socketRef = useRef<Socket | null>(null);

  const fetchNotifications = useCallback(async () => {
    const data = await executeFetch(
      () => notificationsApi.getMyNotifications(),
      { showErrorToast: false }
    );
    if (data) {
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    }
  }, [executeFetch]);

  // WebSocket Connection (authenticated via JWT handshake)
  useEffect(() => {
    if (!user?.id || !accessToken) return;

    const socket = io(`${SOCKET_URL}/notifications`, {
      transports: ['websocket'],
      autoConnect: true,
      auth: { token: accessToken },
    });

    socket.on('newNotification', (newNotif: InAppNotification) => {
      setNotifications((prev) => [newNotif, ...prev]);
      setUnreadCount((prev) => prev + 1);

      toast.info(newNotif.title, {
        description: newNotif.content,
        duration: 8000,
        position: 'top-center',
      });
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user?.id, accessToken]);

  const markAsRead = useCallback(async (id: string) => {
    await executeAction(
      async () => {
        await notificationsApi.markAsRead(id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      },
      { showErrorToast: false }
    );
  }, [executeAction]);

  const markAllAsRead = useCallback(async () => {
    await executeAction(
      async () => {
        await notificationsApi.markAllAsRead();
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
      },
      { showErrorToast: false }
    );
  }, [executeAction]);

  useEffect(() => {
    if (!user?.id || !accessToken) return;
    const timer = setTimeout(() => {
      void fetchNotifications();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchNotifications, user?.id, accessToken]);

  const onNewNotification = useCallback(
    (callback: (notif: InAppNotification) => void) => {
      const socket = socketRef.current;
      if (!socket) return;
      socket.on('newNotification', callback);
      return () => {
        socket.off('newNotification', callback);
      };
    },
    []
  );

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    refetch: fetchNotifications,
    onNewNotification,
  };
}
