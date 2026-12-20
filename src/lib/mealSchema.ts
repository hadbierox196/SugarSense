/** Structured output contract for a meal estimate + a validator that never trusts the model blindly. */
import { BLOCK, langOf, type Lang } from './llm';

const range = {
  type: 'object',
  properties: { min: { type: 'number' }, max: { type: 'number' } },
  required: ['min', 'max'],
  additionalProperties: false,
};

export const MEAL_SCHEMA = {
  name: 'meal_estimate',
  schema: {
    type: 'object',
    properties: {
      status: { type: 'string', enum: ['ok', 'insufficient_data', 'out_of_scope'] },
      dish: { type: 'string', description: 'Clean, short, title-case name of the food or meal the person typed (max 6 words), e.g. "Chicken biryani". Fix spelling.' },
      serving: { type: 'string', description: 'The portion this estimate is for, e.g. "1 plate (about 350 g)".' },
      confidence: { type: 'string', enum: ['low', 'medium', 'high'] },
      escalate: { type: 'boolean' },
      notes: { type: 'string', description: 'One short, calm sentence about this meal and the portion. Food advice only.' },
      assumptions: { type: 'array', items: { type: 'string' }, description: 'Up to 3 short assumptions, e.g. how the note changed the numbers.' },
      calories: range,
      carbs_g: range,
      protein_g: range,
      fat_g: range,
      fibre_g: range,
      sugar_g: range,
      sodium_mg: range,
      glycemic_impact: { type: 'string', enum: ['low', 'medium', 'high'] },
      tips: { type: 'array', items: { type: 'string' }, description: 'Up to 3 practical FOOD tips (portion, side dish, order of eating). Never medicine.' },
      swaps: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            dish: { type: 'string' },
            why_better: { type: 'string' },
            carb_saving_g: range,
          },
          required: ['dish', 'why_better', 'carb_saving_g'],
          additionalProperties: false,
        },
        description: 'Up to 3 similar locally available dishes with fewer carbs.',
      },
    },
    required: [
      'status', 'dish', 'serving', 'confidence', 'escalate', 'notes', 'assumptions', 'calories', 'carbs_g', 'protein_g',
      'fat_g', 'fibre_g', 'sugar_g', 'sodium_mg', 'glycemic_impact', 'tips', 'swaps',
    ],
    additionalProperties: false,
  },
} as const;

type Range = { min: number; max: number };
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN);
function rng(v: unknown, cap: number): Range | null {
  const o = v as { min?: unknown; max?: unknown } | null;
  const min = num(o?.min), max = num(o?.max);
  if (!(min >= 0 && max >= min && max <= cap)) return null;
  return { min, max };
}
const ZERO = (): Range => ({ min: 0, max: 0 });
const str = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const strs = (v: unknown, k: number, n: number) =>
  (Array.isArray(v) ? v : []).map((x) => str(x, n)).filter(Boolean).slice(0, k);

export type MealInput = {
  dish: string;
  category: string;
  normalPortion: string;
  portionMultiplier: number;
  mealType: string;
  note: string;
  unit: string;
  lang: Lang;
  /** true when the person typed their own food (not one of the built-in dishes): there is no reference table. */
  free: boolean;
  reference: ({ carbs_g: [number, number]; calories: [number, number] } & Record<string, unknown>) | null;
};

/** Returns a clean, bounded object, or null if the model's answer is unusable or unsafe. */
export function sanitizeMeal(raw: unknown, inp: MealInput) {
  const r = raw as Record<string, unknown> | null;
  if (!r || typeof r !== 'object') return null;
  const status = r.status === 'ok' || r.status === 'insufficient_data' || r.status === 'out_of_scope' ? r.status : null;
  if (!status) return null;
  const confidence = ['low', 'medium', 'high'].includes(String(r.confidence)) ? String(r.confidence) : 'low';
  const gi = ['low', 'medium', 'high'].includes(String(r.glycemic_impact)) ? String(r.glycemic_impact) : 'medium';
  const out = {
    status,
    dish: str(r.dish, 60) || inp.dish,
    serving: str(r.serving, 80),
    confidence,
    escalate: r.escalate === true,
    notes: str(r.notes, 220),
    assumptions: strs(r.assumptions, 3, 160),
    calories: rng(r.calories, 3000),
    carbs_g: rng(r.carbs_g, 300),
    protein_g: rng(r.protein_g, 200) || ZERO(),
    fat_g: rng(r.fat_g, 200) || ZERO(),
    fibre_g: rng(r.fibre_g, 80) || ZERO(),
    sugar_g: rng(r.sugar_g, 200) || ZERO(),
    sodium_mg: rng(r.sodium_mg, 6000) || ZERO(),
    glycemic_impact: gi,
    tips: strs(r.tips, 3, 160),
    swaps: (Array.isArray(r.swaps) ? r.swaps : [])
      .map((s) => {
        const o = s as Record<string, unknown>;
        const sav = rng(o?.carb_saving_g, 300);
        const dish = str(o?.dish, 60);
        return dish && sav ? { dish, why_better: str(o?.why_better, 100), carb_saving_g: sav } : null;
      })
      .filter(Boolean)
      .slice(0, 3),
  };
  if (status !== 'ok') return out;
  if (!out.calories || !out.carbs_g) return null;

  const cMid = (out.carbs_g.min + out.carbs_g.max) / 2;
  const kMid = (out.calories.min + out.calories.max) / 2;
  const m = Math.max(0.25, Math.min(2, Number(inp.portionMultiplier) || 1));

  if (inp.reference) {
    // Built-in dish: the estimate must stay near the reference table scaled by portion (a note can shift it, not rewrite it).
    const cRef = ((inp.reference.carbs_g[0] + inp.reference.carbs_g[1]) / 2) * m;
    const kRef = ((inp.reference.calories[0] + inp.reference.calories[1]) / 2) * m;
    if (cMid > cRef * 2 + 8 || cMid < cRef * 0.3 - 3) return null;
    if (kMid > kRef * 2 + 50 || kMid < kRef * 0.3 - 20) return null;
  } else {
    // Free-text food: no table to compare with, so check the numbers agree with each other.
    const mid = (o: Range) => (o.min + o.max) / 2;
    const macroK = 4 * mid(out.carbs_g) + 4 * mid(out.protein_g) + 9 * mid(out.fat_g);
    if (macroK > kMid * 3 + 80 || kMid > macroK * 3 + 80) return null;
    if (out.sugar_g && out.sugar_g.max > out.carbs_g.max) out.sugar_g = { min: Math.min(out.sugar_g.min, out.carbs_g.max), max: out.carbs_g.max }; // sugar is part of carbs
    if (out.carbs_g.max - out.carbs_g.min > Math.max(40, cMid)) out.confidence = 'low'; // very wide range = not sure
  }

  if (BLOCK.test(JSON.stringify(out))) return null;
  return out;
}

/** Validate and clamp what the browser sent, so the prompt is built only from clean data. */
export function cleanMealInput(b: unknown): MealInput | null {
  const o = b as Record<string, unknown> | null;
  if (!o || typeof o !== 'object') return null;
  const free = o.freeText === true;
  const dish = str(o.dish, free ? 100 : 60);
  if (!dish || (free && dish.length < 2)) return null;
  const base = {
    dish,
    category: str(o.category, 20),
    normalPortion: str(o.normalPortion, 60),
    portionMultiplier: Math.max(0.25, Math.min(2, Number(o.portionMultiplier) || 1)),
    mealType: str(o.mealType, 12),
    note: str(o.note, 120),
    unit: str(o.unit, 12),
    lang: langOf(o.lang),
    free,
  };
  if (free) return { ...base, reference: null };

  const ref = o.reference as Record<string, unknown> | undefined;
  const pair = (v: unknown): [number, number] | null =>
    Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === 'number' && x >= 0 && x <= 5000) ? [v[0], v[1]] : null;
  const c = pair(ref?.carbs_g), k = pair(ref?.calories);
  if (!c || !k) return null;
  return {
    ...base,
    reference: {
      carbs_g: c,
      calories: k,
      protein_g: Number(ref?.protein_g) || 0,
      fat_g: Number(ref?.fat_g) || 0,
      fibre_g: Number(ref?.fibre_g) || 0,
      sugar_g: Number(ref?.sugar_g) || 0,
      sodium_mg: Number(ref?.sodium_mg) || 0,
      glycemic_impact: str(ref?.glycemic_impact, 10),
    },
  };
}
