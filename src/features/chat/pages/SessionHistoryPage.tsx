'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { useAiSessionMessages } from '@/features/chat/hooks/useAiHistory';
import { MessageBubble } from '@/features/chat/components/MessageBubble';
import { ChatCircleIcon, CheckCircleIcon, CircleNotchIcon, ClockIcon, ListIcon, PlusIcon, WarningCircleIcon, XIcon } from '@phosphor-icons/react';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { Button, buttonVariants } from '@/components/ui/button';
import { useChatLayout } from '@/features/chat/components/ChatLayout';
import { useTranslations } from 'next-intl';
import { useFormat } from '@/hooks/useFormat';

function OutcomeBadge({ outcome }: { outcome: string }) {
  const t = useTranslations('chat');
  const map: Record<string, { labelKey: `outcome${'BookingMade' | 'Ongoing' | 'Abandoned' | 'Reported'}`; icon: React.ElementType; cls: string }> = {
    BOOKING_MADE: { labelKey: 'outcomeBookingMade', icon: CheckCircleIcon, cls: 'bg-done-soft text-done border-done/25 ' },
    ONGOING: { labelKey: 'outcomeOngoing', icon: ClockIcon, cls: 'bg-soft text-primary border-primary/25 ' },
    ABANDONED: { labelKey: 'outcomeAbandoned', icon: ChatCircleIcon, cls: 'bg-muted text-muted-foreground border-border ' },
    REPORTED: { labelKey: 'outcomeReported', icon: XIcon, cls: 'bg-destructive-soft text-destructive border-destructive/25 ' },
  };
  const cfg = map[outcome] ?? map.ABANDONED;
  const Icon = cfg.icon;
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full border', cfg.cls)}>
      <Icon className="h-3 w-3" />
      {t(cfg.labelKey)}
    </span>
  );
}

export default function SessionHistoryPage() {
  const formats = useFormat();
  const t = useTranslations('chat');
  const params = useParams();
  const { setSidebarOpen } = useChatLayout();
  const sessionId = typeof params?.sessionId === 'string' ? params.sessionId : null;
  const { detail, isLoading } = useAiSessionMessages(sessionId);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground">
        <CircleNotchIcon className="h-8 w-8 animate-spin text-primary" />
        <p className="text-xs font-medium">{t('loadingHistory')}</p>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground">
        <WarningCircleIcon className="h-8 w-8 text-muted-foreground" />
        <p className="text-xs font-medium">{t('sessionNotFound')}</p>
        <Link href="/patient/chat" className="text-xs text-primary hover:underline">
          {t('backToChat')}
        </Link>
      </div>
    );
  }

  const { session, messages } = detail;

  // Map messages to MessageBubble format (only USER + MODEL)
  const visibleMessages = messages.filter((m) => m.role === 'USER' || m.role === 'MODEL');

  return (
    <div className="flex flex-col h-full bg-surface selection:bg-soft">

      {/* Header - Hidden on Desktop to avoid redundancy with the sidebar */}
      <div className="relative z-10 md:hidden bg-card backdrop-blur-xl border-b border-border px-3 py-3 flex-shrink-0 sticky top-0 shadow-float">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(true)}
              className="p-1 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground h-9 w-9 flex-shrink-0"
              aria-label={t('openHistory')}
            >
              <ListIcon className="h-5 w-5" />
            </Button>

            <div className="flex-1 min-w-0 ml-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h1 className="font-bold text-foreground text-sm leading-tight tracking-tight truncate">
                  {t('chatDetails')}
                </h1>
                <OutcomeBadge outcome={session.outcome} />
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 font-medium truncate">
                {formats.dateTime(session.startedAt)}
              </p>
            </div>
          </div>

          {/* Read-only badge */}
          <span className="inline-flex items-center text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full border border-border flex-shrink-0">
            {t('readOnly')}
          </span>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 pt-6 pb-8">
        <div className="max-w-3xl mx-auto space-y-6">

          {/* AI welcome stub */}
          <div className="flex flex-col gap-1.5 max-w-[85%] mt-2">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-primary tracking-wide">{t('aiName')}</span>
              <span className="text-xs text-muted-foreground font-medium">
                {formats.time(session.startedAt)}
              </span>
            </div>
            <div className="w-fit bg-card text-foreground px-5 py-3.5 rounded-2xl rounded-tl-[4px] shadow-float border border-border text-[15px] leading-relaxed">
              {t('welcome')}
            </div>
          </div>

          {/* All messages */}
          {visibleMessages.map((msg) => (
            <MessageBubble
              key={msg.id}
              role={msg.role === 'USER' ? 'user' : 'model'}
              content={msg.content}
              isStreaming={false}
            />
          ))}

          {visibleMessages.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <ChatCircleIcon className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-xs">{t('noMessages')}</p>
            </div>
          )}
        </div>
      </div>

      {/* Read-only footer */}
      <div className="px-4 py-3 bg-card border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 flex-shrink-0">
        <div className="flex items-center gap-2 text-muted-foreground">
          <WarningCircleIcon className="h-4 w-4 text-primary flex-shrink-0" />
          <span className="text-xs font-semibold text-muted-ink">
            {t('readOnlyRecord')}
          </span>
        </div>
        <Link
          href="/patient/chat"
          className={cn(
            buttonVariants({ variant: 'default', size: 'sm' }),
            "w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl gap-1.5 font-bold shadow-sm cursor-pointer transition-all duration-150 active:scale-95 text-xs h-9"
          )}
        >
          <PlusIcon className="h-4 w-4" />
          {t('startNewChat')}
        </Link>
      </div>
    </div>
  );
}
