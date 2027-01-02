import * as React from 'react';
import { cn } from '@/lib/utils';
import { FIELD_CLASS } from '@/components/core/styles';

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(FIELD_CLASS, 'field-sizing-content min-h-20 py-[11px]', className)}
      {...props}
    />
  );
}

export { Textarea };
