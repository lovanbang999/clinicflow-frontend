'use client';

import { useState, useEffect, useRef } from 'react';
import { medicalRecordsApi, type ICD10Record } from '@/features/medical-records/api/medical-records';
import { useLocale, useTranslations } from 'next-intl';

// Inline hook implementation to avoid extra dependencies
function useOnClickOutside<T extends HTMLElement>(ref: React.RefObject<T | null>, handler: (event: MouseEvent | TouchEvent) => void) {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) {
        return;
      }
      handler(event);
    };
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
}

interface ICD10AutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (item: ICD10Record) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function ICD10Autocomplete({ value, onChange, onSelect, placeholder, className, disabled }: ICD10AutocompleteProps) {
  const t = useTranslations('common');
  const locale = useLocale();
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<ICD10Record[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  useOnClickOutside(containerRef, () => setIsOpen(false));

  // Sync prop value to local query if it changes externally
  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const fetchResults = async () => {
      if (!query || query.length < 2) {
        setResults([]);
        return;
      }
      try {
        setIsLoading(true);
        const res = await medicalRecordsApi.searchICD10(query);
        if (Array.isArray(res)) {
          setResults(res);
          setIsOpen(true);
        }
      } catch (error) {
        void error;
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(fetchResults, 400); // 400ms debounce
    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (item: ICD10Record) => {
    setQuery(item.code);
    setIsOpen(false);
    onSelect(item);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    onChange(e.target.value); // Keep parent state in sync for just the string edit
  };

  return (
    <div className="relative" ref={containerRef}>
      <input
        value={query}
        onChange={handleInputChange}
        onFocus={() => { if (results.length > 0) setIsOpen(true) }}
        placeholder={placeholder}
        className={className}
        disabled={disabled}
      />
      
      {isOpen && results.length > 0 && (
        <div className="absolute z-50 mt-1 w-[350px] bg-card border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {results.map((item) => (
            <div
              key={item.code}
              className="px-3 py-2 hover:bg-soft cursor-pointer border-b border-border last:border-0"
              onClick={() => handleSelect(item)}
            >
              <div className="text-xs font-medium text-foreground">{item.code}</div>
              <div className="text-xs text-muted-foreground truncate">{locale === 'vi' ? item.name : item.nameEn || item.name}</div>
            </div>
          ))}
        </div>
      )}
      
      {isOpen && isLoading && query.length >= 2 && results.length === 0 && (
        <div className="absolute z-50 mt-1 w-full bg-card border border-border rounded-lg shadow-lg px-3 py-2">
          <div className="text-xs text-muted-foreground text-center animate-pulse">{t('searching')}</div>
        </div>
      )}
    </div>
  );
}
