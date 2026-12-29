'use client';

import React from 'react';
import { PlusIcon, MinusIcon, CheckIcon } from '@phosphor-icons/react';
import { Input as ShInput } from '@/components/ui/input';
import { Textarea as ShTextarea } from '@/components/ui/textarea';
import { useTranslations } from 'next-intl';

// --- SHARED COMPONENTS ---

interface SectionProps {
  title: string;
  dotColor?: string;
  children: React.ReactNode;
  className?: string;
}

export const Section: React.FC<SectionProps> = ({ title, dotColor = 'bg-primary', children, className = '' }) => (
  <div className={`bg-card border border-border rounded-xl p-4 mb-4 shadow-sm ${className}`}>
    <div className="flex items-center gap-2 mb-4">
      <div className={`w-2 h-2 rounded-full ${dotColor}`} />
      <h3 className="text-xs font-medium text-foreground">{title}</h3>
    </div>
    {children}
  </div>
);

interface FormGroupProps {
  label: string;
  children: React.ReactNode;
  className?: string;
}

export const FormGroup: React.FC<FormGroupProps> = ({ label, children, className = '' }) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="text-xs font-medium text-muted-foreground">{label}</label>
    {children}
  </div>
);

export const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <ShInput
    {...props}
    className={`text-xs border-input focus-visible:ring-primary ${props.className || ''}`}
  />
);

export const Select = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select
    {...props}
    className={`w-full text-xs rounded-lg border border-input px-3 py-2 bg-card focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all ${props.className || ''}`}
  />
);

export const TextArea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <ShTextarea
    {...props}
    className={`text-xs border-input focus-visible:ring-primary min-h-[80px] ${props.className || ''}`}
  />
);

// --- NEW UX HELPERS ---

interface QuickSuggestionsProps {
  /** What the button says and what goes into the record, when they differ. */
  suggestions: (string | { label: string; value: string })[];
  onSelect: (val: string) => void;
  currentValue?: string;
  className?: string;
}

export const QuickSuggestions: React.FC<QuickSuggestionsProps> = ({ suggestions, onSelect, currentValue, className = '' }) => (
  <div className={`flex flex-wrap gap-1.5 mt-2 ${className}`}>
    {suggestions.map((s) => (typeof s === 'string' ? { label: s, value: s } : s)).map(({ label, value }) => (
      <button
        key={value}
        type="button"
        onClick={() => onSelect(value)}
        className={`px-2 py-0.5 rounded-full text-xs font-medium border transition-all ${
          currentValue === value
            ? 'bg-primary border-primary text-primary-foreground shadow-sm'
            : 'bg-surface border-border text-muted-ink hover:border-primary hover:bg-card active:scale-95'
        }`}
      >
        {label}
      </button>
    ))}
  </div>
);

interface NumericStepperProps {
  value: string | number | undefined;
  onChange: (val: string) => void;
  step?: number;
  min?: number;
  max?: number;
  className?: string;
  disabled?: boolean;
}

export const NumericStepper: React.FC<NumericStepperProps> = ({ value, onChange, step = 1, min = 0, max, className = '', disabled }) => {
  const tIcon = useTranslations('ui.iconButtons');
  const numValue = parseFloat(value?.toString() || '0');
  
  const adjust = (delta: number) => {
    let next = numValue + delta;
    if (min !== undefined) next = Math.max(min, next);
    if (max !== undefined) next = Math.min(max, next);
    
    // Float precision fix for things like temperature (36.5 + 0.1)
    const formattedNext = step % 1 === 0 ? next.toString() : next.toFixed(1);
    onChange(formattedNext);
  };

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <button
        aria-label={tIcon('decrease')} 
        type="button"
        onClick={() => adjust(-step)}
        disabled={disabled}
        className={`w-8 h-8 flex items-center justify-center rounded-lg border border-border bg-card text-muted-ink transition-all ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-surface active:scale-95'}`}
      >
        <MinusIcon size={14} />
      </button>
      <input
        type="text"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={`w-12 h-8 text-center text-xs font-bold border border-border rounded-lg outline-none focus:border-primary bg-transparent ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      />
      <button
        aria-label={tIcon('increase')} 
        type="button"
        onClick={() => adjust(step)}
        disabled={disabled}
        className={`w-8 h-8 flex items-center justify-center rounded-lg border border-border bg-card text-muted-ink transition-all ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-surface active:scale-95'}`}
      >
        <PlusIcon size={14} />
      </button>
    </div>
  );
};

interface ChoiceGridProps {
  options: { value: string; label: string; color?: string }[];
  currentValue?: string;
  onSelect: (val: string) => void;
  className?: string;
}

export const ChoiceGrid: React.FC<ChoiceGridProps> = ({ options, currentValue, onSelect, className = '' }) => (
  <div className={`grid grid-cols-2 sm:grid-cols-3 gap-2 ${className}`}>
    {options.map((opt) => (
      <button
        key={opt.value}
        type="button"
        onClick={() => onSelect(opt.value)}
        className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold transition-all ${
          currentValue === opt.value
            ? opt.color || 'bg-soft border-primary text-primary shadow-sm'
            : 'bg-card border-border text-muted-ink hover:bg-surface active:scale-95'
        }`}
      >
        {currentValue === opt.value && <CheckIcon size={14} />}
        {opt.label}
      </button>
    ))}
  </div>
);
