'use client';

import React from 'react';
import { CaretLeftIcon, ChatCircleIcon, CheckCircleIcon, CircleNotchIcon, ClockIcon, PlusIcon, RobotIcon, XIcon } from '@phosphor-icons/react';
import { isToday, isYesterday, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { Link, useRouter } from '@/i18n/navigation';
import type { AiSessionSummary } from '@/features/chat/api/ai';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useTranslations } from 'next-intl';
import { BRAND_NAME } from '@/lib/seo/site';
import { useFormat } from '@/hooks/useFormat';

interface ChatSidebarProps {
  sessions: AiSessionSummary[];
  isLoading: boolean;
  activeSessionId: string | null; // current URL sessionId or null (new chat)
  onClose: () => void;
  isOpen: boolean;
  onNewChat: () => void;
}

function getOutcomeBadge(outcome: AiSessionSummary['outcome']) {
  switch (outcome) {
    case 'BOOKING_MADE':
      return { icon: CheckCircleIcon, color: 'text-done' };
    case 'ONGOING':
      return { icon: ClockIcon, color: 'text-primary' };
    case 'REPORTED':
      return { icon: XIcon, color: 'text-destructive' };
    default:
      return { icon: ChatCircleIcon, color: 'text-muted-foreground' };
  }
}

function groupByDate(sessions: AiSessionSummary[] = []) {
  const groups: { label: 'groupToday' | 'groupYesterday' | 'groupLast7Days' | 'groupOlder'; items: AiSessionSummary[] }[] = [];
  const today: AiSessionSummary[] = [];
  const yesterday: AiSessionSummary[] = [];
  const week: AiSessionSummary[] = [];
  const older: AiSessionSummary[] = [];

  if (!Array.isArray(sessions)) return groups;

  sessions.forEach((s) => {
    const d = parseISO(s.startedAt);
    if (isToday(d)) today.push(s);
    else if (isYesterday(d)) yesterday.push(s);
    else if (Date.now() - d.getTime() < 7 * 86_400_000) week.push(s);
    else older.push(s);
  });

  if (today.length > 0) groups.push({ label: 'groupToday', items: today });
  if (yesterday.length > 0) groups.push({ label: 'groupYesterday', items: yesterday });
  if (week.length > 0) groups.push({ label: 'groupLast7Days', items: week });
  if (older.length > 0) groups.push({ label: 'groupOlder', items: older });

  return groups;
}

export function ChatSidebar({
  sessions = [],
  isLoading,
  activeSessionId,
  isOpen,
  onClose,
  onNewChat,
}: ChatSidebarProps) {
  const tIcon = useTranslations('ui.iconButtons');
  const formats = useFormat();
  const router = useRouter();
  const groups = groupByDate(sessions);
  const t = useTranslations('chat');

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30 md:hidden backdrop-blur-[1px]"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed md:relative inset-y-0 left-0 z-40 md:z-auto',
          'w-[260px] flex-shrink-0 flex flex-col h-full',
          'bg-card border-r border-border',
          'transition-transform duration-300 ease-out md:translate-x-0',
          isOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full',
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-5 pb-4 flex-shrink-0">
          <Link
            href="/patient/chat"
            onClick={onNewChat}
            className="flex items-center gap-3 group select-none"
          >
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center flex-shrink-0 shadow-sm transition-transform duration-200">
              <RobotIcon className="h-5.5 w-5.5 text-primary-foreground" />
            </div>
            <div>
              <p className="text-[15px] font-bold text-foreground leading-none">{BRAND_NAME} AI</p>
              <p className="text-xs text-muted-foreground mt-1">{t('healthAssistant')}</p>
            </div>
          </Link>
          <Button
            aria-label={tIcon('previous')}
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            className="md:hidden text-muted-foreground hover:text-muted-ink rounded-lg w-8 h-8 flex items-center justify-center p-0"
          >
            <CaretLeftIcon className="h-4 w-4" />
          </Button>
        </div>

        {/* New Chat */}
        <div className="px-3 mb-3 flex-shrink-0">
          <Button
            variant="outline"
            onClick={() => {
              onNewChat();
              router.push('/patient/chat');
              onClose();
            }}
            className="w-full justify-start gap-2.5 px-3 h-10 rounded-xl text-xs font-semibold cursor-pointer group"
          >
            <PlusIcon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            {t('newChat')}
          </Button>
        </div>

        {/* Session list using Shadcn ScrollArea */}
        <ScrollArea className="flex-1 px-3 pb-4">
          <div className="space-y-4 w-[234px]">
            {isLoading && (
              <div className="flex justify-center py-8">
                <CircleNotchIcon className="h-4 w-4 text-muted-foreground animate-spin" />
              </div>
            )}

            {!isLoading && sessions.length === 0 && (
              <div className="text-center px-4 py-8">
                <ChatCircleIcon className="h-7 w-7 text-muted-foreground mx-auto mb-3" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {t('noSessions')}
                </p>
              </div>
            )}

            {groups.map((group) => (
              <div key={group.label} className="space-y-1">
                <p className="px-2 py-1 text-xs font-medium text-muted-foreground">
                  {t(group.label)}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((s) => {
                    const badge = getOutcomeBadge(s.outcome);
                    const BadgeIcon = badge.icon;
                    const isActive = s.id === activeSessionId;
                    const preview = s.firstMessage
                      ? s.firstMessage.replace(/\s+/g, ' ').trim()
                      : t('newChat');
                    const time = formats.time(s.startedAt);

                    return (
                      <Link
                        key={s.id}
                        href={`/patient/chat/${s.id}`}
                        onClick={onClose}
                        className={cn(
                          'flex items-start gap-2.5 w-full px-3 py-2.5 rounded-xl group',
                          'transition-all duration-150 cursor-pointer border',
                          isActive
                            ? 'bg-soft border-primary/25 shadow-float'
                            : 'hover:bg-surface border-transparent',
                        )}
                      >
                        <BadgeIcon
                          className={cn(
                            'h-3.5 w-3.5 mt-0.5 flex-shrink-0 transition-colors',
                            isActive ? badge.color : 'text-muted-foreground group-hover:' + badge.color,
                          )}
                        />
                        <div className="flex-1 min-w-0">
                          <p
                            className={cn(
                              'text-xs leading-snug truncate transition-colors',
                              isActive ? 'text-foreground font-semibold' : 'text-muted-ink group-hover:text-foreground',
                            )}
                          >
                            {preview}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-xs text-muted-foreground">{time}</span>
                            {s.messageCount > 0 && (
                              <>
                                <span className="text-xs text-muted-foreground">·</span>
                                <span className="text-xs text-muted-foreground">
                                  {t('messagesCount', { count: s.messageCount })}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="px-3 py-3 border-t border-border flex-shrink-0">
          <Link
            href="/patient"
            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-muted-ink transition-colors"
          >
            <CaretLeftIcon className="h-3.5 w-3.5" />
            {t('backToPatientPage')}
          </Link>
        </div>
      </aside>
    </>
  );
}
