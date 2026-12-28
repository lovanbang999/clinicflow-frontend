import { useEffect, useState } from 'react';
import { fetchLabFile, isPrivateLabFile } from '@/features/lab/api/lab-files';

/** Image address for a lab file. `src` is null while it loads or when it failed. */
export function useLabFileSrc(url: string): { src: string | null; failed: boolean } {
  const [loaded, setLoaded] = useState<{ url: string; src: string | null } | null>(null);
  const isPrivate = isPrivateLabFile(url);

  useEffect(() => {
    if (!isPrivate) return;

    let objectUrl: string | null = null;
    let active = true;
    fetchLabFile(url)
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setLoaded({ url, src: objectUrl });
      })
      .catch(() => {
        if (active) setLoaded({ url, src: null });
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url, isPrivate]);

  if (!isPrivate) return { src: url, failed: false };
  if (loaded?.url !== url) return { src: null, failed: false };
  return { src: loaded.src, failed: loaded.src === null };
}
