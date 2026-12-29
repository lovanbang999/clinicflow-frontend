'use client';

import { useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { Icon } from './icon';
import { Input } from './input';

export interface Suggestion {
  id: string;
  label: string;
  detail?: string;
}

interface SearchBoxProps<T extends Suggestion> {
  /** What is searched, for example "Search patients". Also the placeholder. */
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  /** Leave out for a plain filter box without a list. */
  suggestions?: readonly T[];
  onSelect?: (suggestion: T) => void;
  isLoading?: boolean;
  autoFocus?: boolean;
  className?: string;
}

/** A search box with a list below it: arrows to move, Enter to choose, Esc to close. */
export function SearchBox<T extends Suggestion>({
  label,
  value,
  onValueChange,
  suggestions,
  onSelect,
  isLoading = false,
  autoFocus,
  className,
}: SearchBoxProps<T>) {
  const t = useTranslations('ui');
  const listId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState(0);
  const query = value.trim();
  const isListOpen = isOpen && suggestions !== undefined && query !== '';
  const current = suggestions?.[Math.min(active, suggestions.length - 1)];

  const choose = (suggestion: T) => {
    setIsOpen(false);
    onSelect?.(suggestion);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    // The Enter that finishes a Vietnamese word is not a choice
    if (!isListOpen || !suggestions || event.nativeEvent.isComposing) return;
    const last = suggestions.length - 1;
    if (event.key === 'ArrowDown') setActive((index) => (index >= last ? 0 : index + 1));
    else if (event.key === 'ArrowUp') setActive((index) => (index <= 0 ? Math.max(last, 0) : index - 1));
    else if (event.key === 'Enter' && current) choose(current);
    else if (event.key === 'Escape') setIsOpen(false);
    else return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div
      className={cn('relative', className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
    >
      <Icon
        icon={MagnifyingGlassIcon}
        size={18}
        className="pointer-events-none absolute top-1/2 left-3.5 z-1 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        autoFocus={autoFocus}
        autoComplete="off"
        onChange={(event) => {
          onValueChange(event.target.value);
          setActive(0);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={onKeyDown}
        className="rounded-full pr-11 pl-10 [&::-webkit-search-cancel-button]:hidden"
        {...(suggestions && {
          role: 'combobox',
          'aria-autocomplete': 'list',
          'aria-expanded': isListOpen,
          'aria-controls': listId,
          'aria-activedescendant': isListOpen && current ? `${listId}-${current.id}` : undefined,
        })}
      />
      {value !== '' && (
        <button
          type="button"
          aria-label={t('clearSearch')}
          onClick={() => onValueChange('')}
          className="focus-ring absolute top-1/2 right-1 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:text-foreground"
        >
          <Icon icon={XIcon} size={16} />
        </button>
      )}
      {isListOpen && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 max-h-80 overflow-y-auto rounded-2xl bg-card p-1.5 shadow-float">
          <ul id={listId} role="listbox" aria-label={label}>
            {suggestions.map((suggestion) => (
              <li
                key={suggestion.id}
                id={`${listId}-${suggestion.id}`}
                role="option"
                aria-selected={suggestion === current}
                onPointerDown={(event) => event.preventDefault()}
                onPointerMove={() => setActive(suggestions.indexOf(suggestion))}
                onClick={() => choose(suggestion)}
                className="flex min-h-[42px] cursor-pointer flex-col justify-center rounded-xl px-3 py-1.5 aria-selected:bg-muted"
              >
                <span className="font-medium">{suggestion.label}</span>
                {suggestion.detail && (
                  <span className="text-xs text-muted-foreground">{suggestion.detail}</span>
                )}
              </li>
            ))}
          </ul>
          {suggestions.length === 0 && (
            <p role="status" className="px-3 py-2.5 text-muted-foreground">
              {isLoading ? t('loading') : t('noMatch', { query })}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
