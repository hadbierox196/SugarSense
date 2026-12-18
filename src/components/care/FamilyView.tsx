'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Ic, type IconName } from './icons';
import DayRing, { doseState } from './DayRing';
import Spark from './Spark';
import SugarDetail from './SugarDetail';
import { ackAlert, follow, joinShare, leaveShare, touchViewer, watchShare, type ShareFeed } from '@/lib/care/api';
import { enableAlerts, notificationsSupported, notifyLocal } from '@/lib/care/push';
import { ago, band, fmtTime, firstName, showGlucose, unitLabel } from '@/lib/care/format';
import type { CareAlert, Dose, GlucoseRow, MealRow } from '@/lib/care/types';

const VIEWER = 'ss.care.viewerName';
const DAY = 864e5;

type Row = { t: number; icon: IconName; title: string; sub: string; pill?: { text: string; cls: string; mark: string } };

function explain(msg: string | null) {
  if (!msg) return null;
  if (/operation-not-allowed|admin-restricted/i.test(msg)) return 'Anonymous sign-in is switched off in Firebase (Authentication → Sign-in method).';
  if (/not configured/i.test(msg)) return msg;
  if (/timeout|timed out/i.test(msg)) return 'The sharing service didn’t answer. Check your connection and try again. If it keeps happening, the person who sent the link should run Connection check in their Care circle.';
  if (/configuration-not-found/i.test(msg)) return 'Firebase Authentication is not set up for this app yet.';
  if (/network|offline|unavailable/i.test(msg)) return 'No connection. This page updates on its own once you are back online.';
  return null;
}

export default function FamilyView({ token, demo }: { token: string; demo?: Partial<ShareFeed> }) {
  const [feed, setFeed] = useState<Partial<ShareFeed>>(demo ?? {});
  const [now, setNow] = useState(() => Date.now());
  const [name, setName] = useState('');
  const [draft, setDraft] = useState('');
  const [perm, setPerm] = useState<NotificationPermission | 'unsupported'>('default');
  const [bg, setBg] = useState(false);
  const [showOld, setShowOld] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [sugarOpen, setSugarOpen] = useState(false);
  const seen = useRef<Set<string> | null>(null);
  const joined = useRef(false);

  useEffect(() => {
    try {
      setName(localStorage.getItem(VIEWER) || '');
    } catch {
      /* ignore */
    }
    setPerm(notificationsSupported() ? Notification.permission : 'unsupported');
    const tick = setInterval(() => setNow(Date.now()), 30_000);
    if (demo) return () => clearInterval(tick); // sample data: never touches Firebase
    const off = watchShare(token, (p) => setFeed((f) => ({ ...f, ...p })));
    return () => {
      clearInterval(tick);
      off();
    };
  }, [token, demo]);

  const { meta, snap, alerts } = feed;
  const live = !!meta && meta.active && (!meta.expiresAt || meta.expiresAt > now);

  // Register this device as a viewer once the link proves valid, then ping while open.
  useEffect(() => {
    if (!meta || !live || demo) return;
    follow(token, meta.patient);
    if (!joined.current) {
      joined.current = true;
      joinShare(token, name || 'A family member').catch(() => {});
    }
    const iv = setInterval(() => touchViewer(token).catch(() => {}), 60_000);
    return () => clearInterval(iv);
  }, [meta, live, token, name, demo]);

  // Pop a system notification for alerts that arrive while the page is open.
  useEffect(() => {
    if (!alerts) return;
    if (seen.current === null) {
      seen.current = new Set(alerts.map((a) => a.id));
      return;
    }
    for (const a of alerts) {
      if (!seen.current.has(a.id)) {
        seen.current.add(a.id);
        void notifyLocal(a.title, a.body, a.id);
      }
    }
  }, [alerts]);

  const who = meta?.patient || 'They';
  const first = firstName(who);
  const tz = snap?.tz;
  const unit = snap?.unit ?? 'mgdl';

  const active = useMemo<CareAlert[]>(() => {
    if (!meta || !snap) return [];
    const list: CareAlert[] = (alerts || []).filter((a) => !a.ack && now - a.t < DAY);
    if (meta.rules?.meds && snap.meds) {
      for (const d of snap.meds.today || []) {
        if (doseState(d, now) === 'late') {
          list.push({
            id: `m_${d.id}`,
            kind: 'missed',
            level: 'attention',
            title: `${first} hasn't taken ${d.name}`,
            body: `Due at ${fmtTime(d.at, tz)}. Nothing has been recorded yet.`,
            t: d.at,
          });
        }
      }
    }
    const last = Math.max(snap.lastLogAt || 0, snap.updatedAt || 0);
    if (meta.rules?.quiet && last && now - last > DAY) {
      list.push({
        id: 'quiet',
        kind: 'quiet',
        level: 'attention',
        title: `No update from ${first}`,
        body: `The last update was ${ago(last, now)}. Their phone may be off or they may not have opened the app.`,
        t: last,
      });
    }
    return list.sort((a, b) => (a.level === b.level ? b.t - a.t : a.level === 'urgent' ? -1 : 1));
  }, [alerts, meta, snap, now, first, tz]);

  const earlier = useMemo(() => (alerts || []).filter((a) => a.ack || now - a.t >= DAY).slice(0, 8), [alerts, now]);

  const rows = useMemo<Row[]>(() => {
    if (!snap) return [];
    const out: Row[] = [];
    const startOfDay = new Date(now).setHours(0, 0, 0, 0);
    for (const d of (snap.meds?.today || []) as Dose[]) {
      const st = doseState(d, now);
      out.push({
        t: d.at,
        icon: 'pill',
        title: d.name + (d.of > 1 ? ` (${d.slot} of ${d.of})` : ''),
        sub: st === 'taken' ? (d.doneAt ? `Taken at ${fmtTime(d.doneAt, tz)}` : 'Taken') : st === 'skipped' ? `Skipped${d.why ? `: ${d.why}` : ''}` : st === 'late' ? `Was due ${fmtTime(d.at, tz)}` : `Due ${fmtTime(d.at, tz)}`,
        pill: {
          taken: { text: 'Taken', cls: 'ok', mark: '✓' },
          skipped: { text: 'Skipped', cls: 'bad', mark: '✕' },
          late: { text: 'Not recorded', cls: 'hi', mark: '▲' },
          upcoming: { text: 'Later', cls: 'na', mark: '○' },
        }[st],
      });
    }
    for (const m of ((snap.food?.meals || []) as MealRow[]).filter((m) => m.t >= startOfDay)) {
      out.push({ t: m.t, icon: 'fork', title: m.dish, sub: `${m.type}, about ${m.c[0]}–${m.c[1]} g carbs` });
    }
    for (const g of ((snap.glucose?.today || []) as GlucoseRow[])) {
      const b = band(g.v);
      out.push({ t: g.t, icon: 'drop', title: `${showGlucose(g.v, unit)} ${unitLabel(unit)}`, sub: g.c ? `${g.c} reading` : 'Sugar reading', pill: { text: b.label, cls: b.cls, mark: b.mark } });
    }
    return out.sort((a, b) => a.t - b.t);
  }, [snap, now, tz, unit]);

  const onAck = useCallback(
    (id: string) => {
      if (demo || id === 'quiet' || id.startsWith('m_')) return;
      ackAlert(token, id, name || 'A family member').catch(() => {});
    },
    [token, name, demo]
  );

  const saveName = () => {
    const n = draft.trim().slice(0, 40);
    if (!n) return;
    try {
      localStorage.setItem(VIEWER, n);
    } catch {
      /* ignore */
    }
    setName(n);
    if (!demo) joinShare(token, n).catch(() => {});
  };

  const turnOn = async () => {
    if (demo) return setPerm('granted');
    const r = await enableAlerts(token);
    setPerm(r.permission);
    setBg(r.background);
  };

  const stop = async () => {
    if (!leaving) return setLeaving(true);
    if (demo) return;
    await leaveShare(token);
    window.location.href = '/care';
  };

  /* ---------- states ---------- */
  const problem = explain(feed.error ?? null);
  const header = (
    <div className="cc-bar">
      <span className="cc-brand">Sugar Sense</span>
      <Link href="/care" className="cc-link" style={{ marginLeft: 'auto' }}>
        My care circle
      </Link>
    </div>
  );

  if (meta === undefined && !feed.error) {
    return (
      <div className="cc" aria-busy="true">
        {header}
        <div className="cc-skel" style={{ height: 36, width: '60%' }} />
        <div className="cc-skel" style={{ height: 190, marginTop: 14 }} />
        <div className="cc-skel" style={{ height: 120, marginTop: 12 }} />
      </div>
    );
  }
  if (!meta) {
    return (
      <div className="cc">
        {header}
        <div className="cc-state">
          <div className="cc-state-ic"><Ic n="link" size={28} /></div>
          <h1>{feed.error ? 'Can’t open this link' : 'This link has stopped'}</h1>
          <p>{problem || (feed.error ? 'Check your connection and try again.' : 'The person who shared it may have stopped sharing. Ask them to send a new link.')}</p>
          <button className="btn" onClick={() => location.reload()}>Try again</button>
        </div>
      </div>
    );
  }
  if (!live) {
    return (
      <div className="cc">
        {header}
        <div className="cc-state">
          <div className="cc-state-ic"><Ic n="pause" size={28} /></div>
          <h1>{who} paused sharing</h1>
          <p>{meta.expiresAt && meta.expiresAt <= now ? 'This link has expired.' : 'You will see updates here again when they turn it back on.'} Keep this page; it refreshes on its own.</p>
        </div>
      </div>
    );
  }
  if (!snap) {
    return (
      <div className="cc">
        {header}
        <div className="cc-state">
          <div className="cc-state-ic"><Ic n="clock" size={28} /></div>
          <h1>Waiting for {first}’s first update</h1>
          <p>It appears here after they open Sugar Sense on their phone. You do not need to do anything.</p>
        </div>
      </div>
    );
  }

  const urgent = active.some((a) => a.level === 'urgent');
  const tone = urgent ? 'bad' : active.length ? 'hi' : 'ok';
  const headline = urgent ? `${first} needs attention now` : active.length ? `${active.length} ${active.length === 1 ? 'thing' : 'things'} to check` : 'All on track';
  const doses = snap.meds?.today || [];
  const taken = doses.filter((d) => d.status === 'taken').length;
  const latest = snap.glucose?.latest;
  const lb = latest ? band(latest.v) : null;
  const carbs = snap.food?.carbs;
  const sparkRows = (snap.glucose?.today?.length ?? 0) >= 2 ? snap.glucose!.today : (snap.glucose?.log || snap.glucose?.week || []).slice(-14);
  const sparkLabel = (snap.glucose?.today?.length ?? 0) >= 2 ? 'Today' : 'Recent readings';

  return (
    <div className="cc">
      {header}

      <section className={`cc-hero tone-${tone}`} aria-labelledby="who">
        <DayRing
          doses={doses}
          now={now}
          big={doses.length ? `${taken}/${doses.length}` : latest ? showGlucose(latest.v, unit) : '–'}
          small={doses.length ? 'doses taken' : latest ? unitLabel(unit) : 'no data'}
          fallback={`var(--${tone === 'ok' ? 'ok' : tone})`}
        />
        <div className="cc-hero-t">
          <h1 id="who">{first}’s day</h1>
          <span className={`pill s-${tone}`}>
            <span aria-hidden="true">{{ ok: '●', hi: '▲', bad: '▲▲' }[tone]}</span>
            {headline}
          </span>
          <small className="cc-upd">
            <span className="cc-live" aria-hidden="true" />
            Updated {ago(snap.updatedAt, now)}
          </small>
        </div>
      </section>

      {active.length > 0 && (
        <section aria-label="Alerts" className="cc-alerts">
          {active.slice(0, 4).map((a) => (
            <article key={a.id} className={`cc-alert ${a.level}`} role={a.level === 'urgent' ? 'alert' : undefined}>
              <div className="cc-alert-h">
                <Ic n="alert" size={20} />
                <div>
                  <b>{a.title}</b>
                  <p>{a.body}</p>
                  <small>{ago(a.t, now)}</small>
                </div>
              </div>
              <div className="cc-actions">
                {meta.phone && (
                  <a className="btn" href={`tel:${meta.phone}`}>
                    <Ic n="phone" size={18} /> Call {first}
                  </a>
                )}
                {!a.id.startsWith('m_') && a.id !== 'quiet' && (
                  <button className="btn sec" onClick={() => onAck(a.id)}>
                    <Ic n="check" size={18} /> I’m on it
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      {(latest || carbs) && (
        <div className="cc-tiles">
          {latest && lb && (
            <section className="cc-tile cc-glu" aria-label="Blood sugar">
              <div className="cc-tile-h"><Ic n="drop" size={16} /> Blood sugar</div>
              <div className="cc-big">
                <span className="num">{showGlucose(latest.v, unit)}</span>
                <small>{unitLabel(unit)}</small>
              </div>
              <span className={`pill s-${lb.cls}`}><span aria-hidden="true">{lb.mark}</span>{lb.label}</span>
              <small className="cc-mut">{ago(latest.t, now)}</small>
              <Spark rows={sparkRows} unit={unit} tz={tz} />
              <button className="btn sec full" onClick={() => setSugarOpen(true)}>See every reading</button>
              <small className="cc-mut">
                {sparkLabel}
                {snap.glucose?.inRange != null ? `. ${snap.glucose.inRange}% in range this week.` : ''}
              </small>
            </section>
          )}
          {carbs && (
            <section className="cc-tile" aria-label="Carbs today">
              <div className="cc-tile-h"><Ic n="fork" size={16} /> Carbs today</div>
              <div className="cc-big">
                <span className="num">{carbs[0]}–{carbs[1]}</span>
                <small>g</small>
              </div>
              <div className="cc-bar-track" aria-hidden="true"><i style={{ width: `${Math.min(100, carbs[1] / 1.8)}%` }} /></div>
              <small className="cc-mut">An estimate. About 180 g a day is the general guide.</small>
            </section>
          )}
        </div>
      )}

      <section className="cc-sec" aria-label="Today">
        <h2>Today</h2>
        {rows.length ? (
          <ol className="cc-tl">
            {rows.map((r, i) => (
              <li key={`${r.t}-${i}`}>
                <time className="num">{fmtTime(r.t, tz)}</time>
                <span className="cc-ic"><Ic n={r.icon} size={18} /></span>
                <div className="cc-tl-t">
                  <b>{r.title}</b>
                  <small>{r.sub}</small>
                </div>
                {r.pill && (
                  <span className={`pill s-${r.pill.cls}`}><span aria-hidden="true">{r.pill.mark}</span>{r.pill.text}</span>
                )}
              </li>
            ))}
          </ol>
        ) : (
          <p className="cc-empty">Nothing logged yet today.</p>
        )}
        {snap.meds?.adherence != null && (
          <p className="cc-mut">Medicines taken on time over 30 days: <b>{snap.meds.adherence}%</b></p>
        )}
      </section>

      {earlier.length > 0 && (
        <section className="cc-sec">
          <button className="cc-link" aria-expanded={showOld} onClick={() => setShowOld(!showOld)}>
            {showOld ? 'Hide' : 'Show'} earlier alerts
          </button>
          {showOld && (
            <ul className="cc-old">
              {earlier.map((a) => (
                <li key={a.id}>
                  <b>{a.title}</b>
                  <small>{ago(a.t, now)}{a.ack ? `, seen by ${a.ackBy || 'someone'}` : ''}</small>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {sugarOpen && snap.glucose && (
        <SugarDetail rows={snap.glucose.log || snap.glucose.week || snap.glucose.today} meals={snap.food?.meals || []} unit={unit} tz={tz} who={first} now={now} onClose={() => setSugarOpen(false)} />
      )}

      <section className="cc-card" aria-label="Notifications">
        <div className="cc-row">
          <span className="cc-ic"><Ic n="bell" size={18} /></span>
          <div className="cc-grow">
            <b>{perm === 'granted' ? 'Alerts are on for this phone' : 'Get alerts on this phone'}</b>
            <small className="cc-mut">
              {perm === 'granted'
                ? bg ? 'You will be told even when this page is closed.' : 'You will be told while this page is open. Keep it open or add it to your home screen.'
                : perm === 'denied'
                ? 'Notifications are blocked. Allow them in your browser settings.'
                : perm === 'unsupported'
                ? 'This browser can’t show notifications. Keep this page open to see alerts.'
                : `Be told straight away if something is wrong with ${first}.`}
            </small>
          </div>
        </div>
        {perm === 'default' && <button className="btn full" onClick={turnOn}>Turn on alerts</button>}
      </section>

      {!name && (
        <section className="cc-card" aria-label="Your name">
          <label htmlFor="vn">Your name</label>
          <small className="cc-mut">So {first} sees who has seen an alert.</small>
          <div className="cc-inline">
            <input id="vn" value={draft} maxLength={40} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && saveName()} autoComplete="given-name" />
            <button className="btn" onClick={saveName} disabled={!draft.trim()}>Save</button>
          </div>
        </section>
      )}

      <p className="cc-foot">
        <Ic n="shield" size={16} /> {first} chose what to share and can stop it at any time. This is for support, not diagnosis. If someone is unwell or unresponsive, call your local emergency number.
      </p>
      <button className="cc-link danger" onClick={stop}>{leaving ? `Tap again to stop following ${first}` : `Stop following ${first}`}</button>
    </div>
  );
}
