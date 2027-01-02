import Image from 'next/image';
import { cn } from '@/lib/utils';

/** The mark without its tile. The dark theme has its own colours. */
export const LogoMark = ({ size = 32, className }: { size?: number; className?: string }) => (
  <>
    <Image src="/logo-mark.svg" alt="" width={size} height={size} priority className={cn(className, 'dark:hidden')} />
    <Image
      src="/logo-mark-dark.svg"
      alt=""
      width={size}
      height={size}
      priority
      className={cn(className, 'hidden dark:block')}
    />
  </>
);
