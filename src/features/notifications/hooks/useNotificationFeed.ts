import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { io } from 'socket.io-client';
import { toast } from 'sonner';
import { useRouter } from '@/i18n/navigation';
import { SOCKET_URL, socketAuth } from '@/lib/api/client';
import { useAuthStore } from '@/lib/store/authStore';
import { announceNews } from '@/lib/utils/news';
import { notificationsApi, type InAppNotification } from '../api/notifications';
import { useNotificationStore } from '../store/notificationStore';
import { notificationHref } from '../utils/notification-href';

const TOAST_MS = 8000;

/** Keeps the list fresh and shows what comes in. Used once per page, by the bell. */
export function useNotificationFeed() {
  const t = useTranslations('ui.notifications');
  const router = useRouter();
  const userId = useAuthStore((state) => state.user?.id);
  // Only whether there is one: a renewed token must not restart the socket
  const isSignedIn = useAuthStore((state) => state.accessToken !== null);

  const show = useRef<(notification: InAppNotification) => void>(() => {});
  useEffect(() => {
    show.current = ({ id, title, content, ...rest }) => {
      const user = useAuthStore.getState().user;
      const href = user && notificationHref(rest, user);
      toast.info(title, {
        id,
        description: content,
        duration: TOAST_MS,
        position: 'top-center',
        action: href
          ? {
              label: t('openTask'),
              onClick: () => {
                void notificationsApi.markAsRead(id).then(() => useNotificationStore.getState().read(id), () => {});
                router.push(href);
              },
            }
          : undefined,
      });
    };
  });

  useEffect(() => {
    if (!userId || !isSignedIn) return;
    const store = useNotificationStore.getState();
    const load = () => notificationsApi.getMyNotifications().then(store.load, store.finishLoading);
    void load();

    const socket = io(`${SOCKET_URL}/notifications`, { transports: ['websocket'], auth: socketAuth });
    socket.on('newNotification', (notification: InAppNotification) => {
      if (!store.add(notification)) return;
      show.current(notification);
      announceNews();
    });
    // Whatever was sent while the connection was away
    socket.io.on('reconnect', () => void load());

    return () => {
      socket.disconnect();
      store.reset();
    };
  }, [userId, isSignedIn]);
}
