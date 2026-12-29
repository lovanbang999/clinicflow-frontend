import type { Icon as Glyph } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

interface IconProps {
  icon: Glyph;
  /** Regular normally, Fill for what is chosen or shows a state. */
  active?: boolean;
  size?: number;
  /** Only for an icon that stands alone. Next to words leave it out. */
  label?: string;
  className?: string;
}

export function Icon({ icon: Shape, active = false, size = 20, label, className }: IconProps) {
  return (
    <Shape
      size={size}
      weight={active ? 'fill' : 'regular'}
      className={cn('shrink-0', className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    />
  );
}
