/**
 * Runtime translator for the screens that are drawn as English strings (the imperative engine and the React pages).
 *
 * It walks text nodes and a few attributes and swaps in the Urdu text from a dictionary (exact match first, then
 * pattern rules for strings with numbers or names in them). Anything it does not know stays in English, so a missing
 * entry can never break a screen.
 *
 * Things it deliberately leaves alone:
 *   - [translate="no"] subtrees (the Care Buddy is natively bilingual; the doctor slip is a document for a clinician)
 *   - input values, textareas, scripts and styles
 * <option> elements without a value get their English text saved as the value first, because the engine stores
 * what the select reports and compares it with English strings.
 */
export type Rule = [RegExp, (m: RegExpMatchArray, tr: (s: string) => string) => string];

const ATTRS = ['aria-label', 'placeholder', 'title', 'alt'] as const;
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'NOSCRIPT', 'CODE', 'KBD', 'PRE']);
const HAS_LATIN = /[A-Za-z]{2}/;

export type Translator = {
  tr: (s: string) => string;
  install: (root?: Element) => () => void;
};

export function createTranslator(dict: Record<string, string>, rules: Rule[]): Translator {
  const cache = new Map<string, string | null>(); // null = known miss
  const norm = (s: string) => s.replace(/\s+/g, ' ').trim();
  // In a right-to-left line, "125 mg/dL" would otherwise be shown as "mg/dL 125". Isolate number+unit so it reads left to right.
  const UNIT = /\d[\d.,/–-]*\s?(?:mg\/dL|mmol\/L|mmHg|mg|kg|cm|ml|g)(?![A-Za-z])/g;
  const iso = (s: string) => s.replace(UNIT, (x) => '\u2066' + x + '\u2069');

  /** Translate one piece of text. Returns the input unchanged when nothing matches. */
  const core = (raw: string, depth = 0): string => {
    const s = norm(raw);
    if (!s || !HAS_LATIN.test(s) || depth > 4) return raw;
    const hit = cache.get(s);
    if (hit !== undefined) return hit === null ? raw : hit;
    let out: string | undefined = dict[s];
    const sub = (x: string) => core(x, depth + 1);
    if (out === undefined) {
      for (const [re, fn] of rules) {
        const m = s.match(re);
        if (m) {
          out = fn(m, sub);
          break;
        }
      }
    }
    if (out === undefined && /\s[·|]\s/.test(s)) {
      // "Fasting · 8:00 AM", "Low · 5 min ago": translate each part on its own
      const parts = s.split(/(\s[·|]\s)/);
      const t = parts.map((p, i) => (i % 2 ? p : sub(p)));
      if (t.join('') !== s) out = t.join('');
    }
    if (out === undefined) {
      // same sentence with different end punctuation: "Saved." / "Saved"
      const m = s.match(/^(.*?)([.?!:…]+)$/);
      if (m && m[1]) {
        const base = dict[m[1]] ?? dict[m[1] + '.'];
        if (base !== undefined) out = base.replace(/[.۔؟?!]+$/, '') + (m[2][0] === '?' ? '؟' : m[2][0] === '.' ? '۔' : m[2]);
      }
    }
    if (out !== undefined && depth === 0) out = iso(out);
    if (cache.size > 6000) cache.clear();
    cache.set(s, out === undefined ? null : out);
    return out === undefined ? raw : out;
  };

  /** Keep the leading/trailing spacing of the original text node. */
  const text = (raw: string) => {
    const t = core(raw);
    if (t === raw) return raw;
    const lead = raw.match(/^\s*/)![0];
    const trail = raw.match(/\s*$/)![0];
    return lead + t + trail;
  };

  const tr = (s: string) => core(s);

  const skipEl = (el: Element | null) => !!el && !!el.closest('[translate="no"],#cb,#slp');

  function doAttrs(el: Element) {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v && HAS_LATIN.test(v)) {
        const t = core(v);
        if (t !== v) el.setAttribute(a, t);
      }
    }
  }

  function doNode(n: Node) {
    if (n.nodeType === 3) {
      const v = n.nodeValue || '';
      if (HAS_LATIN.test(v)) {
        const t = text(v);
        if (t !== v) n.nodeValue = t;
      }
      return;
    }
    if (n.nodeType !== 1) return;
    const el = n as Element;
    if (SKIP_TAGS.has(el.tagName) || el.getAttribute('translate') === 'no' || el.id === 'slp' || el.id === 'cb') return;
    if (el.tagName === 'OPTION' && !el.hasAttribute('value')) (el as HTMLOptionElement).setAttribute('value', el.textContent || '');
    doAttrs(el);
    for (let c = el.firstChild; c; c = c.nextSibling) doNode(c);
  }

  function install(root: Element = document.body) {
    let queued = false;
    const pending = new Set<Node>();
    const flush = () => {
      queued = false;
      pending.forEach((n) => {
        if (!n.isConnected) return;
        const host = n.nodeType === 1 ? (n as Element) : n.parentElement;
        if (skipEl(host)) return;
        doNode(n);
      });
      pending.clear();
      if (document.title && HAS_LATIN.test(document.title)) {
        const t = core(document.title);
        if (t !== document.title) document.title = t;
      }
    };
    const queue = (n: Node) => {
      pending.add(n);
      if (!queued) {
        queued = true;
        // microtask: runs before the next paint, so English never flashes after a re-render
        queueMicrotask(flush);
      }
    };
    const mo = new MutationObserver((recs) => {
      for (const r of recs) {
        if (r.type === 'childList') r.addedNodes.forEach(queue);
        else if (r.type === 'characterData') queue(r.target);
        else if (r.type === 'attributes') queue(r.target);
      }
    });
    const start = () => {
      mo.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });
      const t = document.querySelector('head > title');
      t && mo.observe(t, { childList: true, characterData: true, subtree: true });
    };
    doNode(root);
    flush();
    start();
    return () => mo.disconnect();
  }

  return { tr, install };
}
