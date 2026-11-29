import { allergiesOf, foodIsSafe } from './allergens';
import { computeTelemetry, dayTotals } from './bioenergetics';
import { CATALOG } from './catalog';
import { catalogDishForMeal } from './planBank';
import type { AthletePlan, DayMode, FoodItem, Meal } from './types';

/**
 * CIERRE DEL DÍA · DÉFICIT DE CARBOS vs SUPERÁVIT CALÓRICO.
 *  - Corto (faltan ≥ 15 g de HC o ≥ 120 kcal): se sugiere un postre saludable que completa los carbos de forma
 *    liviana (arroz con leche proteico, manzana asada, trufas…), ya escalado a lo que falta.
 *  - Pasado (≥ 120 kcal de más): cuánto exactamente (kcal, HC y grasas) y la recomendación clínica sin extremos:
 *    nada de ayunos ni castigos; al día siguiente −150 a −250 kcal (harinas y grasas extra, la proteína y el agua
 *    intactas) o 15-20 min de caminata / NEAT.
 */
export const SHORT_C = 15;
export const SHORT_KCAL = 120;
export const OVER_KCAL = 120;

export interface Totals {
  p: number;
  c: number;
  f: number;
  kcal: number;
}
export interface DessertOption {
  id: string;
  title: string;
  items: FoodItem[];
  steps: string[];
  kcal: number;
  p: number;
  c: number;
  f: number;
}
export interface DayCloseResult {
  kind: 'short' | 'over' | 'ok';
  /** Diferencia objetivo − ingesta (positivo = falta; negativo = de más). */
  gap: Totals;
  desserts: DessertOption[];
  /** Ajuste sugerido del día siguiente (kcal a restar) y minutos de caminata / NEAT extra. */
  nextDayCut: number;
  walkMin: [number, number];
  advice: string[];
}

const tot = (items: { p: number; c: number; f: number }[]): Totals => {
  const t = items.reduce((a, i) => ({ p: a.p + i.p, c: a.c + i.c, f: a.f + i.f }), { p: 0, c: 0, f: 0 });
  return { ...t, kcal: t.p * 4 + t.c * 4 + t.f * 9 };
};
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const r10 = (x: number) => Math.round(x / 10) * 10;

/** Postres saludables escalados para cubrir lo que falta (carbos primero, sin pasarse de kcal). */
export function dessertsFor(plan: Pick<AthletePlan, 'anamnesis' | 'profile'>, gap: Pick<Totals, 'c' | 'kcal'>, n = 3): DessertOption[] {
  const wantC = clamp(gap.c, 15, 45);
  const wantK = clamp(Math.max(gap.kcal, wantC * 4 + 60), 140, 320);
  const p = 10;
  const f = Math.max(3, (wantK - wantC * 4 - p * 4) / 9);
  // Comida «Postre saludable» con el objetivo como ingrediente libre: el plato se escala a esos macros.
  const target: FoodItem = { id: 'gap', food: 'objetivo', grams: 100, p, c: wantC, f, leucine: 0 };
  const meal: Meal = { id: 'postre', name: 'Postre saludable', time: '21:30', day: 'both', role: 'snack', items: [target] };
  const allergies = allergiesOf(plan);
  const out: (DessertOption & { score: number })[] = [];
  for (const d of CATALOG) {
    if (d.category !== 'postre') continue;
    const o = catalogDishForMeal(d.id, meal, plan);
    if (!o || o.items.some((i) => i.foodId && !foodIsSafe(i.foodId, allergies))) continue;
    const t = tot(o.items);
    out.push({ id: d.id, title: o.title, items: o.items, steps: o.steps, ...t, score: Math.abs(t.c - wantC) * 4 + Math.abs(t.kcal - wantK) * 0.5 + Math.max(0, t.kcal - wantK - 60) * 2 + (/ \+ /.test(o.title) ? 80 : 0) });
  }
  return out
    .sort((a, b) => a.score - b.score)
    .slice(0, n)
    .map(({ score: _s, ...o }) => (void _s, o));
}

/** Análisis del cierre del día a partir de lo comido (o planificado) frente al objetivo. */
export function closeDay(plan: Pick<AthletePlan, 'anamnesis' | 'profile'>, target: Totals, eaten: Totals): DayCloseResult {
  const gap: Totals = { p: target.p - eaten.p, c: target.c - eaten.c, f: target.f - eaten.f, kcal: target.kcal - eaten.kcal };
  const base = { gap, desserts: [] as DessertOption[], nextDayCut: 0, walkMin: [15, 20] as [number, number], advice: [] as string[] };
  if (-gap.kcal >= OVER_KCAL) {
    const over = -gap.kcal;
    const cut = clamp(r10(over / 2), 150, 250);
    const parts = [gap.c < -5 ? `${Math.round(-gap.c)} g de carbohidratos` : '', gap.f < -3 ? `${Math.round(-gap.f)} g de grasas` : ''].filter(Boolean);
    return {
      ...base,
      kind: 'over',
      nextDayCut: cut,
      advice: [
        `Te pasaste ${Math.round(over)} kcal del objetivo de hoy${parts.length ? ` (${parts.join(' y ')} de más)` : ''}.`,
        `Mañana bajá suavemente ${cut} kcal: menos harinas y grasas extra (pan, aceite, frutos secos o dulces), con la proteína y la hidratación intactas.`,
        'O sumá 15-20 minutos de caminata / movimiento extra (NEAT) hoy o mañana.',
        'Sin ayunos ni días de castigo: aumentan el rebote y te quitan rendimiento. Un día no arruina el proceso; la constancia sí lo construye.',
      ],
    };
  }
  if (gap.c >= SHORT_C || gap.kcal >= SHORT_KCAL) {
    return {
      ...base,
      kind: 'short',
      desserts: dessertsFor(plan, gap),
      advice: [`Te faltan ${Math.max(0, Math.round(gap.c))} g de carbohidratos y ${Math.max(0, Math.round(gap.kcal))} kcal para cerrar el día: un postre saludable lo completa de forma liviana.`],
    };
  }
  return { ...base, kind: 'ok' };
}

/** Cierre del día planificado en el Builder (todas las comidas del día). */
export function closePlannedDay(plan: AthletePlan, d: DayMode): DayCloseResult {
  const t = computeTelemetry(plan);
  const target = d === 'on' ? { ...t.gramsOn, kcal: t.kcalOn } : { ...t.gramsOff, kcal: t.kcalOff };
  const got = dayTotals(plan.meals, d);
  return closeDay(plan, target, { p: got.p, c: got.c, f: got.f, kcal: got.kcal });
}
