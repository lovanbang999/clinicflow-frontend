import type { Icon as Glyph } from '@phosphor-icons/react';
import { TrayIcon } from '@phosphor-icons/react/ssr';
import { cn } from '@/lib/utils';
import { Icon } from './Icon';
import { surfaceVariants } from './styles';

interface EmptyStateProps {
  icon?: Glyph;
  title: string;
  /** What to do about it. */
  hint?: string;
  action?: React.ReactNode;
  tone?: 'neutral' | 'error';
  /** On the page itself, not inside a panel. */
  isCard?: boolean;
  className?: string;
}

export function EmptyState({
  icon = TrayIcon,
  title,
  hint,
  action,
  tone = 'neutral',
  isCard,
  className,
}: EmptyStateProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : undefined}
      className={cn(
        'grid justify-items-center gap-3.5 px-5 py-14 text-center',
        isCard && surfaceVariants({ padding: 'none' }),
        className,
      )}
    >
      <span
        className={cn(
          'grid size-15 place-items-center rounded-full',
          tone === 'error'
            ? 'bg-destructive-soft text-destructive'
            : 'bg-muted text-muted-foreground',
        )}
      >
        <Icon icon={icon} active size={30} />
      </span>
      <div className="grid gap-1">
        <p className="font-semibold">{title}</p>
        {hint && <p className="max-w-[46ch] text-muted-foreground">{hint}</p>}
      </div>
      {action}
    </div>
  );
}
