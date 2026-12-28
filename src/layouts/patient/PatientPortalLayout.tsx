"use client";

import { usePathname } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import { SessionGate } from "@/features/auth/components/SessionGate";
import type { User } from "@/types/user";
import { PatientPortalHeader } from "./PatientPortalHeader";
import { PatientPortalFooter } from "./PatientPortalFooter";
import { useThemeStore } from "@/lib/store/themeStore";

export function PatientPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionGate accountType="PATIENT">
      {(user) => (
        <PatientPortalFrame user={user}>{children}</PatientPortalFrame>
      )}
    </SessionGate>
  );
}

function PatientPortalFrame({
  user,
  children,
}: {
  user: User;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { isDark } = useThemeStore();
  const [isClient, setIsClient] = useState(false);

  // Hide footer and remove main padding on full-screen pages (e.g. chat) or focused flows (booking)
  const isFullScreen = pathname?.includes("/patient/chat");
  const isBookingFlow = pathname?.includes("/patient/book");
  const hideFooter = isFullScreen || isBookingFlow;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      if (isDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, [isDark, isClient]);

  return (
    <div
      className={`flex flex-col bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 transition-colors duration-200 ${
        isFullScreen ? "h-dvh max-h-dvh overflow-hidden" : "min-h-screen"
      }`}
    >
      {isFullScreen ? (
        <div className="hidden md:block">
          <PatientPortalHeader user={user} />
        </div>
      ) : (
        <PatientPortalHeader user={user} />
      )}

      <main
        className={
          isFullScreen
            ? "flex-1 flex flex-col min-h-0"
            : "flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4"
        }
      >
        {children}
      </main>

      {!hideFooter && <PatientPortalFooter />}
    </div>
  );
}
