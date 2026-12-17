'use client';
import { useEffect, useMemo, useState } from 'react';
import { Ic } from './icons';
import Spark from './Spark';
import { band, fmtTime, showGlucose, unitLabel } from '@/lib/care/format';
import type { GlucoseRow, MealRow } from '@/lib/care/types';

const DAY = 864e5;
const RANGES = [['Today', 1], ['7 days', 7], ['30 days', 30]] as const;

/** Every sugar reading the patient shared: stats, spread, per-context averages and the full log. */
export default function SugarDetail({ rows, meals, unit, tz, who, now, onClose }: { rows: GlucoseRow[]; meals: MealRow[]; unit: 'mgdl' | 'mmol'; tz?: string; who: string; now: number; onClose: () => void }) {
  const [days, setDays] = useState<number>(7);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [onClose]);

  const startToday = new Date(now).setHours(0, 0, 0, 0);
  const cut = days === 1 ? startToday : now - days * DAY;
  const list = useMemo(() => rows.filter((r) => r.t >= cut).sort((a, b) => a.t - b.t), [rows, cut]);
  const fmt = (v: number) => showGlucose(v, unit);
  const n = list.length;
  const vals = list.map((r) => r.v);
  const avg = n ? vals.reduce((a, b) => a + b, 0) / n : 0;
  const cnt = { lo: vals.filter((v) => v < 70).length, ok: vals.filter((v) => v >= 70 && v <= 180).length, hi: vals.filter((v) => v > 180 && v <= 250).length, bad: vals.filter((v) => v > 250).length };
  const pct = (x: number) => (n ? Math.round((100 * x) / n) : 0);

  const byCtx = useMemo(() => {
    const m = new Map<string, number[]>();
    list.forEach((r) => m.set(r.c || 'Not stated', [...(m.get(r.c || 'Not stated') || []), r.v]));
    return [...m.entries()].map(([c, v]) => ({ c, n: v.length, avg: v.reduce((a, b) => a + b, 0) / v.length, min: Math.min(...v), max: Math.max(...v) }));
  }, [list]);

  // Group newest first by the patient's local day, and note a meal logged in the 3 hours before.
  const groups = useMemo(() => {
    const g = new Map<string, GlucoseRow[]>();
    [...list].reverse().forEach((r) => {
      const k = new Intl.DateTimeFormat([], { weekday: 'long', day: 'numeric', month: 'short', timeZone: tz }).format(r.t);
      g.set(k, [...(g.get(k) || []), r]);
    });
    return [...g.entries()];
  }, [list, tz]);
  const mealBefore = (t: number) => meals.filter((m) => m.t <= t && t - m.t <= 3 * 36e5).sort((a, b) => b.t - a.t)[0];
  const prevOf = (r: GlucoseRow) => { const i = list.indexOf(r); return i > 0 ? list[i - 1] : null; };

  const stat = (label: string, value: string, sub?: string, cls?: string) => (
    <div className="cc-stat"><small>{label}</small><b className={`num ${cls ? 's-' + cls : ''}`}>{value}</b>{sub && <small>{sub}</small>}</div>
  );

  return (
    <>
      <div className="cc-bk" onClick={onClose} />
      <div className="cc-sheet tall" role="dialog" aria-modal="true" aria-labelledby="sd">
        <div className="cc-sheet-h">
          <h2 id="sd">{who}’s blood sugar</h2>
          <button className="cc-x" onClick={onClose} aria-label="Close"><Ic n="x" /></button>
        </div>
        <div className="cc-seg" role="group" aria-label="Time range">
          {RANGES.map(([l, d]) => <button key={d} className="chip" aria-pressed={days === d} onClick={() => setDays(d)}>{l}</button>)}
        </div>

        {!n ? <p className="cc-empty">No readings in this time range.</p> : (
          <>
            <div className="cc-stats">
              {stat('Average', fmt(avg), unitLabel(unit), band(avg).cls)}
              {stat('Lowest', fmt(Math.min(...vals)), unitLabel(unit), band(Math.min(...vals)).cls)}
              {stat('Highest', fmt(Math.max(...vals)), unitLabel(unit), band(Math.max(...vals)).cls)}
              {stat('Readings', String(n), n > 1 ? `${(n / days).toFixed(1)} a day` : undefined)}
            </div>

            <Spark rows={list} unit={unit} tz={tz} />
            <small className="cc-mut">Shaded band is 70–180 mg/dL, the usual target range.</small>

            <h3 className="cc-h3">How readings are spread</h3>
            <div className="cc-dist" role="img" aria-label={`${pct(cnt.lo)}% low, ${pct(cnt.ok)}% in range, ${pct(cnt.hi)}% high, ${pct(cnt.bad)}% very high`}>
              {(['lo', 'ok', 'hi', 'bad'] as const).map((k) => cnt[k] > 0 && <i key={k} style={{ flex: cnt[k], background: `var(--${k})` }} />)}
            </div>
            <ul className="cc-legend">
              {([['lo', 'Low, under 70'], ['ok', 'In range'], ['hi', 'High, 181–250'], ['bad', 'Very high, over 250']] as const).map(([k, l]) => (
                <li key={k}><i style={{ background: `var(--${k})` }} />{l}<b>{cnt[k]} <small>({pct(cnt[k])}%)</small></b></li>
              ))}
            </ul>

            <h3 className="cc-h3">By time of day</h3>
            <ul className="cc-ctx">
              {byCtx.map((c) => (
                <li key={c.c}>
                  <b>{c.c}</b><small>{c.n} {c.n === 1 ? 'reading' : 'readings'}, {fmt(c.min)}–{fmt(c.max)}</small>
                  <span className={`pill s-${band(c.avg).cls}`}><span aria-hidden="true">{band(c.avg).mark}</span>avg {fmt(c.avg)}</span>
                </li>
              ))}
            </ul>

            <h3 className="cc-h3">Every reading</h3>
            {groups.map(([day, rs]) => (
              <section key={day} className="cc-day">
                <h4>{day}</h4>
                <ol className="cc-log">
                  {rs.map((r) => {
                    const b = band(r.v), p = prevOf(r), meal = mealBefore(r.t);
                    const d = p ? Math.round(r.v - p.v) : null;
                    return (
                      <li key={r.t}>
                        <time className="num">{fmtTime(r.t, tz)}</time>
                        <div className="cc-grow">
                          <b className="num s-tx">{fmt(r.v)} <small>{unitLabel(unit)}</small></b>
                          <small>
                            {r.c || 'Context not stated'}
                            {d !== null && d !== 0 ? `, ${d > 0 ? 'up' : 'down'} ${unit === 'mmol' ? (Math.abs(d) / 18.016).toFixed(1) : Math.abs(d)} since the last reading` : ''}
                            {meal ? `. Ate ${meal.dish} (about ${meal.c[0]}–${meal.c[1]} g carbs) ${Math.round((r.t - meal.t) / 6e4)} min before` : ''}
                          </small>
                        </div>
                        <span className={`pill s-${b.cls}`}><span aria-hidden="true">{b.mark}</span>{b.label}</span>
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}
          </>
        )}
      </div>
    </>
  );
}
