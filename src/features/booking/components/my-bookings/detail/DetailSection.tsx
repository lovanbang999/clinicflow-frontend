'use client';

import React from 'react';

interface DetailSectionCardProps {
  title: string;
  children: React.ReactNode;
}

export function DetailSectionCard({ title, children }: DetailSectionCardProps) {
  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-border">
        <p className="text-xs font-medium text-muted-foreground">{title}</p>
      </div>
      <div className="px-4 divide-y divide-border">{children}</div>
    </div>
  );
}

interface DetailInfoRowProps {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  iconColor?: string;
  bgColor?: string;
}

export function DetailInfoRow({
  icon: Icon,
  label,
  value,
  iconColor = 'text-muted-foreground ',
  bgColor = 'bg-muted ',
}: DetailInfoRowProps) {
  return (
    <div className="flex items-start gap-3 py-3">
      <div className={`w-8 h-8 rounded-lg ${bgColor} flex items-center justify-center shrink-0 mt-0.5`}>
        <Icon size={16} className={iconColor} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground font-medium mb-0.5">{label}</p>
        <div className="text-sm font-semibold text-foreground break-words">{value}</div>
      </div>
    </div>
  );
}
