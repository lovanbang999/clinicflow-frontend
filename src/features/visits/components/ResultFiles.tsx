'use client';

import { useTranslations } from 'next-intl';
import { FileIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { isLabImage, openLabFile } from '@/features/lab/api/lab-files';
import { useLabFileSrc } from '@/features/lab/hooks/useLabFileSrc';
import { useAction } from '@/hooks/useAction';

function ResultImage({ url, label }: { url: string; label: string }) {
  const { src } = useLabFileSrc(url);
  const { run } = useAction();
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => run(() => openLabFile(url))}
      className="focus-ring size-24 overflow-hidden rounded-xl bg-fill"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- private file, shown from memory */}
      {src && <img src={src} alt="" className="size-full object-cover" />}
    </button>
  );
}

/** Pictures and papers of a result. They open in a new tab. */
export function ResultFiles({ urls }: { urls: readonly string[] }) {
  const t = useTranslations('domain');
  const { run } = useAction();
  if (!urls.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {urls.map((url, index) =>
        isLabImage(url) ? (
          <ResultImage key={url} url={url} label={t('file', { number: index + 1 })} />
        ) : (
          <Button key={url} type="button" size="sm" variant="secondary" onClick={() => run(() => openLabFile(url))}>
            <Icon icon={FileIcon} size={17} />
            {t('file', { number: index + 1 })}
          </Button>
        ),
      )}
    </div>
  );
}
