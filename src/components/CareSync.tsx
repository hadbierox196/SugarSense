'use client';
import { useEffect } from 'react';

/**
 * Keeps the family summary fresh. Does nothing (and loads no Firebase code) until the patient has
 * created at least one link. The engine fires `ss:save` whenever anything is logged.
 */
export default function CareSync() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let api: typeof import('@/lib/care/api') | null = null;

    const run = async () => {
      let has = false;
      try {
        has = Object.keys(JSON.parse(localStorage.getItem('ss.care.mine') || '{}')).length > 0;
      } catch {
        /* ignore */
      }
      if (!has) return;
      api = api || (await import('@/lib/care/api'));
      await api.syncNow();
    };
    const soon = () => {
      clearTimeout(timer);
      timer = setTimeout(run, 1500);
    };
    const visible = () => document.visibilityState === 'visible' && run();

    const boot = setTimeout(() => {
      import('@/lib/firebase/client').then((m) => m.startAnalytics());
      run();
    }, 1200);
    window.addEventListener('ss:save', soon);
    document.addEventListener('visibilitychange', visible);
    const every = setInterval(run, 5 * 60 * 1000);
    return () => {
      clearTimeout(boot);
      clearTimeout(timer);
      clearInterval(every);
      window.removeEventListener('ss:save', soon);
      document.removeEventListener('visibilitychange', visible);
    };
  }, []);
  return null;
}
