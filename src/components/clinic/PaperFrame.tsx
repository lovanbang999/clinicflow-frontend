'use client';

import { useState } from 'react';
import { SURFACE_CLASS } from '@/components/core/styles';
import { cn } from '@/lib/utils';

/** Paper gets its margins from the printer. On a screen it needs its own. */
const ON_SCREEN = '<style>@media screen{body{padding:32px 24px!important}}</style>';

/** A paper the backend made, as it will be printed. It may not run scripts. */
export function PaperFrame({
  html,
  title,
  className,
}: {
  html: string;
  title: string;
  className?: string;
}) {
  const [height, setHeight] = useState<number>();
  return (
    <iframe
      title={title}
      srcDoc={html + ON_SCREEN}
      sandbox="allow-same-origin"
      onLoad={(event) =>
        setHeight(event.currentTarget.contentDocument?.documentElement.scrollHeight)
      }
      style={{ height }}
      className={cn(SURFACE_CLASS, 'min-h-[60vh] w-full', className)}
    />
  );
}
