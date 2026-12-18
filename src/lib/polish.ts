/**
 * Behaviour that CSS alone can't do. Works through DOM events and observers so it covers both the
 * React screens and the HTML the drawing engine writes into #app / #sheet.
 * installPolish() returns a cleanup function.
 */
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s);

const ICON = 'svg[stroke="currentColor"][viewBox="0 0 24 24"]';

export function installPolish(): () => void {
  const off: Array<() => void> = [];
  const on = <K extends keyof DocumentEventMap>(t: K, f: (e: DocumentEventMap[K]) => void, o?: AddEventListenerOptions | boolean) => {
    document.addEventListener(t, f as EventListener, o);
    off.push(() => document.removeEventListener(t, f as EventListener, o));
  };

  /* ---------- Origin: remember where the last tap landed ---------- */
  let tap = { x: innerWidth / 2, y: innerHeight };
  on('pointerdown', (e) => {
    tap = { x: e.clientX, y: e.clientY };
    const r = document.documentElement.style;
    r.setProperty('--ox', e.clientX + 'px');
    r.setProperty('--oy', e.clientY + 'px');
    const sheet = $('#sheet');
    if (sheet) { // sheet grows from the horizontal position of the tap
      const b = sheet.getBoundingClientRect();
      sheet.style.setProperty('--ox', Math.max(0, Math.min(b.width, e.clientX - b.left)) + 'px');
    }
  }, true);

  /* ---------- Squash & stretch on the icon of whatever was clicked ---------- */
  on('click', (e) => {
    if (reduced()) return;
    const btn = (e.target as HTMLElement).closest?.('button, a, .tap, [role="button"]');
    const icon = btn?.querySelector<SVGElement>(ICON);
    if (!icon) return;
    icon.classList.add('ss-pivot');
    icon.animate(
      [
        { transform: 'scale(1,1)' },
        { transform: 'scale(1.28,0.72)', offset: 0.2 },  // squash
        { transform: 'scale(0.84,1.22)', offset: 0.45 }, // stretch
        { transform: 'scale(1.07,0.95)', offset: 0.7 },
        { transform: 'scale(1,1)' },
      ],
      { duration: 460, easing: 'cubic-bezier(.3,.7,.4,1)' }
    );
  });

  /* ---------- Stagger on view change, sheet open, menu open ---------- */
  let lastPath = '';
  const stagger = (parent: Element | null) => {
    if (!parent || reduced()) return;
    let i = 0;
    for (const el of Array.from(parent.children)) {
      if (!(el instanceof HTMLElement) || el.id === 'ill') continue;
      el.classList.remove('stag');
      void el.offsetWidth; // restart the animation
      el.style.setProperty('--i', String(Math.min(i++, 9)));
      el.classList.add('stag');
    }
  };

  /* ---------- Icon weight follows text weight + blur on icon swap ---------- */
  const syncWeight = (root: ParentNode) => {
    root.querySelectorAll<SVGElement>(ICON).forEach((svg) => {
      const p = svg.parentElement;
      if (!p) return;
      const w = parseInt(getComputedStyle(p).fontWeight, 10);
      if (w) svg.style.setProperty('--w', String(w));
    });
  };

  let raf = 0;
  const mo = new MutationObserver((records) => {
    for (const r of records) {
      // an icon replaced inside a button that stayed in place -> blur it in
      if (r.removedNodes.length && r.addedNodes.length && !reduced()) {
        const hadIcon = Array.from(r.removedNodes).some((n) => n instanceof Element && (n.matches?.(ICON) || n.querySelector?.(ICON)));
        if (hadIcon && (r.target as Element).closest?.('button, a')) {
          r.addedNodes.forEach((n) => {
            if (n instanceof Element) (n.matches(ICON) ? n : n.querySelector(ICON))?.classList.add('swap-in');
          });
        }
      }
    }
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      syncWeight(document.body);
      if (location.pathname !== lastPath && $('#app')?.children.length) {
        lastPath = location.pathname;
        stagger($('#app'));
        stagger($('.cc'));
      }
    });
  });
  mo.observe(document.body, { childList: true, subtree: true });
  off.push(() => mo.disconnect());

  /* ---------- Swipe left/right to move between the main screens ---------- */
  const TABS = ['/food', '/tests', '/', '/analytics', '/profile']; // same order as the bottom bar
  const blocked = () =>
    document.body.classList.contains('care-bare') ||
    !!document.querySelector('#sheet.on, #cb.on, #tfs.on, #cmdk, #tour, .splash');
  const scrollsX = (el: Element | null) => {
    for (let n: Element | null = el; n && n !== document.body; n = n.parentElement) {
      if (n.matches('input, textarea, select, canvas, [data-noswipe], .slides, #ch')) return true;
      const o = getComputedStyle(n).overflowX;
      if ((o === 'auto' || o === 'scroll') && n.scrollWidth > n.clientWidth + 1) return true;
    }
    return false;
  };
  let sw: { x: number; y: number; t: number; live: boolean } | null = null;
  const appEl = () => $('#app');
  const springBack = () => {
    const a = appEl();
    if (!a) return;
    a.style.transition = 'transform 480ms cubic-bezier(.34,1.56,.64,1)';
    a.style.transform = '';
    setTimeout(() => { a.style.transition = ''; }, 500);
  };
  on('touchstart', (e) => {
    sw = null;
    if (e.touches.length !== 1 || blocked()) return;
    const t = e.touches[0];
    if (t.clientX < 24 || t.clientX > innerWidth - 24) return; // leave the system back gesture alone
    if (scrollsX(e.target as Element)) return;
    sw = { x: t.clientX, y: t.clientY, t: performance.now(), live: false };
  }, { passive: true });
  on('touchmove', (e) => {
    if (!sw) return;
    const t = e.touches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y;
    if (!sw.live) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; } // it is a scroll
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      sw.live = true;
    }
    const i = TABS.indexOf(location.pathname), has = TABS[i + (dx < 0 ? 1 : -1)] !== undefined;
    const a = appEl();
    if (a && !reduced()) {
      a.style.transition = 'none';
      // follow the finger a little; at the first/last screen it stretches like rubber and pulls back
      a.style.transform = `translateX(${has ? dx * 0.3 : (dx < 0 ? -1 : 1) * rubberX(Math.abs(dx))}px)`;
    }
  }, { passive: true });
  const rubberX = (d: number) => (1 - 1 / ((d * 0.5) / 120 + 1)) * 120;
  const endSwipe = (e: TouchEvent) => {
    if (!sw) return;
    const s = sw; sw = null;
    const a = appEl();
    if (!s.live) return;
    const t = e.changedTouches[0], dx = t.clientX - s.x, v = Math.abs(dx) / Math.max(1, performance.now() - s.t);
    const i = TABS.indexOf(location.pathname), j = i + (dx < 0 ? 1 : -1);
    if (i >= 0 && TABS[j] && (Math.abs(dx) > 70 || v > 0.5)) {
      if (a) { a.style.transition = 'none'; a.style.transform = ''; }
      document.documentElement.dataset.dir = dx < 0 ? 'next' : 'prev';
      (window as any).__ssNav?.(TABS[j]);
      setTimeout(() => { delete document.documentElement.dataset.dir; }, 800);
    } else springBack();
  };
  on('touchend', endSwipe, { passive: true });
  on('touchcancel', () => { if (sw?.live) springBack(); sw = null; }, { passive: true });

  /* ---------- Blurry placeholder: sharpen once an image has loaded ---------- */
  on('load', (e) => {
    const t = e.target;
    if (t instanceof HTMLImageElement && t.hasAttribute('data-blur')) t.classList.add('loaded');
  }, true);

  /* ---------- Bottom sheet: swipe to dismiss, rubber band, interruptible, predictive back ---------- */
  const sheet = $('#sheet');
  const backdrop = $('#bk');
  if (sheet && backdrop) {
    let drag: { y0: number; start: number; last: number; t: number; v: number; active: boolean; id: number } | null = null;
    let pushed = false;
    const SPRING = 'transform 520ms cubic-bezier(.34,1.56,.64,1)';
    const clearInline = () => { sheet.style.transform = ''; sheet.style.transition = ''; };
    const rubber = (d: number, dim = 260) => (1 - 1 / ((d * 0.55) / dim + 1)) * dim; // diminishing pull

    const currentY = () => new DOMMatrix(getComputedStyle(sheet).transform).m42; // lets a drag catch a moving sheet

    sheet.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('input, select, textarea')) return;
      const start = currentY();
      drag = { y0: e.clientY, start, last: e.clientY, t: performance.now(), v: 0, active: false, id: e.pointerId };
      if (start > 1 || start < -1) { // grabbed mid-animation
        sheet.style.transition = 'none';
        sheet.style.transform = `translateY(${start}px)`;
        drag.active = true;
        sheet.setPointerCapture(e.pointerId);
      }
    });
    sheet.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dy = e.clientY - drag.y0;
      if (!drag.active) {
        const atTop = sheet.scrollTop <= 0;
        const fromHandle = e.clientY - sheet.getBoundingClientRect().top < 36;
        if (Math.abs(dy) < 8 || !(atTop || fromHandle) || (dy < 0 && !fromHandle && !atTop)) return;
        drag.active = true;
        sheet.setPointerCapture(e.pointerId);
        sheet.style.transition = 'none';
      }
      const raw = drag.start + dy;
      const y = raw >= 0 ? raw : -rubber(-raw); // pulled up past the top: stretches like rubber
      sheet.style.transform = `translateY(${y}px) scaleY(${raw < 0 ? 1 + Math.min(-y, 60) / 900 : 1})`;
      const now = performance.now();
      drag.v = (e.clientY - drag.last) / Math.max(1, now - drag.t);
      drag.last = e.clientY; drag.t = now;
    });
    const release = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null;
      if (!d.active) return;
      const y = currentY();
      if (y > 110 || d.v > 0.6) { // dismiss: fling away, then let the engine close its state
        sheet.style.transition = 'transform 260ms cubic-bezier(.5,0,.9,.4)';
        sheet.style.transform = 'translateY(105%)';
        backdrop.click();
      } else { // snap back with a spring
        sheet.style.transition = SPRING;
        sheet.style.transform = 'none';
        setTimeout(clearInline, 540);
      }
    };
    sheet.addEventListener('pointerup', release);
    sheet.addEventListener('pointercancel', release);

    // Whenever the engine toggles the sheet, drop inline overrides so CSS transitions take over from the current position.
    const so = new MutationObserver(() => {
      const open = sheet.classList.contains('on');
      if (open) {
        sheet.style.transition = SPRING;
        sheet.style.transform = 'none';
        setTimeout(clearInline, 540);
        stagger(sheet);
        if (!pushed) { history.pushState({ ...history.state, ssSheet: 1 }, '', location.href); pushed = true; }
      } else {
        if (pushed) { pushed = false; if (history.state?.ssSheet) history.back(); }
        setTimeout(() => { if (!sheet.classList.contains('on')) clearInline(); }, 320);
      }
    });
    so.observe(sheet, { attributes: true, attributeFilter: ['class'] });
    off.push(() => so.disconnect());

    // Back (button, swipe, or Android's predictive-back gesture) closes the sheet instead of leaving the page.
    const pop = () => {
      if (pushed && sheet.classList.contains('on')) { pushed = false; backdrop.click(); }
    };
    addEventListener('popstate', pop);
    off.push(() => removeEventListener('popstate', pop));
  }

  /* ---------- Command menu: ⌘K / Ctrl+K / "/" or long-press the bottom bar ---------- */
  type Cmd = { t: string; icon: string; run: () => void; k?: string; hint?: string };
  const nav = (href: string) => () => (window as any).__ssNav?.(href);
  const click = (sel: string) => () => $(sel)?.click();
  const COMMANDS: Cmd[] = [
    { t: 'Home', k: 'g h', icon: 'M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z', run: nav('/') },
    { t: 'Food', k: 'g f', icon: 'M6 3v8a2 2 0 002 2v8M10 3v8M6 7h4M17 3c-2 2-3 5-3 8h3v10', run: nav('/food') },
    { t: 'Tests', k: 'g t', icon: 'M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3', run: nav('/tests') },
    { t: 'Analytics', k: 'g a', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2', run: nav('/analytics') },
    { t: 'Profile', k: 'g p', icon: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6', run: nav('/profile') },
    { t: 'Care circle', icon: 'M16 20v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7z', run: nav('/care') },
    { t: 'I’m feeling ill', icon: 'M12 3L2 21h20L12 3zM12 10v5M12 18v.5', run: click('#ill') },
    { t: 'Daily check-in', icon: 'M12 8V4H8M6 8h12a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2v-6a2 2 0 012-2z', run: click('#bot') },
  ]; // 8 commands max: fewer choices, faster decisions (Hick's law)

  let menu: HTMLElement | null = null;
  const closeMenu = () => {
    if (!menu) return;
    const m = menu; menu = null;
    const box = m.querySelector('.cmdk-box');
    box?.classList.add('out');
    setTimeout(() => m.remove(), reduced() ? 0 : 200);
    document.body.style.overflow = '';
  };
  const openMenu = (x = innerWidth / 2, y = 80) => {
    if (menu) return closeMenu();
    menu = document.createElement('div');
    menu.id = 'cmdk'; menu.className = 'on';
    menu.innerHTML = `<div class="cmdk-bk"></div><div class="cmdk-box" role="dialog" aria-modal="true" aria-label="Command menu">
      <input role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-label="Jump to" placeholder="Jump to…" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="go">
      <ul class="cmdk-list" id="cmdk-list" role="listbox"></ul></div>`;
    document.body.appendChild(menu);
    const box = menu.querySelector<HTMLElement>('.cmdk-box')!;
    box.style.setProperty('--ox', x - box.getBoundingClientRect().left + 'px'); // grows from where you pressed
    box.style.setProperty('--oy', Math.max(0, y - box.getBoundingClientRect().top) + 'px');
    const input = menu.querySelector('input')!;
    const list = menu.querySelector<HTMLElement>('.cmdk-list')!;
    let sel = 0; let shown: Cmd[] = [];
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      shown = COMMANDS.filter((c) => c.t.toLowerCase().includes(q));
      sel = Math.min(sel, Math.max(0, shown.length - 1));
      list.innerHTML = shown.length
        ? shown.map((c, i) => `<li class="cmdk-item" role="option" id="cmd-${i}" aria-selected="${i === sel}" data-i="${i}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${c.icon}"/></svg>
            <span>${c.t}</span>${c.k ? `<kbd>${c.k}</kbd>` : ''}</li>`).join('')
        : '<li class="cmdk-empty" role="status">Nothing matches</li>';
      input.setAttribute('aria-activedescendant', shown.length ? `cmd-${sel}` : '');
      syncWeight(list);
      if (!list.dataset.s) { stagger(list); list.dataset.s = '1'; }
    };
    const run = (i: number) => { const c = shown[i]; closeMenu(); c && setTimeout(c.run, 60); };
    input.addEventListener('input', () => { sel = 0; draw(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); draw(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
      else if (e.key === 'Escape') closeMenu();
    });
    list.addEventListener('click', (e) => { const li = (e.target as HTMLElement).closest<HTMLElement>('.cmdk-item'); if (li) run(+li.dataset.i!); });
    menu.querySelector('.cmdk-bk')!.addEventListener('click', closeMenu);
    draw();
    input.focus();
  };

  on('keydown', (e) => {
    const typing = (e.target as HTMLElement)?.closest?.('input, textarea, select, [contenteditable]');
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); openMenu(); }
    else if (e.key === 'Escape' && menu) closeMenu();
  });
  // Phones have no keyboard: long-press the bottom bar.
  let lp = 0;
  on('pointerdown', (e) => {
    if (!(e.target as HTMLElement).closest('nav')) return;
    lp = window.setTimeout(() => openMenu(e.clientX, e.clientY), 550);
  });
  for (const t of ['pointerup', 'pointercancel', 'pointermove'] as const) on(t, () => clearTimeout(lp));
  off.push(() => { clearTimeout(lp); closeMenu(); });

  /* ---------- Dev only: warn when an interaction takes longer than 400 ms (Doherty threshold) ---------- */
  if (process.env.NODE_ENV !== 'production' && 'PerformanceObserver' in window) {
    try {
      const po = new PerformanceObserver((list) => {
        for (const en of list.getEntries()) {
          if (en.duration > 400) console.warn(`[doherty] "${en.name}" took ${Math.round(en.duration)} ms to paint (budget 400 ms)`);
        }
      });
      po.observe({ type: 'event', durationThreshold: 200, buffered: true } as PerformanceObserverInit);
      off.push(() => po.disconnect());
    } catch { /* unsupported */ }
  }

  syncWeight(document.body);
  return () => off.forEach((f) => f());
}
