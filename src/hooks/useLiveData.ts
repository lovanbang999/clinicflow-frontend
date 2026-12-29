import { useEffect, useRef, useState } from 'react';

/** Short breaks of the network are not worth a notice. */
export const LOST_AFTER_MS = 5_000;
export const RELOAD_WHILE_LOST_MS = 30_000;

/**
 * Keeps a live board true when its socket drops: reloads now and then while the
 * connection is away, and once more when it is back.
 */
export function useLiveData(isConnected: boolean, reload: () => void) {
  const [isLost, setIsLost] = useState(false);
  const wasConnected = useRef(false);
  const latestReload = useRef(reload);
  useEffect(() => {
    latestReload.current = reload;
  });

  useEffect(() => {
    if (isConnected) {
      if (wasConnected.current) latestReload.current();
      wasConnected.current = true;
      return;
    }
    const notice = setTimeout(() => setIsLost(true), LOST_AFTER_MS);
    const polling = setInterval(() => latestReload.current(), RELOAD_WHILE_LOST_MS);
    return () => {
      clearTimeout(notice);
      clearInterval(polling);
      setIsLost(false);
    };
  }, [isConnected]);

  return { isLost };
}
