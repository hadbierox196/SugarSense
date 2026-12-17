'use client';
import { useEffect } from 'react';

export type ViewName = 'home' | 'food' | 'tests' | 'stats' | 'me';

/**
 * Each tab route renders <TabView view="..."/>. It tells the engine which screen to draw.
 * The engine may not be loaded yet on first paint, so the view is also stored for init.
 */
export default function TabView({ view }: { view: ViewName }) {
  useEffect(() => {
    window.__pendingView = view;
    window.__ss?.setView(view);
  }, [view]);
  return null;
}
