'use client';

import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { useMediaQuery } from '@/hooks/useMediaQuery';

interface SidePanelProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

/** Details of the row that was chosen: next to the list, or over it on smaller screens. */
export function SidePanel({ title, isOpen, onClose, children }: SidePanelProps) {
  const isWide = useMediaQuery('(min-width: 1280px)');
  if (!isOpen) return null;
  if (isWide) {
    return (
      <aside aria-label={title} className="w-[330px] shrink-0 self-start rounded-2xl bg-card p-5 shadow-card">
        {children}
      </aside>
    );
  }
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent aria-describedby={undefined} className="sm:max-w-md md:max-w-md">
        <SheetTitle className="sr-only">{title}</SheetTitle>
        <div className="pt-9">{children}</div>
      </SheetContent>
    </Sheet>
  );
}
