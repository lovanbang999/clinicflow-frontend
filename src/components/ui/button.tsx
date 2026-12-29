import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  "focus-ring inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full text-base font-semibold transition-colors active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 max-sm:min-h-11 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-']):not([class*='w-'])]:size-[18px]",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground hover:bg-[color-mix(in_srgb,var(--primary)_88%,var(--foreground))]',
        destructive:
          'bg-destructive-soft text-destructive hover:bg-[color-mix(in_srgb,var(--destructive)_18%,var(--card))]',
        /** Same as secondary: this design has no outlined buttons. */
        outline: 'bg-fill text-foreground hover:bg-fill-strong',
        secondary: 'bg-fill text-foreground hover:bg-fill-strong',
        ghost: 'text-muted-ink hover:bg-fill hover:text-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-[42px] px-5',
        sm: 'h-[34px] px-[15px] text-sm',
        lg: 'h-[50px] px-6 text-[16px]',
        icon: 'size-10 max-sm:min-w-11',
        'icon-sm': 'size-[34px] max-sm:min-w-11',
        'icon-lg': 'size-[50px]',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
