import api from "@/lib/api/client";
import { dataOf } from "@/lib/api/data";

export interface InAppNotification {
  id: string;
  type:
    | "APPOINTMENT_REMINDER"
    | "BOOKING_CONFIRMED"
    | "BOOKING_CANCELLED"
    | "LAB_RESULT_READY"
    | "INVOICE_ISSUED"
    | "SYSTEM"
    | "ADMIN_ACTIVITY";
  /** Which message this is. Old notifications have none. */
  code?: string | null;
  title: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export const notificationsApi = {
  getMyNotifications: () =>
    dataOf<{ notifications: InAppNotification[]; unreadCount: number }>(
      api.get("/notifications/me"),
    ),

  markAsRead: (id: string) =>
    dataOf<{ success: boolean }>(api.patch(`/notifications/${id}/read`)),

  markAllAsRead: () =>
    dataOf<{ success: boolean }>(api.patch("/notifications/read-all")),
};
