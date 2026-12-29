import { getInitials } from '@/lib/utils/helpers';
import { cn } from '@/lib/utils';

/** The initials of a person. The name itself always stands next to it. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-10 shrink-0 place-items-center rounded-full bg-avatar-soft text-sm font-semibold text-avatar-ink',
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
