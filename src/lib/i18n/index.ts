import { applyDocLang, getLang, setLang } from './lang';

/**
 * Starts the language layer for this page load: sets <html lang dir>, exposes the language switch to the engine,
 * and (only for Urdu) loads the dictionary and starts translating. English users never download the dictionary.
 * Returns a cleanup function.
 */
export async function startI18n(): Promise<() => void> {
  const l = getLang();
  applyDocLang(l);
  window.__ssSetLang = (v) => setLang(v);
  if (l !== 'ur') return () => {};
  const [{ createTranslator }, { UR_DICT, UR_RULES }] = await Promise.all([import('./translator'), import('./ur-dict')]);
  const t = createTranslator(UR_DICT, UR_RULES);
  window.__ssTr = t.tr;
  return t.install(document.body);
}
