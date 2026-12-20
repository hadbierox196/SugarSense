/**
 * Language state. English is the default; Urdu (اردو) is right-to-left.
 *
 * The choice lives in localStorage and is applied when the page loads. Changing it reloads the page, which
 * keeps every screen, chart and cached string consistent without having to repaint each one by hand.
 * The Care Buddy bot has its own optional override (BOT_LANG_KEY) so a caregiver can set the app up in one
 * language while the person using the bot speaks the other.
 */
export type Lang = 'en' | 'ur';

export const LANG_KEY = 'ss.lang';
export const BOT_LANG_KEY = 'ss.lang.bot';

export const isLang = (v: unknown): v is Lang => v === 'en' || v === 'ur';
export const dirOf = (l: Lang): 'ltr' | 'rtl' => (l === 'ur' ? 'rtl' : 'ltr');

/** The saved language, or null if the person has never chosen one. */
export function savedLang(): Lang | null {
  if (typeof window === 'undefined') return null;
  try {
    const v = localStorage.getItem(LANG_KEY);
    return isLang(v) ? v : null;
  } catch {
    return null;
  }
}

export const getLang = (): Lang => savedLang() ?? 'en';

/** What the phone itself is set to, used only to pre-select a button on the first-run chooser. */
export function deviceLang(): Lang {
  if (typeof navigator === 'undefined') return 'en';
  const list = navigator.languages?.length ? navigator.languages : [navigator.language];
  return list.some((l) => /^ur\b/i.test(l || '')) ? 'ur' : 'en';
}

/** Set <html lang dir> so layout, fonts, form controls and screen readers all follow the language. */
export function applyDocLang(l: Lang) {
  const h = document.documentElement;
  h.lang = l;
  h.dir = dirOf(l);
  h.dataset.lang = l;
}

/** Save the choice and reload so the whole app starts again in that language. */
export function setLang(l: Lang) {
  try {
    localStorage.setItem(LANG_KEY, l);
  } catch {
    /* private mode: the choice just will not stick */
  }
  location.reload();
}
