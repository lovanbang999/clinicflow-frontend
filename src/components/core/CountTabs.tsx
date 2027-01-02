'use client';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export interface CountTab<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface CountTabsProps<T extends string> {
  label: string;
  tabs: readonly CountTab<T>[];
  value: T;
  onValueChange: (value: T) => void;
  /** The list below, which belongs to the tab. */
  children: React.ReactNode;
}

/** Parts of a list and how much is in each. */
export function CountTabs<T extends string>({
  label,
  tabs,
  value,
  onValueChange,
  children,
}: CountTabsProps<T>) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => onValueChange(next as T)}
      className="grid min-w-0 gap-4"
    >
      <TabsList aria-label={label} className="justify-self-start">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.label}
            {tab.count !== undefined && (
              <span className="text-sm font-medium text-muted-foreground">{tab.count}</span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
      {children}
    </Tabs>
  );
}
