export const fmtTime = (t: number, tz?: string) => {
  try {
    return new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit', timeZone: tz }).format(t);
  } catch {
    return new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit' }).format(t);
  }
};

export const ago = (t: number, now = Date.now()) => {
  const m = Math.max(0, Math.round((now - t) / 6e4));
  if (m < 2) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} h ago`;
  return `${Math.round(m / 1440)} d ago`;
};

export const inDays = (t: number, now = Date.now()) => {
  const d = Math.ceil((t - now) / 864e5);
  return d <= 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`;
};

export const showGlucose = (v: number, unit: 'mgdl' | 'mmol') => (unit === 'mmol' ? (v / 18.016).toFixed(1) : String(Math.round(v)));
export const unitLabel = (unit: 'mgdl' | 'mmol') => (unit === 'mmol' ? 'mmol/L' : 'mg/dL');

/** Same bands as the patient app. */
export const band = (v: number): { label: string; cls: 'lo' | 'ok' | 'hi' | 'bad'; mark: string } =>
  v < 70 ? { label: 'Low', cls: 'lo', mark: '▼' } : v <= 180 ? { label: 'In range', cls: 'ok', mark: '●' } : v <= 250 ? { label: 'High', cls: 'hi', mark: '▲' } : { label: 'Very high', cls: 'bad', mark: '▲▲' };

export const firstName = (s: string) => (s || '').trim().split(/\s+/)[0] || 'They';
