import type { VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { choiceTileVariants } from './styles';

interface ChoiceTileProps
  extends
    Omit<React.ComponentProps<'input'>, 'type' | 'className'>,
    VariantProps<typeof choiceTileVariants> {
  /** A checkbox when more than one may be chosen. */
  type?: 'radio' | 'checkbox';
  className?: string;
}

/** A tile that is a radio button or a checkbox, so the arrow keys and the space bar work. */
export function ChoiceTile({
  look,
  type = 'radio',
  className,
  children,
  ...input
}: ChoiceTileProps) {
  return (
    <label className={cn(choiceTileVariants({ look }), className)}>
      <input
        type={type}
        className={type === 'radio' ? 'sr-only' : 'size-5 shrink-0 accent-primary'}
        {...input}
      />
      {children}
    </label>
  );
}
