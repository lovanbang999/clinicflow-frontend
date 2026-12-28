import { useState, useCallback, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useApiHandler } from '@/hooks/useApiHandler';
import { InAppNotification, notificationsApi } from '@/features/notifications/api/notifications';
import { SOCKET_URL, socketAuth } from '@/lib/api/client';
import { useAuthStore } from '@/lib/store/authStore';
import { toast } from 'sonner';

/** The bell is not worth an error message: it tries again on the next page. */
const QUIET = { showErrorToast: false, onError: () => {} };

export function useNotifications() {
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { execute: executeFetch, isLoading: loading } = useApiHandler();
  const { execute: executeAction } = useApiHandler();
  const user = useAuthStore((state) => state.user);
  // Only whether there is one: a renewed token must not restart the socket
  const isSignedIn = useAuthStore((state) => state.accessToken !== null);
  const socketRef = useRef<Socket | null>(null);

  const fetchNotifications = useCallback(async () => {
    const data = await executeFetch(
      () => notificationsApi.getMyNotifications(),
      QUIET
    );
    if (data) {
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    }
  }, [executeFetch]);

  // WebSocket Connection (authenticated via JWT handshake)
  useEffect(() => {
    if (!user?.id || !isSignedIn) return;

    const socket = io(`${SOCKET_URL}/notifications`, {
      transports: ['websocket'],
      autoConnect: true,
      auth: socketAuth,
    });

    const seenIds = new Set<string>();
    socket.on('newNotification', (newNotif: InAppNotification) => {
      if (seenIds.has(newNotif.id)) return;
      seenIds.add(newNotif.id);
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
  }, [user?.id, isSignedIn]);

  const markAsRead = useCallback(async (id: string) => {
    await executeAction(
      async () => {
        await notificationsApi.markAsRead(id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      },
      QUIET
    );
  }, [executeAction]);

  const markAllAsRead = useCallback(async () => {
    await executeAction(
      async () => {
        await notificationsApi.markAllAsRead();
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
      },
      QUIET
    );
  }, [executeAction]);

  useEffect(() => {
    if (!user?.id || !isSignedIn) return;
    const timer = setTimeout(() => {
      void fetchNotifications();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchNotifications, user?.id, isSignedIn]);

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
