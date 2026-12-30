"use client";

import { useTranslations } from "next-intl";
import {
  BellIcon,
  CalendarCheckIcon,
  CalendarXIcon,
  ClockIcon,
  FileTextIcon,
  FlaskIcon,
  GearSixIcon,
  ShieldWarningIcon,
  type Icon as Glyph,
} from "@phosphor-icons/react";
import { SkeletonRows } from "@/components/ui/data-state";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import type { InAppNotification } from "@/features/notifications/api/notifications";
import { useFormat } from "@/hooks/useFormat";
import { cn } from "@/lib/utils";

const ICONS: Record<string, Glyph> = {
  BOOKING_CONFIRMED: CalendarCheckIcon,
  APPOINTMENT_REMINDER: ClockIcon,
  BOOKING_CANCELLED: CalendarXIcon,
  LAB_RESULT_READY: FlaskIcon,
  INVOICE_ISSUED: FileTextIcon,
  SYSTEM: GearSixIcon,
  ADMIN_ACTIVITY: ShieldWarningIcon,
};

interface NotificationListProps {
  notifications: InAppNotification[];
  markAsRead: (id: string) => void;
  isLoading?: boolean;
  className?: string;
}

export function NotificationList({
  notifications,
  markAsRead,
  isLoading,
  className,
}: NotificationListProps) {
  const t = useTranslations("common.notifications");
  const tUi = useTranslations("ui.notifications");
  const { ago } = useFormat();

  if (isLoading && notifications.length === 0) return <SkeletonRows rows={3} />;
  if (notifications.length === 0) {
    return (
      <EmptyState icon={BellIcon} title={t("empty")} hint={t("emptyDesc")} />
    );
  }

  return (
    <ul className={cn("flex flex-col gap-0.5", className)}>
      {notifications.map(({ id, type, title, content, isRead, createdAt }) => (
        <li key={id}>
          <button
            type="button"
            onClick={() => !isRead && markAsRead(id)}
            className="focus-ring flex w-full gap-3 rounded-2xl p-3 text-left transition-colors hover:bg-fill"
          >
            <span
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-xl",
                isRead ? "bg-muted text-icon" : "bg-soft text-primary",
              )}
            >
              <Icon icon={ICONS[type] ?? BellIcon} active={!isRead} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-3">
                <span className={isRead ? "font-medium" : "font-semibold"}>
                  {title}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {ago(createdAt)}
                </span>
              </span>
              <span className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                {content}
              </span>
              {!isRead && (
                <span className="mt-1 block text-xs font-medium text-primary">
                  {tUi("unread")}
                </span>
              )}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
