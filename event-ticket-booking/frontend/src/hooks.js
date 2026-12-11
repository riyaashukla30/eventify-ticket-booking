import { useEffect, useState } from 'react';

/** The current time, refreshed so buttons disable themselves when an event starts. */
export function useNow(interval = 30_000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), interval);
    return () => clearInterval(timer);
  }, [interval]);
  return now;
}
