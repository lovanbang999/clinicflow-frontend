import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/** A label with words in it. Colour alone never carries the meaning. */
const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium leading-[21px] [&_svg]:-ml-0.5 [&_svg]:size-[15px] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        secondary: 'bg-muted text-muted-ink',
        outline: 'bg-muted text-muted-ink',
        default: 'bg-soft text-primary',
        waiting: 'bg-waiting-soft text-waiting',
        live: 'bg-live-soft text-live',
        lab: 'bg-lab-soft text-lab',
        warn: 'bg-warn-soft text-warn',
        done: 'bg-done-soft text-done',
        destructive: 'bg-destructive-soft text-destructive',
        prio: 'bg-prio-soft text-prio',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>['variant']>;

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
