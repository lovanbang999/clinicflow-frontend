'use client';

import { useRef } from 'react';
import { Button } from './Button';

interface FileButtonProps extends Omit<React.ComponentProps<typeof Button>, 'onClick' | 'asChild'> {
  /** For example `image/*` or `application/pdf`. */
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
}

/** A button that opens the file window of the computer. */
export function FileButton({ accept, multiple, onFiles, ...button }: FileButtonProps) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={({ target }) => {
          const files = [...(target.files ?? [])];
          // The same file may be chosen again
          target.value = '';
          if (files.length) onFiles(files);
        }}
      />
      <Button type="button" {...button} onClick={() => input.current?.click()} />
    </>
  );
}
