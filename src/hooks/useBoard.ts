import { useEffect, useRef } from 'react';
import { NEWS_EVENT } from '@/lib/utils/news';
import { useApiData } from './useApiData';

const RELOAD_EVERY_MS = 15_000;

/**
 * A list of work that other people change too. Loads again now and then, when
 * the window is looked at again, and when a notification comes in.
 */
export function useBoard<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
  const { data, isLoading, error, refetch } = useApiData<T | null>(fetcher, null, deps);
  const reload = useRef(refetch);
  useEffect(() => {
    reload.current = refetch;
  });

  useEffect(() => {
    const load = () => {
      if (document.visibilityState === 'visible') void reload.current();
    };
    const timer = setInterval(load, RELOAD_EVERY_MS);
    document.addEventListener('visibilitychange', load);
    window.addEventListener(NEWS_EVENT, load);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', load);
      window.removeEventListener(NEWS_EVENT, load);
    };
  }, []);

  return { data, isLoading, error, reload: refetch };
}
