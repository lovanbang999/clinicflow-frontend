import { create } from 'zustand';
import type { InAppNotification } from '../api/notifications';

interface NotificationState {
  notifications: InAppNotification[];
  unreadCount: number;
  isLoading: boolean;
  /** The list as the server knows it. */
  load: (list: { notifications: InAppNotification[]; unreadCount: number }) => void;
  finishLoading: () => void;
  /** One that just came in. False when it was in the list already. */
  add: (notification: InAppNotification) => boolean;
  read: (id: string) => void;
  readAll: () => void;
  reset: () => void;
}

const EMPTY = { notifications: [], unreadCount: 0, isLoading: true };

/** One list for the bell and the page, so reading in one place shows in the other. */
export const useNotificationStore = create<NotificationState>()((set, get) => ({
  ...EMPTY,
  load: ({ notifications, unreadCount }) => set({ notifications, unreadCount, isLoading: false }),
  finishLoading: () => set({ isLoading: false }),
  add: (notification) => {
    const { notifications, unreadCount } = get();
    if (notifications.some(({ id }) => id === notification.id)) return false;
    set({ notifications: [notification, ...notifications], unreadCount: unreadCount + 1 });
    return true;
  },
  read: (id) =>
    set(({ notifications, unreadCount }) => {
      const isNew = notifications.some((item) => item.id === id && !item.isRead);
      return {
        notifications: notifications.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
        unreadCount: isNew ? Math.max(0, unreadCount - 1) : unreadCount,
      };
    }),
  readAll: () =>
    set(({ notifications }) => ({
      notifications: notifications.map((item) => ({ ...item, isRead: true })),
      unreadCount: 0,
    })),
  reset: () => set(EMPTY),
}));
