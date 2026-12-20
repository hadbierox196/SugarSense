'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import BottomNav from './BottomNav';
import CareSync from './CareSync';
import { installClaudeShim } from '@/lib/claudeShim';
import { installPolish } from '@/lib/polish';
import { randomFact } from '@/lib/facts';
import { startI18n } from '@/lib/i18n';
import LangChooser from './LangChooser';

const SPLASH_MIN_MS = 900; // long enough to read a line, short enough not to feel like a wait
const SPLASH_MAX_MS = 8000; // never trap the user behind it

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
  const [splash, setSplash] = useState<'on' | 'out' | 'off'>(bare ? 'off' : 'on');
  const [fact, setFact] = useState('');
  const t0 = useRef(Date.now());

  useEffect(() => {
    window.__ssNav = (href: string) => router.push(href);
  }, [router]);

  useEffect(() => installPolish(), []);

  // Language: sets <html lang dir> and, for Urdu, translates the screens (see src/lib/i18n).
  useEffect(() => {
    let off = () => {};
    let dead = false;
    startI18n().then((f) => (dead ? f() : (off = f)));
    return () => {
      dead = true;
      off();
    };
  }, []);

  useEffect(() => {
    window.__fact = () => randomFact();
  }, []);

  // Loading screen: a fact is shown while the engine boots, then it fades out.
  useEffect(() => {
    if (splash !== 'on') return;
    setFact((f) => randomFact(f));
    const rot = setInterval(() => setFact((f) => randomFact(f)), 4500);
    const cap = setTimeout(() => setSplash('out'), SPLASH_MAX_MS);
    return () => {
      clearInterval(rot);
      clearTimeout(cap);
    };
  }, [splash]);
  useEffect(() => {
    if (splash !== 'out') return;
    const t = setTimeout(() => setSplash('off'), 400);
    return () => clearTimeout(t);
  }, [splash]);

  useEffect(() => {
    document.body.classList.toggle('care-bare', bare);
    if (bare) return;
    if (!window.__ss) {
      t0.current = Date.now();
      setSplash((s) => (s === 'off' ? 'on' : s));
    }
    installClaudeShim();
    let cancelled = false;
    const ready = () => {
      const wait = Math.max(0, SPLASH_MIN_MS - (Date.now() - t0.current));
      setTimeout(() => !cancelled && setSplash((s) => (s === 'on' ? 'out' : s)), wait);
    };
    if (window.__ss) ready();
    else
      import('@/lib/engine/engine.generated').then((m) => {
        if (cancelled || window.__ss) return;
        m.initEngine(window.__pendingView || 'home');
        ready();
      });
    return () => {
      cancelled = true;
    };
  }, [bare]);

  return (
    <>
      {splash !== 'off' && !bare && (
        <div className={`splash${splash === 'out' ? ' out' : ''}`} role="status" aria-live="polite" aria-busy={splash === 'on'} aria-label="Loading Sugar Sense">
          <div className="splash-in">
            <img src="/icon.svg" alt="" width={72} height={72} className="splash-logo" />
            <h1 className="splash-name">Sugar Sense</h1>
            <div className="splash-bar" aria-hidden="true"><i /></div>
            <p className="splash-fact" key={fact} suppressHydrationWarning>
              {fact && (
                <>
                  <b>Did you know?</b> {fact}
                </>
              )}
            </p>
          </div>
        </div>
      )}
      <LangChooser />
      {children}
      <main id="app" suppressHydrationWarning />
      <button className="fab" id="ill" type="button" aria-label="Feeling ill">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3L2 21h20L12 3zM12 10v5M12 18v.5" />
        </svg>
      </button>
      <button className="fab bot" id="bot" type="button" title="Daily check-in" aria-label="Daily check-in with Care Buddy. Answer simple questions by voice or tap.">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 8V4H8" />
          <rect width="16" height="12" x="4" y="8" rx="2" />
          <path d="M2 14h2M20 14h2M15 13v2M9 13v2" />
        </svg>
      </button>
      <BottomNav />
      <div className="bk" id="bk" />
      <div id="sheet" role="dialog" aria-modal="true" aria-label="Panel" />
      <div id="tw" />
      <CareSync />
    </>
  );
}
