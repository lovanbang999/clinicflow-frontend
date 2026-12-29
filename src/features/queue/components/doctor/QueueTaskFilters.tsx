'use client';

import { useTranslations } from 'next-intl';

export type TaskTypeFilter = 'ALL' | 'CONSULTATION' | 'EXAMINATION';

interface QueueTaskFiltersProps {
  active: TaskTypeFilter;
  onChange: (id: TaskTypeFilter) => void;
}

export function QueueTaskFilters({ active, onChange }: QueueTaskFiltersProps) {
  const t = useTranslations('doctorWorkspace.queueView');
  const filters = [
    { id: 'ALL', label: t('filters.all') },
    { id: 'CONSULTATION', label: t('filters.consult'), color: 'var(--primary)' },
    { id: 'EXAMINATION', label: t('filters.exam'), color: 'var(--lab)' },
  ];

  return (
    <div className="flex items-center gap-1 p-1 bg-muted rounded-xl border border-border">
      {filters.map((f) => (
        <button
          key={f.id}
          onClick={() => onChange(f.id as TaskTypeFilter)}
          className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all ${active === f.id ? 'bg-card shadow-sm text-foreground border border-border' : 'text-muted-ink hover:bg-card/30'
            }`}
        >
          {f.color && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: f.color }} />}
          {f.label}
        </button>
      ))}
    </div>
  );
}
