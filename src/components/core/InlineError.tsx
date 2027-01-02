import { WarningCircleIcon } from '@phosphor-icons/react/ssr';
import { cn } from '@/lib/utils';
import { Icon } from './Icon';

/** What is wrong, right where it happened. Renders nothing without a message. */
export function InlineError({ className, children, ...props }: React.ComponentProps<'p'>) {
  if (!children) return null;
  return (
    <p
      role="alert"
      className={cn('flex items-start gap-1.5 text-sm font-medium text-destructive', className)}
      {...props}
    >
      <Icon icon={WarningCircleIcon} active size={17} className="mt-0.5" />
      <span>{children}</span>
    </p>
  );
}
