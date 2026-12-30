import { useEffect, useState } from 'react';

/** The current time, refreshed every minute and whenever the app is reopened. */
export default function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const onVisible = () => { if (!document.hidden) tick(); };
    const interval = setInterval(tick, 60000);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
  return now;
}
