import { SURFACE_CLASS } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StaffPageProps {
  title: string;
  subtitle?: React.ReactNode;
  /** Buttons on the right of the title. */
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/** The frame of a work screen: what it is, what can be started here, and the work. */
export function StaffPage({ title, subtitle, actions, children, className }: StaffPageProps) {
  return (
    <div className={cn('grid grid-cols-[minmax(0,1fr)] gap-5 px-4 pt-2 pb-10 md:px-6', className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.03em]">{title}</h1>
          {subtitle && <p className="mt-0.5 text-muted-foreground">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 max-sm:w-full max-sm:*:flex-1">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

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
      className={cn('min-w-0', SURFACE_CLASS, isFlush ? 'overflow-hidden' : 'p-5', className)}
      {...props}
    >
      {(title || actions) && (
        <div className={cn('mb-3 flex flex-wrap items-center justify-between gap-2', isFlush && 'px-5 pt-5')}>
          {title && <h2 className="text-[18px] font-semibold tracking-[-0.018em]">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}
