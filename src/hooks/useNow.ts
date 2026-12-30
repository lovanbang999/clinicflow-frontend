import { useEffect, useState } from 'react';

/** The time, renewed every half minute, for waiting times. */
export function useNow(everyMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(timer);
  }, [everyMs]);
  return now;
}

export const minutesSince = (from: string, now: number) =>
  Math.max(0, Math.floor((now - new Date(from).getTime()) / 60_000));
