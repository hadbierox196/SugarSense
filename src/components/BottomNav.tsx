'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/food', label: 'Food', icon: <path d="M6 3v8a2 2 0 002 2v8M10 3v8M6 7h4M17 3c-2 2-3 5-3 8h3v10" /> },
  { href: '/tests', label: 'Tests', icon: <path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3" /> },
  { href: '/', label: 'Home', icon: <path d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" /> },
  { href: '/analytics', label: 'Analytics', icon: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /> },
  {
    href: '/profile',
    label: 'Profile',
    icon: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
      </>
    ),
  },
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href} aria-current={path === t.href ? 'page' : undefined} prefetch>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block', margin: '0 auto 2px' }}>
            {t.icon}
          </svg>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
