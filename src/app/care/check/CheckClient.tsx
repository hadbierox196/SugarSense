'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onValue, ref, set, update } from 'firebase/database';
import { Ic } from '@/components/care/icons';
import { ensureUser, fb } from '@/lib/firebase/client';
import { firebaseConfig, missingFirebaseEnv } from '@/lib/firebase/config';
import { appOrigin, linkIsLocal, newToken } from '@/lib/care/api';
import { buildSnapshot, readState } from '@/lib/care/snapshot';
import { explainCareError } from '@/lib/care/errors';
import { withTimeout } from '@/lib/care/timeout';
import { DEFAULT_RULES, DEFAULT_SCOPE } from '@/lib/care/types';

type Step = { name: string; status: 'wait' | 'run' | 'ok' | 'warn' | 'fail'; detail: string; t0?: number };

const mask = (v: string) => (!v ? '(empty)' : v.length <= 10 ? v : `${v.slice(0, 6)}…${v.slice(-3)} (${v.length} chars)`);
const NAMES = [
  'Settings in this build',
  'Google sign-in service (direct)',
  'Database address (direct)',
  'Start Firebase',
  'Sign in (anonymous)',
  'Reach the database',
  'Create a test link',
  'Read it back',
  'Write a summary',
  'Write an alert',
  'Clean up',
];

export default function CheckClient() {
  const router = useRouter();
  const [steps, setSteps] = useState<Step[]>(NAMES.map((name) => ({ name, status: 'wait', detail: '' })));
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState<null | { ok: boolean; text: string }>(null);
  const [copied, setCopied] = useState(false);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [running]);

  const set1 = (i: number, p: Partial<Step>) => setSteps((s) => s.map((x, j) => (j === i ? { ...x, ...p } : x)));

  const run = async () => {
    setRunning(true);
    setDone(null);
    setCopied(false);
    setSteps(NAMES.map((name) => ({ name, status: 'wait', detail: '' })));
    let failed = '';
    const token = newToken();
    let uid = '';
    const wrote: string[] = [];

    const step = async (i: number, fn: () => Promise<string | { warn: string }>) => {
      if (failed) return;
      set1(i, { status: 'run', t0: Date.now(), detail: '' });
      try {
        const r = await fn();
        if (typeof r === 'string') set1(i, { status: 'ok', detail: r });
        else set1(i, { status: 'warn', detail: r.warn });
      } catch (e) {
        const code = String((e as { code?: unknown })?.code ?? '');
        const msg = e instanceof Error ? e.message : String(e);
        set1(i, { status: 'fail', detail: `${explainCareError(e, 'step')}\n\nRaw error: ${code ? code + ' · ' : ''}${msg}` });
        failed = NAMES[i];
      }
    };

    await step(0, async () => {
      const miss = missingFirebaseEnv();
      const c = firebaseConfig;
      const lines = [
        `API key: ${mask(c.apiKey)}`,
        `Auth domain: ${c.authDomain || '(empty)'}`,
        `Database URL: ${c.databaseURL || '(empty)'}`,
        `Project ID: ${c.projectId || '(empty)'}`,
        `App ID: ${mask(c.appId)}`,
        `This site: ${location.origin}`,
        `Link address used: ${appOrigin()}${linkIsLocal() ? '  (only works on this network)' : ''}`,
      ];
      if (miss.length) throw new Error(`Not configured. Missing in this build: ${miss.join(', ')}.\nAdd them in Vercel → Settings → Environment Variables, then REDEPLOY (they are baked in at build time; changing them does not affect an old deployment).\n\n${lines.join('\n')}`);
      const warns: string[] = [];
      if (!/^https:\/\/.+\.(firebaseio\.com|firebasedatabase\.app)\/?$/.test(c.databaseURL)) warns.push('Database URL does not look like https://<name>.firebaseio.com or https://<name>.<region>.firebasedatabase.app');
      if (c.databaseURL && c.projectId && !c.databaseURL.includes(c.projectId.replace(/-default-rtdb$/, ''))) warns.push('Database URL does not contain the project ID: make sure all keys are from the same Firebase project.');
      if (/\s|"|'/.test(c.apiKey + c.databaseURL + c.appId)) warns.push('A value contains a space or quote character. Re-paste it without quotes.');
      if (warns.length) return { warn: `${lines.join('\n')}\n\n⚠ ${warns.join('\n⚠ ')}` };
      return lines.join('\n');
    });

    let idToken = '';
    const direct = async (url: string, init?: RequestInit) => {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 10_000);
      try {
        return await fetch(url, { ...init, signal: ctl.signal });
      } catch (e) {
        const aborted = (e as Error)?.name === 'AbortError';
        throw new Error(aborted ? 'No answer within 10 seconds.' : 'The browser could not reach the server at all. Check the internet connection, VPN, ad-blocker or privacy extensions, and try another browser.');
      } finally {
        clearTimeout(t);
      }
    };

    await step(1, async () => {
      const r = await direct(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(firebaseConfig.apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnSecureToken: true }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        const m = String(j?.error?.message || `HTTP ${r.status}`);
        let why = '';
        if (/ADMIN_ONLY_OPERATION|OPERATION_NOT_ALLOWED/i.test(m)) why = 'Anonymous sign-in is OFF. Firebase console → Authentication → Sign-in method → Anonymous → Enable → Save.';
        else if (/CONFIGURATION_NOT_FOUND/i.test(m)) why = 'Authentication was never set up. Firebase console → Authentication → press “Get started”, then enable Anonymous.';
        else if (/API_KEY_INVALID|API key not valid|keyInvalid/i.test(m)) why = 'The API key is wrong. Copy it again from Firebase → Project settings → Your apps (Web app).';
        else if (/referer|referrer|blocked/i.test(m)) why = 'The API key has website restrictions that block this site. Google Cloud → APIs & Services → Credentials → open the key → add this site to allowed websites (or set “None”).';
        else if (/SERVICE_DISABLED|has not been used|accessNotConfigured|API_KEY_SERVICE_BLOCKED/i.test(m)) why = 'The key is not allowed to use the Identity Toolkit API. Google Cloud → Credentials → the key → API restrictions → allow “Identity Toolkit API”.';
        throw new Error(`${why ? why + '\n\n' : ''}Google said: ${m}`);
      }
      idToken = String(j.idToken || '');
      return 'Google accepted the key and anonymous sign-in is ON.';
    });

    await step(2, async () => {
      const base = firebaseConfig.databaseURL.replace(/\/+$/, '');
      const r = await direct(`${base}/shares/connection-check.json?auth=${encodeURIComponent(idToken)}`);
      const body = (await r.text().catch(() => '')).slice(0, 200);
      if (r.status === 401 || r.status === 403) throw new Error(`Permission denied. The database is reachable but its rules are not published (default rules lock everything). Run: firebase deploy --only database  — or paste database.rules.json into Firebase console → Realtime Database → Rules → Publish.\n\nServer said: ${body}`);
      if (r.status === 423 || /deactivated|disabled/i.test(body)) throw new Error(`This Firebase database has been DEACTIVATED, so nothing can be saved to it.\n\nFix: Firebase console → Build → Realtime Database. If it offers to reactivate or shows why it was disabled (billing, quota or a policy notice), resolve that. If you can't reactivate it, create a new project/database, copy its web-app keys and database URL into Vercel's NEXT_PUBLIC_FIREBASE_* variables, publish database.rules.json, enable Anonymous sign-in, and redeploy.\n\nServer said: ${body}`);
      if (r.status === 404) throw new Error(`Database not found at ${base}. Create it in Firebase console → Realtime Database → Create database, and copy the exact URL shown at the top into NEXT_PUBLIC_FIREBASE_DATABASE_URL.\n\nServer said: ${body}`);
      if (!r.ok) throw new Error(`HTTP ${r.status}. ${body}`);
      return 'Database found at that address, and the published rules let signed-in users in.';
    });

    await step(3, async () => {
      const { app } = fb();
      return `App started: ${app.name}`;
    });

    await step(4, async () => {
      const u = await withTimeout(ensureUser(), 'Firebase sign-in', 15_000);
      uid = u.uid;
      return `Signed in. User id ${u.uid.slice(0, 8)}…`;
    });

    await step(5, async () => {
      const { db } = fb();
      await new Promise<void>((res, rej) => {
        const t = setTimeout(() => {
          off();
          rej(new Error('Could not connect to the database within 10 seconds. The Database URL is probably wrong (check the region), or the database was never created.'));
        }, 10_000);
        const off = onValue(ref(db, '.info/connected'), (s) => {
          if (s.val() === true) {
            clearTimeout(t);
            off();
            res();
          }
        });
      });
      return 'Connected to the Realtime Database.';
    });

    await step(6, async () => {
      const { db } = fb();
      const meta = JSON.parse(JSON.stringify({
        owner: uid, label: 'Connection check', patient: 'Test', scope: DEFAULT_SCOPE, rules: DEFAULT_RULES,
        active: true, createdAt: Date.now(),
      }));
      await withTimeout(set(ref(db, `shares/${token}`), meta), 'the database to save the link (write)', 15_000);
      wrote.push(`shares/${token}`);
      await withTimeout(set(ref(db, `owners/${uid}/shares/${token}`), true), 'the database to save the owner list', 15_000);
      wrote.push(`owners/${uid}/shares/${token}`);
      return 'Link record saved. Your rules allow creating links.';
    });

    await step(7, async () => {
      const { db } = fb();
      const got = await withTimeout(new Promise<unknown>((res, rej) => onValue(ref(db, `shares/${token}`), (s) => res(s.val()), rej, { onlyOnce: true })), 'the database to read the link back', 15_000);
      if (!got) throw new Error('The record was saved but could not be read back.');
      return 'Read back OK.';
    });

    await step(8, async () => {
      const { db } = fb();
      const snap = buildSnapshot(readState() ?? {}, DEFAULT_SCOPE);
      await withTimeout(set(ref(db, `snapshots/${token}`), JSON.parse(JSON.stringify(snap))), 'the database to save the summary', 15_000);
      wrote.push(`snapshots/${token}`);
      return 'Summary saved. Family will be able to see it.';
    });

    await step(9, async () => {
      const { db } = fb();
      await withTimeout(set(ref(db, `alerts/${token}/check1`), { kind: 'low', level: 'attention', title: 'Test alert', body: 'Connection check', t: Date.now(), ack: false }), 'the database to save the alert', 15_000);
      wrote.push(`alerts/${token}`);
      return 'Alert saved.';
    });

    // Always try to clean up what we wrote, even after a failure.
    set1(10, { status: 'run' });
    try {
      if (wrote.length) {
        const { db } = fb();
        const nul: Record<string, null> = {
          [`shares/${token}`]: null, [`snapshots/${token}`]: null, [`alerts/${token}`]: null, [`viewers/${token}`]: null,
        };
        if (uid) nul[`owners/${uid}/shares/${token}`] = null;
        await withTimeout(update(ref(db), nul), 'the database to clean up', 10_000);
      }
      set1(10, { status: 'ok', detail: 'Test data removed.' });
    } catch (e) {
      set1(10, { status: 'warn', detail: `Could not remove the test link (${e instanceof Error ? e.message : e}). It is harmless; you can delete "Connection check" in Care circle.` });
    }

    setDone(
      failed
        ? { ok: false, text: `Stopped at “${failed}”. Fix that and run the check again.` }
        : { ok: true, text: 'Everything works from this browser. Creating and sharing links should work now. If family still can’t open a link, make sure it starts with your live website address.' }
    );
    setRunning(false);
  };

  const report = () =>
    steps.map((s) => `${s.status.toUpperCase()}  ${s.name}\n${s.detail}`).join('\n\n') + `\n\nBrowser: ${navigator.userAgent}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(report());
      setCopied(true);
    } catch {
      /* the text is selectable below */
    }
  };

  const icon = (s: Step['status']) => ({ wait: '○', run: '…', ok: '✓', warn: '▲', fail: '✕' })[s];
  const cls = (s: Step['status']) => ({ wait: 'na', run: 'na', ok: 'ok', warn: 'hi', fail: 'bad' })[s];

  return (
    <div className="cc">
      <div className="cc-bar">
        <button className="cc-back" onClick={() => router.push('/care')} aria-label="Back to Care circle"><Ic n="back" /></button>
        <span className="cc-brand">Sugar Sense</span>
      </div>
      <h1>Connection check</h1>
      <p className="cc-lead">Tests, step by step, everything needed to create and share a family link. It uses a temporary test link and removes it afterwards.</p>

      <button className="btn full" onClick={run} disabled={running}>{running ? 'Checking…' : steps.some((s) => s.status !== 'wait') ? 'Run again' : 'Run check'}</button>

      <div style={{ marginTop: 14, display: 'grid', gap: 10 }} aria-live="polite">
        {steps.map((s) => (
          <article key={s.name} className="cc-card">
            <div className="cc-row">
              <span className={`pill s-${cls(s.status)}`} aria-hidden="true">{icon(s.status)}</span>
              <div className="cc-grow"><b>{s.name}</b></div>
            </div>
            {s.status === 'run' && s.t0 && <small className="cc-mut">Waiting… {Math.max(0, Math.floor((now - s.t0) / 1000))}s</small>}
            {s.detail && <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', margin: '8px 0 0', font: '500 .8rem/1.45 Poppins,sans-serif', userSelect: 'text' }}>{s.detail}</pre>}
          </article>
        ))}
      </div>

      {done && (
        <div className={done.ok ? 'cc-note' : 'alert'} role="status" style={{ marginTop: 14 }}>
          <b>{done.text}</b>
        </div>
      )}
      {done && !done.ok && <button className="btn sec full" style={{ marginTop: 10 }} onClick={copy}>{copied ? 'Copied. Paste it to your developer' : 'Copy results'}</button>}
    </div>
  );
}
