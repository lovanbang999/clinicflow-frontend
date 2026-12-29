'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ImageBrokenIcon } from '@phosphor-icons/react';
import { toast } from 'sonner';
import { ImageLightbox } from '@/components/shared/ImageLightbox';
import { Spinner } from '@/components/ui/spinner';
import { openLabFile } from '@/features/lab/api/lab-files';
import { useLabFileSrc } from '@/features/lab/hooks/useLabFileSrc';

interface LabFileButtonProps {
  url: string;
  className?: string;
  children: ReactNode;
}

/** Opens a lab result file in a new tab. */
export function LabFileButton({ url, className, children }: LabFileButtonProps) {
  const t = useTranslations('emr.visit.resultsTab');

  const handleOpen = async () => {
    try {
      await openLabFile(url);
    } catch {
      toast.error(t('openFileError'));
    }
  };

  return (
    <button type="button" onClick={handleOpen} className={className}>
      {children}
    </button>
  );
}

/** Fills its parent, which must be positioned. */
export function LabFileImage({ url, alt, className }: { url: string; alt: string; className?: string }) {
  const { src, failed } = useLabFileSrc(url);

  if (src) return <Image src={src} alt={alt} fill unoptimized className={className} />;

  return (
    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
      {failed ? <ImageBrokenIcon size={20} aria-label={alt} /> : <Spinner className="w-4 h-4" />}
    </div>
  );
}

export function LabFileLightbox({ url, onClose }: { url: string; onClose: () => void }) {
  const { src } = useLabFileSrc(url);
  return src ? <ImageLightbox url={src} isOpen onClose={onClose} /> : null;
}
