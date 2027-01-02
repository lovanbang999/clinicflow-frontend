import { cn } from '@/lib/utils';
import { LogoMark } from './LogoMark';

/** "404" with the mark of the clinic as its zero. The heading below it says the same in words. */
export const NotFoundNumber = ({ className }: { className?: string }) => (
  <p
    aria-hidden
    className={cn(
      'flex items-center gap-[0.06em] text-[96px] leading-none font-bold tracking-[-0.04em] select-none md:text-[136px]',
      className,
    )}
  >
    <span>4</span>
    <LogoMark size={128} className="size-[0.82em]" />
    <span>4</span>
  </p>
);
