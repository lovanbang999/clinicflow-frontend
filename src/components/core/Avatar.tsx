import type { VariantProps } from 'class-variance-authority';
import { getInitials } from '@/lib/utils/helpers';
import { cn } from '@/lib/utils';
import { avatarVariants } from './styles';

interface AvatarProps extends VariantProps<typeof avatarVariants> {
  name: string;
  className?: string;
}

/** The initials of a person. The name itself always stands next to it. */
export function Avatar({ name, size, className }: AvatarProps) {
  return (
    <span aria-hidden className={cn(avatarVariants({ size }), className)}>
      {getInitials(name)}
    </span>
  );
}
