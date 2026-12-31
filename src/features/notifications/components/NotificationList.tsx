"use client";

import { useTranslations } from "next-intl";
import {
  BellIcon,
  CalendarBlankIcon,
  CalendarCheckIcon,
  CalendarXIcon,
  ClockIcon,
  FileTextIcon,
  FlaskIcon,
  GearSixIcon,
  PillIcon,
  ShieldWarningIcon,
  WalletIcon,
  WarningIcon,
  type Icon as Glyph,
} from "@phosphor-icons/react";
import { SkeletonRows } from "@/components/ui/data-state";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import type { InAppNotification } from "@/features/notifications/api/notifications";
import { useFormat } from "@/hooks/useFormat";
import { Link } from "@/i18n/navigation";
import { useAuthStore } from "@/lib/store/authStore";
import { cn } from "@/lib/utils";
import { notificationHref } from "../utils/notification-href";

const ICONS: Record<string, Glyph> = {
  BOOKING_CONFIRMED: CalendarCheckIcon,
  APPOINTMENT_REMINDER: ClockIcon,
  BOOKING_CANCELLED: CalendarXIcon,
  LAB_RESULT_READY: FlaskIcon,
  INVOICE_ISSUED: FileTextIcon,
  SYSTEM: GearSixIcon,
  ADMIN_ACTIVITY: ShieldWarningIcon,
};

/** The code says more than the type, which is SYSTEM for most work at the clinic. */
const CODE_ICONS: [pattern: RegExp, icon: Glyph][] = [
  [/^(RESULT_|INCIDENT_|EMERGENCY_|MEDICINE_RECALLED)/, WarningIcon],
  [/^RESULTS_READY/, FlaskIcon],
  [/^(PRESCRIPTION|MEDICINE)_/, PillIcon],
  [/^(DISCOUNT|PAYMENT|DIRECT_SERVICES)_/, WalletIcon],
  [/^(LEAVE|OFF_DAY)_/, CalendarBlankIcon],
  [/^(REQUEST_|BOOKING_MOVED)/, CalendarCheckIcon],
];

const iconOf = ({ code, type }: InAppNotification) =>
  CODE_ICONS.find(([pattern]) => pattern.test(code ?? ""))?.[1] ??
  ICONS[type] ??
  BellIcon;

interface NotificationListProps {
  notifications: InAppNotification[];
  markAsRead: (id: string) => void;
  isLoading?: boolean;
  /** Somebody followed one to its task. */
  onOpen?: () => void;
  className?: string;
}

export function NotificationList({
  notifications,
  markAsRead,
  isLoading,
  onOpen,
  className,
}: NotificationListProps) {
  const t = useTranslations("common.notifications");
  const tUi = useTranslations("ui.notifications");
  const { ago } = useFormat();
  const user = useAuthStore((state) => state.user);

  if (isLoading && notifications.length === 0) return <SkeletonRows rows={3} />;
  if (notifications.length === 0) {
    return (
      <EmptyState icon={BellIcon} title={t("empty")} hint={t("emptyDesc")} />
    );
  }

  return (
    <ul className={cn("flex flex-col gap-0.5", className)}>
      {notifications.map((notification) => {
        const { id, title, content, isRead, createdAt } = notification;
        const href = user && notificationHref(notification, user);
        const look =
          "focus-ring flex w-full gap-3 rounded-2xl p-3 text-left transition-colors hover:bg-fill";
        const inside = (
          <>
            <span
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-xl",
                isRead ? "bg-muted text-icon" : "bg-soft text-primary",
              )}
            >
              <Icon icon={iconOf(notification)} active={!isRead} />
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
          </>
        );
        return (
          <li key={id}>
            {href ? (
              <Link
                href={href}
                className={look}
                onClick={() => {
                  if (!isRead) markAsRead(id);
                  onOpen?.();
                }}
              >
                {inside}
              </Link>
            ) : (
              <button
                type="button"
                className={look}
                onClick={() => !isRead && markAsRead(id)}
              >
                {inside}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
