"use client";

import React from 'react';
import { useChatStream } from '@/features/chat/hooks/useChatStream';
import { MessageBubble } from '@/features/chat/components/MessageBubble';
import type { Slot } from '@/features/chat/components/SlotPicker';
import { useTranslations } from 'next-intl';
import { CalendarDotsIcon, ChatCircleIcon, ClipboardTextIcon, ListIcon, PaperPlaneRightIcon, PillIcon, PlusIcon, PulseIcon, RobotIcon, StethoscopeIcon, WarningIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useChatLayout } from '@/features/chat/components/ChatLayout';

const QUICK_PROMPTS = [
  { icon: StethoscopeIcon, labelKey: 'quickPrompt1Label', promptKey: 'quickPrompt1Prompt' },
  { icon: CalendarDotsIcon, labelKey: 'quickPrompt2Label', promptKey: 'quickPrompt2Prompt' },
  { icon: ClipboardTextIcon, labelKey: 'quickPrompt3Label', promptKey: 'quickPrompt3Prompt' },
  { icon: ChatCircleIcon, labelKey: 'quickPrompt4Label', promptKey: 'quickPrompt4Prompt' },
  { icon: PulseIcon, labelKey: 'quickPrompt5Label', promptKey: 'quickPrompt5Prompt' },
  { icon: PillIcon, labelKey: 'quickPrompt6Label', promptKey: 'quickPrompt6Prompt' },
] as const;

export default function ChatPage() {
  const tIcon = useTranslations('ui.iconButtons');
  const t = useTranslations('chat');
  const { setSidebarOpen } = useChatLayout();
  const { messages, sendMessage, isLoading, clearChat } = useChatStream();
  const [input, setInput] = React.useState('');
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  // Smooth auto-scroll on new messages
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    sendMessage(trimmed);
    setInput('');
    // Refocus input on mobile after submit
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    sendMessage(prompt);
  };

  /** When user clicks a slot card, auto-send a structured booking command */
  const handleSelectSlot = (slot: Slot) => {
    const lines = [
      t('confirmBookingPrefix'),
      t('confirmBookingDoctor', { doctorName: slot.doctorName }),
      t('confirmBookingDateTime', { date: slot.date, startTime: slot.startTime, endTime: slot.endTime }),
      slot.roomName ? t('confirmBookingRoom', { roomName: slot.roomName }) : '',
      `<<BOOK doctorId="${slot.doctorId}" slotId="${slot.slotId}" serviceId="${slot.serviceId || 'unknown'}" date="${slot.date}" startTime="${slot.startTime}" endTime="${slot.endTime}">>`,
    ].filter(Boolean);
    sendMessage(lines.join('\n'));
  };

  return (
    <div className="flex flex-col h-full bg-surface selection:bg-soft">

      {/* Header - Hidden on Desktop to avoid redundancy with the sidebar */}
      <div className="relative z-10 md:hidden bg-card backdrop-blur-xl border-b border-border px-3 py-3 flex-shrink-0 sticky top-0 shadow-float">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(true)}
              className="p-1 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground h-9 w-9 flex-shrink-0"
              aria-label={t('openHistory')}
            >
              <ListIcon className="h-5 w-5" />
            </Button>
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-primary shadow-sm flex-shrink-0">
              <RobotIcon className="h-5.5 w-5.5 text-primary-foreground" />
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-done border-2 border-card rounded-full z-10 animate-pulse" />
            </div>
            <div className="flex flex-col ml-1">
              <h1 className="font-bold text-foreground text-sm leading-tight tracking-tight">{t('title')}</h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-done" />
                <p className="text-xs text-done font-medium">{t('status')}</p>
              </div>
            </div>
          </div>
          {messages.length > 0 && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => void clearChat()}
              className="h-9 w-9 rounded-xl text-muted-foreground hover:text-primary hover:bg-soft hover:border-primary/25 active:scale-95 border-border flex-shrink-0 flex items-center justify-center p-0"
              title={t('clearChat')}
            >
              <PlusIcon className="h-4.5 w-4.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Message area */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 pt-6 pb-4">
        <div className="max-w-3xl mx-auto space-y-6">

          {/* Welcome bubble from AI */}
          <div className="flex flex-col gap-1.5 max-w-[85%] mt-2">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-primary tracking-wide">{t('aiName')}</span>
              <span className="text-xs text-muted-foreground font-medium">{t('today')}</span>
            </div>
            <div className="w-fit bg-card text-foreground px-5 py-3.5 rounded-2xl rounded-tl-[4px] shadow-float border border-border text-[15px] leading-relaxed max-w-full">
              {t('welcome')}
            </div>
          </div>

          {/* Chat messages */}
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              role={msg.role}
              content={msg.content}
              isStreaming={msg.isStreaming}
              slots={msg.slots}
              slotsMetadata={msg.slotsMetadata}
              onSelectSlot={handleSelectSlot}
            />
          ))}

          {/* Quick prompt chips — only when no messages yet */}
          {messages.length === 0 && !isLoading && (
            <div className="flex flex-col gap-6 mt-12 pb-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className="flex items-center justify-center gap-4">
                <div className="h-[1px] flex-1 bg-fill-strong" />
                <span className="text-xs text-muted-foreground font-medium">
                  {t('aiSuggestions', { aiName: t('aiName') })}
                </span>
                <div className="h-[1px] flex-1 bg-fill-strong" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
                {QUICK_PROMPTS.map(({ icon: Icon, labelKey, promptKey }, i) => (
                  <button
                    key={labelKey}
                    onClick={() => handleQuickPrompt(t(promptKey))}
                    className="group relative flex items-start gap-4 p-5 rounded-2xl bg-card border border-border hover:border-primary/25 shadow-float transition-all duration-300 active:scale-[0.98] cursor-pointer text-left"
                    style={{ animationDelay: `${i * 100}ms` }}
                  >
                    <div className="w-12 h-12 rounded-xl bg-soft flex items-center justify-center group-hover:bg-primary transition-all duration-300 shadow-sm">
                      <Icon className="h-6 w-6 text-primary group-hover:text-primary-foreground transition-colors duration-300" />
                    </div>
                    <div className="flex-1 flex flex-col gap-1 pt-1">
                      <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                        {t(labelKey)}
                      </span>
                      <span className="text-xs text-muted-foreground font-medium line-clamp-1">
                        {t('exploreNow')}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Scroll anchor */}
          <div ref={messagesEndRef} className="h-1" />
        </div>
      </div>

      {/* Safety Warning */}
      <div className="px-4 py-2 flex items-center justify-center gap-2 text-xs text-warn bg-warn-soft border-t border-warn/25 flex-shrink-0">
        <WarningIcon className="h-3 w-3 flex-shrink-0" />
        <span className="text-center leading-tight">{t('warning')}</span>
      </div>

      {/* Input area */}
      <div className="relative z-10 px-4 pb-safe-or-4 pb-8 pt-4 bg-card border-t border-border flex-shrink-0">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
          <div className={cn(
            "relative flex items-end gap-2 bg-surface rounded-2xl border border-border transition-all duration-300 pl-5 pr-2 py-2.5",
            "focus-within:bg-card focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/25 shadow-float"
          )}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
              }}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              rows={1}
              placeholder={t('placeholder')}
              className="flex-1 resize-none bg-transparent border-0 focus:outline-none text-[15px] font-medium placeholder:text-muted-foreground text-foreground py-2 leading-relaxed min-h-[40px]"
              style={{ maxHeight: '120px' }}
            />
            <Button
              aria-label={tIcon('send')}
              type="submit"
              disabled={!input.trim() || isLoading}
              variant="default"
              size="icon"
              className="w-10 h-10 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground flex-shrink-0 transition-all shadow-sm active:scale-95 cursor-pointer disabled:opacity-40"
            >
              <PaperPlaneRightIcon className="h-5 w-5" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
