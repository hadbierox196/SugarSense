import type { Dose } from '@/lib/care/types';

const LATE_MS = 90 * 60e3;

export type DoseState = 'taken' | 'skipped' | 'late' | 'upcoming';
export const doseState = (d: Dose, now: number): DoseState =>
  d.status === 'taken' ? 'taken' : d.status === 'skipped' ? 'skipped' : now > d.at + LATE_MS ? 'late' : 'upcoming';

const COLOR: Record<DoseState, string> = {
  taken: 'var(--ok)',
  skipped: 'var(--bad)',
  late: 'var(--hi)',
  upcoming: 'color-mix(in srgb, var(--sec) 32%, transparent)',
};

const pt = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
};

/** One arc per dose today: green taken, amber late, red skipped, soft rose still to come. */
export default function DayRing({
  doses,
  now,
  big,
  small,
  fallback = 'var(--sec)',
  size = 148,
}: {
  doses: Dose[];
  now: number;
  big: string;
  small: string;
  fallback?: string;
  size?: number;
}) {
  const C = 74;
  const n = doses.length;
  const stroke = n >= 9 ? 10 : 14;
  const r = C - stroke / 2 - 2;
  const gap = n > 1 ? (n >= 9 ? 12 : 18) : 0;
  const span = n ? 360 / n - gap : 360;
  const taken = doses.filter((d) => d.status === 'taken').length;

  return (
    <div className="cc-ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 148 148" width={size} height={size} role="img" aria-label={n ? `${taken} of ${n} doses taken today` : small}>
        {n === 0 || n === 1 ? (
          <circle cx={C} cy={C} r={r} fill="none" stroke={n ? COLOR[doseState(doses[0], now)] : fallback} strokeOpacity={n ? 1 : 0.35} strokeWidth={stroke} />
        ) : (
          doses.map((d, i) => {
            const a0 = -90 + i * (360 / n) + gap / 2;
            const a1 = a0 + span;
            const [x0, y0] = pt(C, C, r, a0);
            const [x1, y1] = pt(C, C, r, a1);
            return (
              <path
                key={d.id}
                d={`M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${span > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`}
                fill="none"
                stroke={COLOR[doseState(d, now)]}
                strokeWidth={stroke}
                strokeLinecap="round"
              />
            );
          })
        )}
      </svg>
      <div className="cc-ring-t">
        <b className="num">{big}</b>
        <small>{small}</small>
      </div>
    </div>
  );
}
