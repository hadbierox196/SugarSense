export type Scope = { meds: boolean; food: boolean; glucose: boolean };
export type AlertRules = { glucose: boolean; meds: boolean; ill: boolean; quiet: boolean };

export type ShareMeta = {
  owner: string;
  label: string; // who the link is for, e.g. "Ammi"
  patient: string; // how the patient's name appears to family
  phone?: string;
  scope: Scope;
  rules: AlertRules;
  active: boolean;
  createdAt: number;
  expiresAt?: number | null;
};

export type Dose = {
  id: string;
  name: string;
  slot: number;
  of: number;
  time: string; // patient's local "HH:MM"
  at: number; // scheduled time, epoch ms
  status: 'taken' | 'skipped' | 'pending';
  doneAt?: number;
  why?: string;
};
export type MealRow = { t: number; dish: string; type: string; c: [number, number]; gi: string };
export type GlucoseRow = { t: number; v: number; c?: string };

export type Snapshot = {
  v: 1;
  updatedAt: number;
  lastLogAt: number | null;
  tz: string;
  unit: 'mgdl' | 'mmol';
  meds?: { today: Dose[]; adherence: number | null };
  food?: { carbs: [number, number]; meals: MealRow[] };
  glucose?: { latest: GlucoseRow | null; today: GlucoseRow[]; week?: GlucoseRow[]; log?: GlucoseRow[]; inRange: number | null };
  ill?: { t: number; u: number; gp: string; sev: number; y: string[] } | null;
};

export type AlertKind = 'low' | 'high' | 'skipped' | 'ill' | 'missed' | 'quiet';
export type CareAlert = {
  id: string;
  kind: AlertKind;
  level: 'urgent' | 'attention';
  title: string;
  body: string;
  t: number;
  ack?: boolean;
  ackBy?: string;
  ackAt?: number;
};

export type Viewer = { name: string; joinedAt: number; lastSeen: number };

export const DEFAULT_SCOPE: Scope = { meds: true, food: true, glucose: true };
export const DEFAULT_RULES: AlertRules = { glucose: true, meds: true, ill: true, quiet: true };
