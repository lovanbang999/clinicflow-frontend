import { InfoIcon, WarningIcon } from '@phosphor-icons/react/ssr';
import { Icon } from './Icon';
import { cn } from '@/lib/utils';

const TONES = {
  info: 'bg-live-soft text-live',
  warn: 'bg-warn-soft text-warn',
  danger: 'bg-destructive-soft text-destructive',
};

interface NoticeProps {
  tone?: keyof typeof TONES;
  title: React.ReactNode;
  children?: React.ReactNode;
  action?: React.ReactNode;
  /** Read out at once by screen readers. */
  isAlert?: boolean;
  className?: string;
}

/** Something to know before going on. */
export function Notice({
  tone = 'info',
  title,
  children,
  action,
  isAlert,
  className,
}: NoticeProps) {
  return (
    <div
      role={isAlert ? 'alert' : undefined}
      className={cn(
        'flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl px-4 py-3',
        TONES[tone],
        className,
      )}
    >
      <Icon icon={tone === 'info' ? InfoIcon : WarningIcon} active size={20} className="shrink-0" />
      <div className="min-w-0 flex-1 basis-48">
        <p className="font-semibold">{title}</p>
        {children && <div className="text-sm">{children}</div>}
      </div>
      {action}
    </div>
  );
}
