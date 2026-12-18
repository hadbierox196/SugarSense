'use client';
import { useEffect, useRef, useState } from 'react';
import { Ic } from './icons';
import { createShare, getMe, linkFor, stopShare, updateShare, type MineItem } from '@/lib/care/api';
import { explainCareError } from '@/lib/care/errors';
import { DEFAULT_RULES, DEFAULT_SCOPE, type AlertRules, type Scope } from '@/lib/care/types';

type Mode = { kind: 'create' } | { kind: 'edit'; item: MineItem };

const explain = (e: unknown) => explainCareError(e, 'save');

/** Copies text; works on https, http and in-app browsers that block the clipboard API. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  try {
    const t = document.createElement('textarea');
    t.value = text;
    t.setAttribute('readonly', '');
    t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    document.body.appendChild(t);
    t.focus();
    t.select();
    t.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    t.remove();
    return ok;
  } catch {
    return false;
  }
}

export type SendResult = 'shared' | 'copied' | 'cancelled' | 'failed';

export async function sendLink(token: string, patient: string): Promise<SendResult> {
  const url = linkFor(token);
  const text = `${patient || 'I'} ${patient ? 'is' : 'am'} sharing Sugar Sense updates with you. Open the link to see medicines, meals and sugar, and get alerts if something is wrong.`;
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: 'Sugar Sense care circle', text, url });
      return 'shared';
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return 'cancelled'; // person closed the share sheet: not an error
      /* other errors (blocked, unsupported): fall back to copying */
    }
  }
  return (await copyText(url)) ? 'copied' : 'failed';
}

function Switch({ on, onChange, title, desc, id }: { on: boolean; onChange: (v: boolean) => void; title: string; desc: string; id: string }) {
  return (
    <div className="cc-sw-row">
      <div className="cc-grow">
        <b id={id}>{title}</b>
        <small className="cc-mut">{desc}</small>
      </div>
      <button type="button" role="switch" aria-checked={on} aria-labelledby={id} className="cc-sw" onClick={() => onChange(!on)}>
        <i />
      </button>
    </div>
  );
}

export default function ShareSheet({ mode, onClose, onDone }: { mode: Mode; onClose: () => void; onDone?: (token: string) => void }) {
  const edit = mode.kind === 'edit' ? mode.item : null;
  const m = edit?.meta;
  const me = typeof window !== 'undefined' ? getMe() : { name: '', phone: '' };

  const [label, setLabel] = useState(m?.label ?? '');
  const [patient, setPatient] = useState(m?.patient ?? me.name);
  const [phone, setPhone] = useState(m?.phone ?? me.phone);
  const [scope, setScope] = useState<Scope>(m?.scope ?? DEFAULT_SCOPE);
  const [rules, setRules] = useState<AlertRules>(m?.rules ?? DEFAULT_RULES);
  const [exp, setExp] = useState<'keep' | 7 | 30 | 0>(edit ? 'keep' : 30);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmStop, setConfirmStop] = useState(false);
  const first = useRef<HTMLInputElement>(null);

  useEffect(() => {
    first.current?.focus();
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', k);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const save = async () => {
    if (!label.trim()) return setErr('Add who this link is for, so you can tell your links apart.');
    if (!patient.trim()) return setErr('Add the name you want them to see.');
    if (!scope.meds && !scope.food && !scope.glucose) return setErr('Choose at least one thing to share.');
    setErr('');
    setBusy(true);
    try {
      if (edit) {
        await updateShare(edit.token, {
          label: label.trim(),
          patient: patient.trim(),
          phone: phone.trim() || undefined,
          scope,
          rules,
          ...(exp === 'keep' ? {} : { expiresAt: exp === 0 ? null : Date.now() + exp * 864e5 }),
        });
        onClose();
      } else {
        const token = await createShare({ label, patient, phone, scope, rules, expiresInDays: exp === 0 || exp === 'keep' ? null : exp });
        onDone?.(token);
      }
    } catch (e) {
      setErr(explain(e));
      setBusy(false);
    }
  };

  const stop = async () => {
    if (!edit) return;
    if (!confirmStop) return setConfirmStop(true);
    setBusy(true);
    try {
      await stopShare(edit.token);
      onClose();
    } catch (e) {
      setErr(explain(e));
      setBusy(false);
    }
  };

  const sc = (k: keyof Scope) => (v: boolean) => setScope((s) => ({ ...s, [k]: v }));
  const rl = (k: keyof AlertRules) => (v: boolean) => setRules((r) => ({ ...r, [k]: v }));

  return (
    <>
      <div className="cc-bk" onClick={onClose} />
      <div className="cc-sheet" role="dialog" aria-modal="true" aria-labelledby="ssh">
        <div className="cc-sheet-h">
          <h2 id="ssh">{edit ? 'Link settings' : 'New family link'}</h2>
          <button className="cc-x" onClick={onClose} aria-label="Close"><Ic n="x" /></button>
        </div>

        <label htmlFor="sl">Who is this link for?</label>
        <input id="sl" ref={first} value={label} maxLength={60} placeholder="Ammi, Bilal, Dr. Khan’s clinic" onChange={(e) => setLabel(e.target.value)} />

        <label htmlFor="sp">Your name, as they will see it</label>
        <input id="sp" value={patient} maxLength={60} autoComplete="given-name" onChange={(e) => setPatient(e.target.value)} />

        <label htmlFor="sh">Your phone number (optional)</label>
        <input id="sh" value={phone} type="tel" inputMode="tel" maxLength={30} placeholder="So they can call you from an alert" onChange={(e) => setPhone(e.target.value)} />

        <h3 className="cc-h3">What they can see</h3>
        <Switch id="s1" on={scope.meds} onChange={sc('meds')} title="Medicines" desc="Which doses you took, skipped or have not taken yet." />
        <Switch id="s2" on={scope.food} onChange={sc('food')} title="Food" desc="Meals you log and their estimated carbs." />
        <Switch id="s3" on={scope.glucose} onChange={sc('glucose')} title="Blood sugar" desc="Your readings and how many are in range." />

        <h3 className="cc-h3">Tell them when</h3>
        <Switch id="r1" on={rules.glucose} onChange={rl('glucose')} title="Sugar is too low or too high" desc="Below 70 or above 250 mg/dL. Sent even if you hide blood sugar above." />
        <Switch id="r2" on={rules.meds} onChange={rl('meds')} title="A dose is skipped or late" desc="Late means 90 minutes past the reminder time." />
        <Switch id="r3" on={rules.ill} onChange={rl('ill')} title="You use the Feeling ill check" desc="Only when the result says to book a visit or see a doctor." />
        <Switch id="r4" on={rules.quiet} onChange={rl('quiet')} title="Nothing is logged for 24 hours" desc="A gentle check that you are okay." />

        <h3 className="cc-h3">How long</h3>
        <div className="cc-seg" role="group" aria-label="Link duration">
          {([...(edit ? [['keep', 'Keep']] : []), [7, '7 days'], [30, '30 days'], [0, 'No end']] as [typeof exp, string][]).map(([v, l]) => (
            <button key={String(v)} className="chip" aria-pressed={exp === v} onClick={() => setExp(v)}>{l}</button>
          ))}
        </div>

        <p className="cc-note"><Ic n="shield" size={16} /> Anyone with the link can see what you choose here. Only share it with people you trust. You can pause or stop it at any time.</p>

        <div className="err" role="alert">{err}{err && !/Add who|Add the name|Choose at least/.test(err) && <> <a href="/care/check" style={{ textDecoration: 'underline', color: 'inherit' }}>Run connection check</a></>}</div>
        <button className="btn full" onClick={save} disabled={busy}>{busy ? 'Saving…' : edit ? 'Save changes' : 'Create link'}</button>
        {edit && (
          <button className="btn sec full danger" style={{ marginTop: 10 }} onClick={stop} disabled={busy}>
            {confirmStop ? 'Tap again to delete this link for good' : 'Stop sharing and delete link'}
          </button>
        )}
      </div>
    </>
  );
}
