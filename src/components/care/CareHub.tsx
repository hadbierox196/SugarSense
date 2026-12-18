'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Ic } from './icons';
import ShareSheet, { copyText, sendLink } from './ShareSheet';
import { explainCareError } from '@/lib/care/errors';
import { follow, getFollowing, getMineSwr, linkFor, linkIsLocal, parseToken, subscribeMine, updateShare, type Following, type MineItem } from '@/lib/care/api';
import { ago, inDays } from '@/lib/care/format';

function Hint() {
  return (
    <svg viewBox="0 0 220 150" className="cc-art" role="img" aria-label="You at the centre of a circle of family members">
      <circle cx="110" cy="75" r="56" fill="none" stroke="var(--sec)" strokeOpacity=".35" strokeWidth="2" strokeDasharray="3 7" />
      <circle cx="110" cy="75" r="30" fill="var(--pri)" />
      <text x="110" y="80" textAnchor="middle" style={{ fill: 'var(--onpri)', fontSize: 13, fontWeight: 600 }}>You</text>
      {[[110, 19], [166, 75], [54, 75], [150, 115]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="14" fill="var(--card)" stroke="var(--sec)" strokeWidth="2" />
          <circle cx={x} cy={y - 3} r="4" fill="var(--sec)" />
          <path d={`M${x - 7} ${y + 8}a7 6 0 0114 0`} fill="var(--sec)" />
        </g>
      ))}
    </svg>
  );
}

const sharing = (i: MineItem) => {
  const s = i.meta?.scope;
  const parts = [s?.meds && 'medicines', s?.food && 'food', s?.glucose && 'blood sugar'].filter(Boolean) as string[];
  return parts.length ? parts.join(', ') : 'nothing';
};

export default function CareHub() {
  const router = useRouter();
  const [items, setItems] = useState<MineItem[] | null>(null);
  const [error, setError] = useState('');
  const [sheet, setSheet] = useState<null | { kind: 'create' } | { kind: 'edit'; item: MineItem }>(null);
  const [created, setCreated] = useState<{ token: string; patient: string } | null>(null);
  const [follows, setFollows] = useState<Following[]>([]);
  const [paste, setPaste] = useState('');
  const [pasteErr, setPasteErr] = useState('');
  const [msg, setMsg] = useState('');
  const [manual, setManual] = useState(''); // link shown for hand-copying when the browser blocks sharing and copying
  const [local, setLocal] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  // Optimistic: a Pause/Resume tap flips the UI at once; the live feed confirms it, a failure rolls it back.
  const [pending, setPending] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setFollows(getFollowing());
    setLocal(linkIsLocal());
    const stale = getMineSwr(); // stale-while-revalidate: show last known list immediately
    if (stale?.length) setItems((cur) => cur ?? stale);
    // "Share link" in Profile opens this page with the new-link form ready.
    if (new URLSearchParams(window.location.search).get('new')) {
      setSheet({ kind: 'create' });
      window.history.replaceState(null, '', '/care');
    }
    const t = setInterval(() => setNow(Date.now()), 30_000);
    // If the sharing service never answers, stop the skeleton and say so (Create still works and reports its own error).
    const slow = setTimeout(() => {
      setItems((cur) => {
        if (cur === null) setError(explainCareError(new Error('care/timeout'), 'load'));
        return cur ?? [];
      });
    }, 8000);
    const off = subscribeMine((list) => {
      clearTimeout(slow);
      setItems(list);
      setPending((p) => {
        const n = { ...p };
        for (const it of list) if (it.token in n && it.meta?.active === n[it.token]) delete n[it.token];
        return n;
      });
    }, (e) => {
      clearTimeout(slow);
      setError(explainCareError(e, 'load'));
      setItems([]);
    });
    return () => {
      clearInterval(t);
      clearTimeout(slow);
      off();
    };
  }, []);

  useEffect(() => {
    const off = () => setMsg('');
    window.addEventListener('ss:toast-dismiss', off);
    return () => window.removeEventListener('ss:toast-dismiss', off);
  }, []);

  const flash = (t: string) => {
    setMsg(t);
    setTimeout(() => setMsg(''), 3000);
  };
  const send = async (token: string, patient: string) => {
    const r = await sendLink(token, patient);
    if (r === 'copied') flash('Link copied');
    if (r === 'failed') setManual(linkFor(token));
  };
  const copy = async (token: string) => {
    if (await copyText(linkFor(token))) flash('Link copied');
    else setManual(linkFor(token));
  };
  const openLink = () => {
    const t = parseToken(paste);
    if (!t) return setPasteErr('That doesn’t look like a Sugar Sense link.');
    follow(t, '');
    router.push(`/care/${t}`);
  };

  return (
    <div className="cc">
      <div className="cc-bar">
        <button className="cc-back" onClick={() => router.push('/profile')} aria-label="Back to profile"><Ic n="back" /></button>
        <span className="cc-brand">Sugar Sense</span>
      </div>

      <h1>Care circle</h1>
      <p className="cc-lead">Let the people who look out for you see your day, and tell them if something looks wrong.</p>

      {error && <div className="alert" role="alert"><b>{error}</b> <Link href="/care/check" style={{ textDecoration: 'underline' }}>Run connection check</Link></div>}
      {local && (
        <div className="alert" role="note"><b>Links made now only open on this device or network.</b> To send them to family, open the app from your live website address, or set NEXT_PUBLIC_APP_URL to it.</div>
      )}

      {items === null ? (
        <div className="cc-skel" style={{ height: 150 }} aria-busy="true" />
      ) : items.length === 0 ? (
        <section className="cc-empty-card">
          <Hint />
          <ul className="cc-points">
            <li><Ic n="eye" size={18} /><span><b>They see</b> which medicines you took, what you ate and your sugar readings. You choose which.</span></li>
            <li><Ic n="bell" size={18} /><span><b>They are told</b> if your sugar is low or high, a dose is skipped, or you feel unwell.</span></li>
            <li><Ic n="shield" size={18} /><span><b>You are in charge.</b> Pause or stop sharing whenever you like.</span></li>
          </ul>
          <button className="btn full" onClick={() => setSheet({ kind: 'create' })}>Create a family link</button>
        </section>
      ) : (
        <>
          <div className="cc-sec-h">
            <h2>Shared by you</h2>
            <button className="btn" onClick={() => setSheet({ kind: 'create' })}><Ic n="plus" size={18} /> New link</button>
          </div>
          {items.map((it) => {
            const m = it.meta;
            if (!m) return <div key={it.token} className="cc-skel" style={{ height: 120 }} />;
            const expired = !!m.expiresAt && m.expiresAt < now;
            const isActive = it.token in pending ? pending[it.token] : m.active;
            const state = expired ? { t: 'Expired', c: 'na', k: '○' } : isActive ? { t: 'Live', c: 'ok', k: '●' } : { t: 'Paused', c: 'hi', k: '‖' };
            const v = Object.values(it.viewers || {}).sort((a, b) => b.lastSeen - a.lastSeen);
            return (
              <article key={it.token} className="cc-card">
                <div className="cc-row">
                  <span className="cc-ic"><Ic n="users" size={18} /></span>
                  <div className="cc-grow">
                    <h3>For {m.label}</h3>
                    <small className="cc-mut">Sharing {sharing(it)}{m.expiresAt && !expired ? `, ends ${inDays(m.expiresAt, now)}` : ''}</small>
                  </div>
                  <span className={`pill s-${state.c}`}><span aria-hidden="true">{state.k}</span>{state.t}</span>
                </div>
                <p className="cc-meta">
                  {v.length ? <>Seen by <b>{v.map((x) => x.name).join(', ')}</b>, last {ago(v[0].lastSeen, now)}</> : 'Not opened yet. Send them the link.'}
                </p>
                {it.lastAlert && (
                  <p className="cc-meta">
                    Last alert: <b>{it.lastAlert.title}</b>, {ago(it.lastAlert.t, now)}
                    {it.lastAlert.ack ? <span className="s-ok"> · seen by {it.lastAlert.ackBy}</span> : ''}
                  </p>
                )}
                <div className="cc-actions">
                  <button className="btn" onClick={() => send(it.token, m.patient)} disabled={expired}><Ic n="share" size={18} /> Send link</button>
                  <button className="btn sec" onClick={() => {
                    const next = !isActive;
                    setPending((p) => ({ ...p, [it.token]: next }));
                    updateShare(it.token, { active: next }).catch(() => {
                      setPending((p) => { const n = { ...p }; delete n[it.token]; return n; });
                      flash('Couldn’t update. Try again.');
                    });
                  }} disabled={expired}>
                    <span className="swap" key={isActive ? 'p' : 'r'}><Ic n={isActive ? 'pause' : 'play'} size={18} /></span> {isActive ? 'Pause' : 'Resume'}
                  </button>
                  <button className="cc-icon-btn" onClick={() => setSheet({ kind: 'edit', item: it })} aria-label={`Settings for ${m.label}`}><Ic n="gear" /></button>
                </div>
              </article>
            );
          })}
        </>
      )}

      <section className="cc-sec">
        <h2>People you look after</h2>
        {follows.length ? (
          <ul className="cc-follow">
            {follows.map((f) => (
              <li key={f.token}>
                <Link href={`/care/${f.token}`} className="cc-card cc-row">
                  <span className="cc-ic"><Ic n="eye" size={18} /></span>
                  <div className="cc-grow"><b>{f.patient || 'Shared link'}</b><small className="cc-mut">Added {ago(f.addedAt, now)}</small></div>
                  <Ic n="back" className="cc-flip" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="cc-mut">When someone sends you their link, open it and it will be kept here.</p>
        )}
        <label htmlFor="pl">Have a link? Paste it here</label>
        <div className="cc-inline">
          <input id="pl" value={paste} onChange={(e) => { setPaste(e.target.value); setPasteErr(''); }} placeholder="https://…/care/…" inputMode="url" autoCapitalize="none" />
          <button className="btn" onClick={openLink} disabled={!paste.trim()}>Open</button>
        </div>
        <div className="err" role="alert">{pasteErr}</div>
      </section>

      <p className="cc-foot" style={{ marginBottom: 6 }}><Link href="/care/check" style={{ textDecoration: 'underline', color: 'inherit' }}>Trouble with links? Run a connection check</Link></p>
      <p className="cc-foot"><Ic n="shield" size={16} /> Links are long random codes, and only a summary is shared. Your full history stays on your phone.</p>

      {sheet && !created && (
        <ShareSheet
          mode={sheet}
          onClose={() => setSheet(null)}
          onDone={(token) => setCreated({ token, patient: '' })}
        />
      )}
      {created && (
        <>
          <div className="cc-bk" onClick={() => { setCreated(null); setSheet(null); }} />
          <div className="cc-sheet" role="dialog" aria-modal="true" aria-labelledby="dn">
            <div className="cc-done"><span className="cc-ic big"><Ic n="check" size={28} /></span></div>
            <h2 id="dn" style={{ textAlign: 'center' }}>Your link is ready</h2>
            <p className="cc-lead" style={{ textAlign: 'center' }}>Send it to the person you chose. They open it and see your day. No account needed.</p>
            <div className="cc-linkbox" role="button" tabIndex={0} aria-label="Link. Tap to copy" onClick={() => copy(created.token)} onKeyDown={(e) => e.key === 'Enter' && copy(created.token)}>{linkFor(created.token)}</div>
            <button className="btn full" onClick={() => send(created.token, items?.find((i) => i.token === created.token)?.meta?.patient || '')}><Ic n="share" size={18} /> Send link</button>
            <button className="btn sec full" style={{ marginTop: 10 }} onClick={() => copy(created.token)}>Copy link</button>
            <a className="btn sec full cc-wa" href={`https://wa.me/?text=${encodeURIComponent(`Open this link to see my Sugar Sense updates: ${linkFor(created.token)}`)}`} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
            {local && <p className="cc-note" role="note">This link only opens on this device or network. Open the app from your live website to make links that work for family.</p>}
            <button className="cc-link" style={{ margin: '12px auto 0', display: 'block' }} onClick={() => { setCreated(null); setSheet(null); }}>Done</button>
          </div>
        </>
      )}
      {manual && (
        <>
          <div className="cc-bk" style={{ zIndex: 70 }} onClick={() => setManual('')} />
          <div className="cc-sheet" style={{ zIndex: 71 }} role="dialog" aria-modal="true" aria-labelledby="mn">
            <h2 id="mn">Copy this link</h2>
            <p className="cc-lead">Your browser blocked sharing. Press and hold the link, choose Copy, then paste it into a message.</p>
            <input readOnly value={manual} aria-label="Link to copy" autoFocus onFocus={(e) => e.currentTarget.select()} onClick={(e) => e.currentTarget.select()} />
            <button className="btn full" style={{ marginTop: 12 }} onClick={() => setManual('')}>Done</button>
          </div>
        </>
      )}
      {msg && <div className="toast" role="status" style={{ bottom: 'calc(24px + env(safe-area-inset-bottom,0px))' }}><span>{msg}</span></div>}
    </div>
  );
}
