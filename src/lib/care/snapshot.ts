import type { AlertRules, CareAlert, Dose, GlucoseRow, MealRow, Scope, Snapshot } from './types';

/* eslint-disable @typescript-eslint/no-explicit-any */
export const STATE_KEY = 'sugarsense.v1';
const DAY = 864e5;
const HOUR = 36e5;

export function readState(): any | null {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// The engine keys each day by the phone's local date; keep the same key so dose lookups match.
const dk = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function medTime(S: any, mi: number, s: number): string {
  const set = S.rem?.meds?.[`${mi}|${s}`];
  if (set) return set;
  const n = S.p.meds[mi].n;
  const h = [[8], [8, 20], [8, 14, 20]][Math.min(3, Math.max(1, n)) - 1][s];
  return String(h).padStart(2, '0') + ':00';
}

function scheduledAt(time: string, now: number): number {
  const [h, m] = time.split(':').map(Number);
  const d = new Date(now);
  d.setHours(h || 0, m || 0, 0, 0);
  return d.getTime();
}

function adherence30(S: any, now: number): number | null {
  if (!S.p?.meds?.length) return null;
  const per = S.p.meds.reduce((a: number, m: any) => a + m.n, 0);
  let sched = 0;
  let taken = 0;
  for (let i = 1; i <= 30; i++) {
    const t = now - i * DAY;
    if (t < (S.start ?? now) - DAY) continue;
    sched += per;
    const k = dk(t);
    S.p.meds.forEach((m: any, mi: number) => {
      for (let s = 0; s < m.n; s++) if (S.d?.[`${k}|${mi}|${s}`]?.s === 'taken') taken++;
    });
  }
  return sched ? Math.round((100 * taken) / sched) : null;
}

/** Turns the patient's local data into the (scoped) summary that family can read. */
export function buildSnapshot(S: any, scope: Scope, now = Date.now()): Snapshot {
  const k = dk(now);
  const unit: 'mgdl' | 'mmol' = S.p?.u === 'mmol' ? 'mmol' : 'mgdl';
  const g: any[] = (S.g || []).slice().sort((a: any, b: any) => a.t - b.t);
  const meals: any[] = S.meals || [];

  const doses: Dose[] = [];
  (S.p?.meds || []).forEach((m: any, mi: number) => {
    for (let s = 0; s < m.n; s++) {
      const e = S.d?.[`${k}|${mi}|${s}`];
      const time = medTime(S, mi, s);
      const d: Dose = {
        id: `${mi}_${s}`,
        name: String(m.name),
        slot: s + 1,
        of: m.n,
        time,
        at: scheduledAt(time, now),
        status: e?.s === 'taken' ? 'taken' : e?.s === 'skipped' ? 'skipped' : 'pending',
      };
      if (e?.at) d.doneAt = e.at;
      if (e?.why) d.why = String(e.why);
      doses.push(d);
    }
  });
  doses.sort((a, b) => a.at - b.at);

  const lastTimes = [g[g.length - 1]?.t, meals[meals.length - 1]?.t, ...doses.map((d) => d.doneAt)].filter(
    (x): x is number => typeof x === 'number'
  );

  const snap: Snapshot = {
    v: 1,
    updatedAt: now,
    lastLogAt: lastTimes.length ? Math.max(...lastTimes) : null,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    unit,
  };

  if (scope.meds) snap.meds = { today: doses, adherence: adherence30(S, now) };

  if (scope.food) {
    const todays: MealRow[] = meals
      .filter((m) => now - m.t < 2 * DAY)
      .slice(-12)
      .map((m) => ({ t: m.t, dish: String(m.dish), type: String(m.type || 'Meal'), c: m.c, gi: String(m.gi || '') }));
    const today = meals.filter((m) => dk(m.t) === k);
    snap.food = {
      carbs: [today.reduce((s, m) => s + m.c[0], 0), today.reduce((s, m) => s + m.c[1], 0)],
      meals: todays,
    };
  }

  if (scope.glucose) {
    const wk: GlucoseRow[] = g
      .filter((r) => now - r.t < 7 * DAY)
      .slice(-80)
      .map((r) => ({ t: r.t, v: r.v, ...(r.c ? { c: String(r.c) } : {}) }));
    const inR = wk.length ? Math.round((100 * wk.filter((r) => r.v >= 70 && r.v <= 180).length) / wk.length) : null;
    snap.glucose = {
      latest: wk[wk.length - 1] ?? null,
      today: wk.filter((r) => dk(r.t) === k),
      log: g
        .filter((r) => now - r.t < 30 * DAY)
        .slice(-400)
        .map((r) => ({ t: r.t, v: r.v, ...(r.c ? { c: String(r.c) } : {}) })),
      inRange: inR,
    };
  }

  const sym = S.sym;
  snap.ill =
    sym && now - sym.t < DAY && sym.u >= 1
      ? { t: sym.t, u: sym.u, gp: String(sym.gp), sev: sym.sev, y: (sym.y || []).map(String) }
      : null;

  return snap;
}

const show = (v: number, unit: 'mgdl' | 'mmol') => (unit === 'mmol' ? (v / 18.016).toFixed(1) + ' mmol/L' : Math.round(v) + ' mg/dL');

/**
 * Event-driven alerts the patient's device raises when new data is saved.
 * (Missed doses and "no updates" are worked out on the family's side, so they still show
 * when the patient's phone is off.) Ids are stable so an alert is only ever sent once.
 */
export function deriveAlerts(S: any, rules: AlertRules, patient: string, now = Date.now()): CareAlert[] {
  const out: CareAlert[] = [];
  const unit: 'mgdl' | 'mmol' = S.p?.u === 'mmol' ? 'mmol' : 'mgdl';
  const who = patient || 'Your family member';

  if (rules.glucose) {
    for (const r of (S.g || []) as any[]) {
      if (now - r.t > 6 * HOUR) continue;
      if (r.v < 70) {
        out.push({
          id: `g${r.t}`,
          kind: 'low',
          level: r.v < 54 ? 'urgent' : 'attention',
          title: `${who}'s sugar is ${r.v < 54 ? 'very low' : 'low'}`,
          body: `Reading of ${show(r.v, unit)}. If they feel shaky, confused or faint, call them now.`,
          t: r.t,
        });
      } else if (r.v > 250) {
        out.push({
          id: `g${r.t}`,
          kind: 'high',
          level: r.v > 300 ? 'urgent' : 'attention',
          title: `${who}'s sugar is ${r.v > 300 ? 'very high' : 'high'}`,
          body: `Reading of ${show(r.v, unit)}. Check they are drinking water and following their doctor's advice.`,
          t: r.t,
        });
      }
    }
  }

  if (rules.meds && S.p?.meds) {
    const k = dk(now);
    S.p.meds.forEach((m: any, mi: number) => {
      for (let s = 0; s < m.n; s++) {
        const e = S.d?.[`${k}|${mi}|${s}`];
        if (e?.s === 'skipped') {
          out.push({
            id: `s_${k}_${mi}_${s}`,
            kind: 'skipped',
            level: 'attention',
            title: `${who} skipped ${m.name}`,
            body: e.why ? `Reason given: ${e.why}.` : 'No reason was given.',
            t: e.at ?? now,
          });
        }
      }
    });
  }

  if (rules.ill && S.sym && now - S.sym.t < DAY && S.sym.u >= 1) {
    const y: string[] = S.sym.y || [];
    out.push({
      id: `i${S.sym.t}`,
      kind: 'ill',
      level: S.sym.u === 2 ? 'urgent' : 'attention',
      title: `${who} isn't feeling well`,
      body: `${S.sym.gp}, ${S.sym.du}, severity ${S.sym.sev}/10.${y.length ? ' Also: ' + y.join(', ').toLowerCase() + '.' : ''}${
        S.sym.u === 2 ? ' The app advised seeing a doctor within 24 hours.' : ''
      }`,
      t: S.sym.t,
    });
  }
  return out;
}
