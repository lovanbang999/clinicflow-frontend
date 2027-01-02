"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { BellIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Link } from "@/i18n/navigation";
import { useAuthStore } from "@/lib/store/authStore";
import { useNotificationFeed } from "../hooks/useNotificationFeed";
import { useNotifications } from "../hooks/useNotifications";
import { NotificationList } from "./NotificationList";

const SHOWN = 6;

function BellWithCount({ count }: { count: number }) {
  return (
    <>
      <Icon icon={BellIcon} size={22} active={count > 0} />
      {count > 0 && (
        <span
          aria-hidden
          className="absolute -top-0.5 left-1/2 min-w-5 rounded-full bg-destructive px-1 text-center text-xs font-semibold text-card"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </>
  );
}

/** Phones go straight to the page. Wider screens open a short list. */
export function NotificationBell() {
  const t = useTranslations("common.notifications");
  const tUi = useTranslations("ui.notifications");
  useNotificationFeed();
  const { notifications, unreadCount, markAsRead, markAllAsRead, loading } =
    useNotifications();
  const isStaff = useAuthStore((state) => state.user?.accountType === "STAFF");
  const [isOpen, setIsOpen] = useState(false);

  const allPath = isStaff ? "/staff/notifications" : "/patient/notifications";
  const label =
    unreadCount > 0 ? tUi("openUnread", { count: unreadCount }) : tUi("open");

  return (
    <>
      <Button
        asChild
        variant="ghost"
        size="icon"
        className="relative md:hidden"
      >
        <Link href={allPath} aria-label={label}>
          <BellWithCount count={unreadCount} />
        </Link>
      </Button>

      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={label}
            className="relative max-md:hidden"
          >
            <BellWithCount count={unreadCount} />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className="flex max-h-140 w-100 flex-col p-0"
        >
          <div className="flex items-center justify-between gap-3 py-2.5 pr-2 pl-5">
            <h2 className="text-[17px] font-semibold">{t("title")}</h2>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void markAllAsRead()}
              >
                {t("markAllAsRead")}
              </Button>
            )}
          </div>
          <div className="min-h-24 flex-1 overflow-y-auto px-2">
            <NotificationList
              notifications={notifications.slice(0, SHOWN)}
              markAsRead={markAsRead}
              isLoading={loading}
              onOpen={() => setIsOpen(false)}
            />
          </div>
          {notifications.length > 0 && (
            <div className="p-3">
              <Button asChild variant="secondary" className="w-full">
                <Link href={allPath} onClick={() => setIsOpen(false)}>
                  {t("viewAll")}
                </Link>
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    </>
  );
}
