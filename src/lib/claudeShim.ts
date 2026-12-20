/**
 * The engine was written against a tiny `claude.use('sample' | 'downloads')` API.
 * This shim backs it with real browser/server behaviour:
 *  - downloads -> Blob + <a download>
 *  - sample    -> POST /api/ai   (server holds the OpenRouter key)
 *  - meal      -> POST /api/meal (OpenRouter, JSON schema, pre-embedded dishes)
 */
const CONSENT_KEY = 'ss.ai.consent';
const currentLang = () => {
  try {
    return localStorage.getItem('ss.lang') === 'ur' ? 'ur' : 'en';
  } catch {
    return 'en';
  }
};

function toDataUrl(b: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(new Error('read failed'));
    r.readAsDataURL(b);
  });
}

class AiError extends Error {
  code: string;
  detail: string;
  constructor(code: string, detail = '') {
    super(code);
    this.code = code;
    this.detail = detail;
  }
}

async function ensureConsent() {
  if (localStorage.getItem(CONSENT_KEY) !== '1') {
    const ok = window.confirm(
      currentLang() === 'ur'
        ? 'یہ سہولت آپ کی درج کردہ معلومات (اور آپ کی منتخب کردہ تصویر) تخمینہ تیار کرنے کے لیے ایک اے آئی سروس کو بھیجتی ہے۔ کیا آپ جاری رکھنا چاہتے ہیں؟'
        : 'This feature sends the details you entered (and any photo you choose) to an AI service to prepare an estimate. Continue?'
    );
    if (!ok) throw new AiError('not_granted');
    localStorage.setItem(CONSENT_KEY, '1');
  }
}

export function installClaudeShim() {
  if (typeof window === 'undefined' || window.claude) return;
  window.claude = {
    use: async (name: string) => {
      if (name === 'downloads') {
        return {
          save: async ({ filename, data }: { filename: string; data: string | Blob }) => {
            const blob = data instanceof Blob ? data : new Blob([data], { type: 'text/html;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 2000);
          },
        };
      }
      if (name === 'sample') {
        return {
          limits: async () => ({ images: true }),
          json: async (prompt: string, opts?: { images?: Blob[]; lang?: string }) => {
            await ensureConsent();
            const images = opts?.images ? await Promise.all(opts.images.map(toDataUrl)) : [];
            const res = await fetch('/api/ai', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ prompt, images, lang: opts?.lang === 'en' || opts?.lang === 'ur' ? opts.lang : currentLang() }),
            });
            if (!res.ok) {
              const d = String((await res.json().catch(() => ({}))).detail || '');
              if (res.status === 503) throw new AiError('not_configured', d);
              if (res.status === 402) throw new AiError('limit', d);
              if (res.status === 429) throw new AiError('rate_limited', d);
              throw new AiError('failed', d);
            }
            const j = await res.json();
            return j.json;
          },
        };
      }
      if (name === 'meal') {
        return {
          estimate: async (payload: Record<string, unknown>) => {
            await ensureConsent();
            const res = await fetch('/api/meal', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ lang: currentLang(), ...payload }),
              signal: AbortSignal.timeout(55_000),
            });
            if (!res.ok) {
              const d = String((await res.json().catch(() => ({}))).detail || '');
              if (res.status === 503) throw new AiError('not_configured', d);
              if (res.status === 402) throw new AiError('limit', d);
              if (res.status === 429) throw new AiError('rate_limited', d);
              throw new AiError('failed', d);
            }
            const j = await res.json();
            return j.json;
          },
        };
      }
      return null;
    },
  };
}
