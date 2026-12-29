"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useChatStream } from '@/features/chat/hooks/useChatStream';
import { MessageBubble } from './MessageBubble';
import type { Slot } from './SlotPicker';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ChatCircleIcon, DotsThreeVerticalIcon, PaperPlaneRightIcon, PlusCircleIcon, RobotIcon, WarningIcon, XIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useDoctorName } from '@/hooks/useDoctorName';

export function ChatWidget() {
  const tIcon = useTranslations('ui.iconButtons');
  const t = useTranslations('chat');
  const doctorName = useDoctorName();
  const [isOpen, setIsOpen] = useState(false);
  const { messages, sendMessage, isLoading, clearChat, reportSession } = useChatStream();
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom whenever messages update (smooth during streaming)
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage(input);
    setInput('');
  };

  /** When user clicks a slot card, auto-send a confirmation message */
  const handleSelectSlot = (slot: Slot) => {
    const roomSuffix = slot.roomName
      ? t('confirmBookingWidgetRoomSuffix', { roomName: slot.roomName })
      : '';
    const confirmMsg = `${t('confirmBookingWidget', {
      doctorName: doctorName(slot.doctorName),
      startTime: slot.startTime,
      endTime: slot.endTime,
      date: slot.date,
      roomSuffix,
    })}\n(SYSTEM: chosen slot has doctorId=${slot.doctorId}, slotId=${slot.slotId}, serviceId=${slot.serviceId || 'unknown'})`;
    sendMessage(confirmMsg);
  };

  return (
    <div className="fixed bottom-8 right-8 z-50 hidden md:flex flex-col items-end pointer-events-none">
      {isOpen && (
        <Card className="w-[380px] sm:w-[420px] h-[600px] max-h-[80vh] flex flex-col bg-background rounded-2xl shadow-float overflow-hidden pointer-events-auto animate-in zoom-in-[0.8] fade-in slide-in-from-bottom-4 origin-bottom-right duration-300 ease-out border p-0 gap-0">
          {/* Header */}
          <header className="px-6 py-5 flex items-center justify-between bg-primary text-primary-foreground">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-card/20 flex items-center justify-center relative">
                <RobotIcon className="h-6 w-6" />
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-done border-2 border-card/50 rounded-full"></span>
              </div>
              <div>
                <h1 className="font-bold text-lg tracking-tight leading-none">{t('title')}</h1>
                <p className="text-xs text-primary-foreground/80 mt-1 font-medium">{t('status')}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    aria-label={tIcon('more')}
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-primary-foreground hover:bg-card/10 hover:text-primary-foreground rounded-full cursor-pointer transition-colors"
                  >
                    <DotsThreeVerticalIcon className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" side="bottom" sideOffset={8} className="w-56 rounded-xl shadow-lg border-border">
                  <DropdownMenuItem onClick={clearChat} className="cursor-pointer gap-2 py-2.5">
                    <PlusCircleIcon className="h-4 w-4" />
                    {t('clearChat')}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer gap-2 py-2.5 text-warn focus:text-warn focus:bg-warn-soft" onClick={() => reportSession()}>
                    <WarningIcon className="h-4 w-4" />
                    {t('reportIssue')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                aria-label={tIcon('close')}
                variant="ghost"
                size="icon"
                className="h-9 w-9 text-primary-foreground hover:bg-card/10 hover:text-primary-foreground rounded-full cursor-pointer transition-colors"
                onClick={() => setIsOpen(false)}
              >
                <XIcon className="h-5 w-5" />
              </Button>
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-surface" ref={scrollRef}>
            <div className="flex flex-col gap-2 max-w-[85%]">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium text-muted-foreground">{t('aiName')}</span>
                <span className="text-xs text-muted-foreground">{t('today')}</span>
              </div>
              <div className="bg-soft text-primary px-5 py-3 rounded-2xl rounded-tl-none shadow-sm text-sm leading-relaxed">
                {t('welcome')}
              </div>
            </div>
            {messages.map(msg => (
              <MessageBubble
                key={msg.id}
                role={msg.role}
                content={msg.content}
                isStreaming={msg.isStreaming}
                slots={msg.slots}
                onSelectSlot={handleSelectSlot}
                variant="compact"
              />
            ))}
            {/* Sentinel element — scrollIntoView target */}
            <div ref={bottomRef} className="h-px" />
          </div>

          {/* Input Area */}
          <div className="px-6 pb-6 pt-4 bg-surface">
            <form onSubmit={handleSubmit} className="relative">
              <div className="flex items-center bg-muted rounded-2xl p-2 group transition-all focus-within:ring-2 ring-primary">
                {/* <button aria-label={tIcon('newChat')} type="button" className="p-2 text-muted-foreground hover:text-primary transition-colors">
                  <PlusCircleIcon className="h-5 w-5" />
                </button> */}
                <Input
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  disabled={isLoading}
                  placeholder={t('placeholder')}
                  className="flex-1 bg-transparent border-none shadow-none focus-visible:ring-0 focus-visible:border-none focus-visible:ring-offset-0 text-sm py-2 px-1 text-foreground placeholder:text-muted-foreground font-medium h-auto"
                />
                <div className="flex items-center gap-1">
                  <Button
                    aria-label={tIcon('send')}
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    variant="default"
                    size="icon"
                    className="w-10 h-10 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl flex items-center justify-center shadow-md active:scale-95 transition-transform disabled:opacity-50"
                  >
                    <PaperPlaneRightIcon className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </form>
            <p className="text-center text-xs text-muted-foreground mt-4 font-medium italic">
              {t('warning')}
            </p>
          </div>
        </Card>
      )}

      {/* FAB Support */}
      {!isOpen && (
        <div className="flex items-end gap-3 pointer-events-auto group animate-in fade-in zoom-in duration-300">
          <div className="bg-background/80 backdrop-blur-md px-4 py-3 border rounded-2xl shadow-xl flex items-center gap-3 cursor-pointer transition-all duration-300 opacity-0 translate-x-4 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-hover:pointer-events-auto hover:bg-muted/50" onClick={() => setIsOpen(true)}>
            <div className="text-right">
              <p className="text-xs font-bold text-foreground">{t('ctaTitle')}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t('ctaSubtitle')}</p>
            </div>
          </div>
          <Button
            aria-label={tIcon('openChat')}
            onClick={() => setIsOpen(true)}
            className={cn(
              "w-16 h-16 rounded-full flex items-center justify-center shadow-float active:scale-95 transition-all p-0 bg-primary text-primary-foreground hover:bg-primary/90"
            )}
          >
            <ChatCircleIcon className="h-8 w-8" />
          </Button>
        </div>
      )}
    </div>
  );
}
