import type { VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { surfaceVariants } from './styles';

type Tag = 'div' | 'section' | 'article' | 'aside' | 'li' | 'ul' | 'dl' | 'p';

interface SurfaceProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'title'>, VariantProps<typeof surfaceVariants> {
  as?: Tag;
}

/** The white card everything stands on. With a title and buttons it is a `Panel`. */
export function Surface({ as: Comp = 'div', look, padding, className, ...props }: SurfaceProps) {
  return <Comp className={cn(surfaceVariants({ look, padding }), className)} {...props} />;
}
