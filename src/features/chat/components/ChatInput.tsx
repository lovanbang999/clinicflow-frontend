'use client';

import { useTranslations } from 'next-intl';
import { ArrowUpIcon } from '@phosphor-icons/react';
import { Textarea } from '@/components/core/Textarea';
import { Button } from '@/components/core/Button';
import { Icon } from '@/components/core/Icon';
import { InlineError } from '@/components/core/InlineError';

const MAX_LENGTH = 1000;

interface ChatInputProps {
  value: string;
  error: string;
  isBusy: boolean;
  onValueChange: (value: string) => void;
  onSend: () => void;
  ref: React.Ref<HTMLTextAreaElement>;
}

/** Enter sends, Shift and Enter starts a new line. */
export function ChatInput({ value, error, isBusy, onValueChange, onSend, ref }: ChatInputProps) {
  const t = useTranslations('chat');
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSend();
      }}
      className="sticky bottom-[calc(78px+env(safe-area-inset-bottom))] grid gap-2.5 rounded-b-3xl border-t border-border bg-card p-3 md:bottom-0 md:px-4 md:pt-3.5 md:pb-4"
    >
      <InlineError>{error}</InlineError>
      <div className="flex items-end gap-2.5">
        <Textarea
          ref={ref}
          rows={1}
          maxLength={MAX_LENGTH}
          aria-label={t('question')}
          placeholder={t('placeholder')}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={(event) => {
            // While a Vietnamese letter is being put together, Enter belongs to the keyboard
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            onSend();
          }}
          className="custom-scrollbar field-sizing-content max-h-35 min-h-12 min-w-0 flex-1 resize-none rounded-3xl px-4.5 py-3"
        />
        <Button
          size="icon"
          aria-label={t('send')}
          disabled={isBusy || !value.trim()}
          className="size-12"
        >
          <Icon icon={ArrowUpIcon} size={21} />
        </Button>
      </div>
      <p className="text-center text-xs text-muted-foreground">{t('careful')}</p>
    </form>
  );
}
