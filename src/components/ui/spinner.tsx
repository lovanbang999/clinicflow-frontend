import { CircleNotchIcon } from '@phosphor-icons/react/ssr';

import { cn } from '@/lib/utils';

/** The words beside it, or `aria-busy` on what is loading, say that people have to wait. */
function Spinner({ className, ...props }: React.ComponentProps<'svg'>) {
  return (
    <CircleNotchIcon aria-hidden className={cn('size-4 animate-spin', className)} {...props} />
  );
}

export { Spinner };
