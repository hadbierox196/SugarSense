'use client';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import BottomNav from './BottomNav';
import CareSync from './CareSync';
import { installClaudeShim } from '@/lib/claudeShim';

/**
 * Provides the DOM nodes the drawing engine expects (#app, #sheet, #bk, #tw, #ill)
 * and boots the engine once on the client. Routes only choose which view to show.
 * Family-sharing screens (/care/*) are plain React pages: the engine is not started for them
 * (so a family member who only opens a link never loads the patient app) and its chrome is hidden.
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const bare = path === '/care' || path.startsWith('/care/');

  useEffect(() => {
    window.__ssNav = (href: string) => router.push(href);
  }, [router]);

  useEffect(() => {
    document.body.classList.toggle('care-bare', bare);
    if (bare) return;
    installClaudeShim();
    let cancelled = false;
    import('@/lib/engine/engine.generated').then((m) => {
      if (cancelled || window.__ss) return;
      m.initEngine(window.__pendingView || 'home');
    });
    return () => {
      cancelled = true;
    };
  }, [bare]);

  return (
    <>
      {children}
      <main id="app" suppressHydrationWarning />
      <button className="fab" id="ill" type="button" aria-label="Feeling ill">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3L2 21h20L12 3zM12 10v5M12 18v.5" />
        </svg>
      </button>
      <button className="fab bot" id="bot" type="button" aria-label="Daily check-in with Care Buddy. Answer simple questions by voice or tap.">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 8V4H8" />
          <rect width="16" height="12" x="4" y="8" rx="2" />
          <path d="M2 14h2M20 14h2M15 13v2M9 13v2" />
        </svg>
        <span>Daily check-in</span>
      </button>
      <BottomNav />
      <div className="bk" id="bk" />
      <div id="sheet" role="dialog" aria-modal="true" aria-label="Panel" />
      <div id="tw" />
      <CareSync />
    </>
  );
}
