import type { GlucoseRow } from '@/lib/care/types';
import { band, fmtTime, showGlucose, unitLabel } from '@/lib/care/format';

const W = 300;
const H = 92;
const LO = 40;
const HI = 320;
const y = (v: number) => H - 6 - ((Math.min(HI, Math.max(LO, v)) - LO) / (HI - LO)) * (H - 12);

export default function Spark({ rows: raw, unit, tz }: { rows: GlucoseRow[]; unit: 'mgdl' | 'mmol'; tz?: string }) {
  if (!raw.length) return null;
  const rows = [...raw].sort((a, b) => a.t - b.t);
  const t0 = rows[0].t;
  const t1 = Math.max(rows[rows.length - 1].t, t0 + 6 * 36e5);
  const x = (t: number) => 10 + ((t - t0) / (t1 - t0)) * (W - 20);
  const pts = rows.map((r) => `${x(r.t).toFixed(1)},${y(r.v).toFixed(1)}`).join(' ');
  const last = rows[rows.length - 1];
  const dot = (v: number) => `var(--${band(v).cls === 'ok' ? 'ok' : band(v).cls})`;
  return (
    <svg className="cc-spark" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Sugar readings, latest ${showGlucose(last.v, unit)} ${unitLabel(unit)} at ${fmtTime(last.t, tz)}`}>
      <rect x="0" y={y(180)} width={W} height={y(70) - y(180)} rx="6" fill="var(--ok)" opacity=".13" />
      {rows.length > 1 && <polyline points={pts} fill="none" stroke="var(--head)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" opacity=".7" />}
      {rows.map((r) => (
        <circle key={r.t} cx={x(r.t)} cy={y(r.v)} r={r === last ? 5 : 3} fill={dot(r.v)} stroke="var(--bg)" strokeWidth="1.5" />
      ))}
    </svg>
  );
}
