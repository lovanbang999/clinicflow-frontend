import React from 'react';
import { ArrowDownIcon, ArrowUpIcon, UserIcon } from '@phosphor-icons/react';
import { STATUS_COLOR, COLORS } from './constants';
import { useTranslations } from 'next-intl';

export function Delta({ value }: { value: number }) {
  if (value === 0) return <span className="text-xs text-muted-ink bg-muted px-2 py-0.5 rounded-full">0%</span>;
  const up = value > 0;
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${up ? 'bg-done-soft text-done' : 'bg-destructive-soft text-destructive'}`}>
      {up ? <ArrowUpIcon size={9} /> : <ArrowDownIcon size={9} />}
      {Math.abs(value)}%
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const t = useTranslations('domain.status.booking');
  const color = STATUS_COLOR[status] ?? COLORS.GRAY;

  return (
    <span
      className="text-xs font-medium px-2 py-0.5 rounded-full"
      style={{ background: `color-mix(in srgb, ${color} 10%, transparent)`, color }}
    >
      {t.has(status as 'PENDING') ? t(status as 'PENDING') : status}
    </span>
  );
}

export function Avatar({ name, size = 'sm' }: { name: string; size?: 'sm' | 'md' }) {
  const initials = name.split(' ').slice(-2).map((n) => n[0]).join('').toUpperCase();
  const colors = [
    ['var(--soft)','var(--primary)'],['var(--done-soft)','var(--done)'],['var(--warn-soft)','var(--warn)'],
    ['var(--destructive-soft)','var(--destructive)'],['var(--lab-soft)','var(--lab)'],['var(--destructive-soft)','var(--destructive)'],
  ];
  const pair = colors[initials.charCodeAt(0) % colors.length];
  const cls = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-9 h-9 text-sm';
  return (
    <div className={`${cls} rounded-full flex items-center justify-center font-semibold shrink-0`} style={{ background: pair[0], color: pair[1] }}>
      {initials || <UserIcon size={12} />}
    </div>
  );
}

export function CardShell({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-card rounded-2xl border border-border p-5 ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-4">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
    </div>
  );
}
