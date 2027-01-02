import { cn } from '@/lib/utils';
import { surfaceVariants } from './styles';

/** A white card around a list or a form. */
export function Panel({
  title,
  actions,
  children,
  className,
  isFlush = false,
  ...props
}: Omit<React.ComponentProps<'section'>, 'title'> & {
  title?: React.ReactNode;
  actions?: React.ReactNode;
  /** The content goes to the edges, for tables. */
  isFlush?: boolean;
}) {
  return (
    <section
      className={cn(
        'min-w-0',
        surfaceVariants({ padding: isFlush ? 'none' : 'default' }),
        isFlush && 'overflow-hidden',
        className,
      )}
      {...props}
    >
      {(title || actions) && (
        <div
          className={cn(
            'mb-3 flex flex-wrap items-center justify-between gap-2',
            isFlush && 'px-5 pt-5',
          )}
        >
          {title && <h2 className="text-[18px] font-semibold tracking-[-0.018em]">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}
