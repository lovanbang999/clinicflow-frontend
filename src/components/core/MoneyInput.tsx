'use client';

import { useLayoutEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { useFormat } from '@/hooks/useFormat';
import { cn } from '@/lib/utils';
import { Input } from './Input';

interface MoneyInputProps extends Omit<
  React.ComponentProps<'input'>,
  'value' | 'onChange' | 'type'
> {
  /** Whole dong. Null while the box is empty. */
  value: number | null;
  onValueChange: (value: number | null) => void;
}

const MAX_DIGITS = 12;
const digitsIn = (text: string) => text.replace(/\D/g, '');

/** Groups the thousands while somebody types and keeps the cursor in its place. */
export function MoneyInput({ value, onValueChange, className, ...props }: MoneyInputProps) {
  const t = useTranslations('ui.money');
  const format = useFormat();
  const input = useRef<HTMLInputElement>(null);
  const digitsAfterCursor = useRef<number | null>(null);
  const text = value === null ? '' : format.number(value);

  useLayoutEffect(() => {
    if (!input.current || digitsAfterCursor.current === null) return;
    let position = text.length;
    for (let left = digitsAfterCursor.current; left > 0 && position > 0; position -= 1) {
      if (/\d/.test(text[position - 1])) left -= 1;
    }
    digitsAfterCursor.current = null;
    input.current.setSelectionRange(position, position);
  }, [text]);

  return (
    <div className={cn('relative', className)}>
      <Input
        {...props}
        ref={input}
        inputMode="numeric"
        autoComplete="off"
        value={text}
        onChange={(event) => {
          const { value: typed, selectionEnd } = event.target;
          digitsAfterCursor.current = digitsIn(typed.slice(selectionEnd ?? typed.length)).length;
          const digits = digitsIn(typed).slice(0, MAX_DIGITS);
          onValueChange(digits === '' ? null : Number(digits));
        }}
        className="pr-16 text-right"
      />
      <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-muted-foreground">
        {t('unit')}
      </span>
    </div>
  );
}
