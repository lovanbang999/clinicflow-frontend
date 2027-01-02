import { cn } from '@/lib/utils';

/** A button without a look, for a picture, a row or a calendar entry that can be pressed. */
export function PlainButton({ className, ...props }: React.ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className={cn('focus-ring cursor-pointer text-left', className)}
      {...props}
    />
  );
}
