import { trainingOf } from './agenda';
import { allergiesOf, protocolOf } from './allergens';
import { bestCatalogFor, totalsOf, type BankSource } from './bankAssign';
import { computeTelemetry, dayTotals } from './bioenergetics';
import { CATALOG } from './catalog';
import { FOOD_BY_ID, macrosFor, snapUnit, unitStep } from './foods';
import { fitAltsToMain } from './menuOptions';
import { catalogDishForMeal, categoryFits, isDessertMeal, PRE_FAT_MAX, SNACK_KCAL } from './planBank';
import { MAIN_MEAT_FLOOR, MAIN_MEATS, portionCap, withCapSex } from './portionCaps';
import { timeToMinutes } from './schedule';
import type { AthletePlan, DayMode, FoodItem, Meal } from './types';

/**
 * VISTA RÁPIDA DEL DÍA (Builder): momento de cada comida respecto del entreno, avisos clínicos y los ajustes de una
 * sola comida (gramos al día o regenerarla con el Banco), sin tocar el resto del plan.
 */

export type Moment = 'desayuno' | 'almuerzo' | 'cena' | 'pre' | 'post' | 'colacion' | 'merienda' | 'postre';
export const MOMENT_LABEL: Record<Moment, string> = {
  desayuno: 'Desayuno',
  almuerzo: 'Almuerzo',
  cena: 'Cena',
  pre: 'Pre-entreno',
  post: 'Post-entreno',
  colacion: 'Colación',
  merienda: 'Merienda',
  postre: 'Postre',
};

const kcalOf = (t: { p: number; c: number; f: number }) => t.p * 4 + t.c * 4 + t.f * 9;
/** Lo que se come (la isotónica es para tomar durante el entreno). */
const eaten = (items: FoodItem[]) => items.filter((i) => i.foodId !== 'isotonica');

/** Momento de la comida en el día que se mira (el entreno sólo cuenta el día de entreno). */
export function mealMoment(meal: Meal, plan: Pick<AthletePlan, 'profile'>, day: DayMode): Moment {
  if (isDessertMeal(meal)) return 'postre';
  if (meal.role === 'breakfast') return 'desayuno';
  if (meal.role === 'lunch') return 'almuerzo';
  if (meal.role === 'dinner') return 'cena';
  const t = timeToMinutes(meal.time);
  const tr = trainingOf(plan.profile);
  if (day === 'on') {
    if (meal.role === 'peri' || meal.role === 'post' || /antes de entrenar|pre-?entreno/i.test(meal.name)) if (t <= tr.start) return 'pre';
    if (t < tr.start && tr.start - t <= 120) return 'pre';
    if (t >= tr.end && t <= tr.end + 120) return 'post';
  }
  return /merienda/i.test(meal.name) ? 'merienda' : 'colacion';
}

/** La cena trae su postre adentro (opción del banco «… + postre: …»). */
export const hasDessert = (meal: Meal) => /\+ postre:/i.test(meal.title ?? '');

/** Tope de energía de una colación según el momento (mismo criterio que el generador). */
export function snackCap(plan: Pick<AthletePlan, 'profile'>, moment: Moment, dayKcal: number) {
  const s = SNACK_KCAL[plan.profile.sex];
  if (moment === 'pre') return Math.max(s.pre, dayKcal * 0.09);
  if (moment === 'post') return Math.max(s.post, dayKcal * 0.22);
  return Math.max(s.snack, dayKcal * 0.15);
}

export interface MealFlag {
  level: 'warn' | 'info';
  text: string;
}

/** Avisos clínicos de una comida (los mismos criterios de la auditoría del generador). */
export function mealFlags(meal: Meal, plan: AthletePlan, day: DayMode): MealFlag[] {
  const out: MealFlag[] = [];
  const m = mealMoment(meal, plan, day);
  const t = totalsOf(meal.items);
  const k = kcalOf(totalsOf(eaten(meal.items)));
  const tel = computeTelemetry(plan);
  const dayKcal = day === 'on' ? tel.kcalOn : tel.kcalOff;
  const diet = protocolOf(allergiesOf(plan));
  const w = plan.profile.weightKg;
  if (m === 'pre' || m === 'post' || m === 'colacion' || m === 'merienda') {
    const cap = snackCap(plan, m === 'pre' && diet ? 'colacion' : m, dayKcal);
    if (k > cap * 1.05) out.push({ level: 'warn', text: `Grande para una colación: ${Math.round(k)} kcal (tope ${Math.round(cap)})` });
    if (meal.items.some((i) => MAIN_MEATS.has(i.foodId ?? '') && i.grams >= 100) && meal.items.some((i) => ['arroz', 'yamani', 'fideos', 'fideos-integrales', 'papa', 'batata', 'quinoa'].includes(i.foodId ?? '') && i.grams >= 150))
      out.push({ level: 'warn', text: 'Es un plato principal en un espacio de colación' });
  }
  if (m === 'pre' && !diet) {
    if (t.f > PRE_FAT_MAX + 0.5) out.push({ level: 'warn', text: `Antes de entrenar con ${Math.round(t.f)} g de grasa (mejor ≤ ${PRE_FAT_MAX} g)` });
    if (meal.items.some((i) => ['lentejas', 'garbanzos', 'porotos'].includes(i.foodId ?? ''))) out.push({ level: 'warn', text: 'Legumbres antes de entrenar (pesadas)' });
  }
  if (m === 'post') {
    if (t.p < Math.min(0.25 * w, 20)) out.push({ level: 'warn', text: `Post-entreno con ${Math.round(t.p)} g de proteína (≥ ${Math.round(Math.min(0.25 * w, 20))} g)` });
    if (!diet && t.c < 0.6 * w) out.push({ level: 'info', text: `Post-entreno con ${Math.round(t.c)} g de carbos (≥ ${Math.round(0.6 * w)} g repone mejor)` });
  }
  if ((m === 'cena' || timeToMinutes(meal.time) >= 19 * 60 + 30) && /\bmate\b|caf[eé]/i.test(meal.title ?? '')) out.push({ level: 'warn', text: 'Mate o café de noche' });
  if (m === 'desayuno' && meal.items.some((i) => MAIN_MEATS.has(i.foodId ?? '') && i.grams >= 80)) out.push({ level: 'info', text: 'Carne de plato principal en el desayuno' });
  return out;
}

/** Fuente de macro de un ingrediente (las verduras no se tocan al ajustar). */
function anchorOf(i: FoodItem): 'p' | 'c' | 'f' | null {
  const ref = i.foodId ? FOOD_BY_ID[i.foodId] : undefined;
  if (!ref || ref.group === 'veg') return null;
  const t = { p: ref.p * 4, c: ref.c * 4, f: ref.f * 9 };
  return t.p >= t.c && t.p >= t.f ? 'p' : t.c >= t.f ? 'c' : 'f';
}

function regrams(i: FoodItem, grams: number): FoodItem {
  if (i.foodId && unitStep(i.foodId) !== 5) grams = snapUnit(i.foodId, grams);
  const mac = i.foodId ? macrosFor(i.foodId, grams) : null;
  return mac ? { ...i, grams, ...mac } : i;
}

/**
 * «Ajustar gramos»: lleva el día a sus calorías moviendo SÓLO esta comida (primero carbos, después grasas y por
 * último la proteína), cada ingrediente dentro de su tope y su piso, y una colación nunca más allá de su tope.
 * Devuelve el plan nuevo y cuántas kcal movió.
 */
export function fitMealToDay(plan: AthletePlan, mealId: string): { plan: AthletePlan; moved: number; gap: number } {
  const meal = plan.meals.find((m) => m.id === mealId);
  if (!meal) return { plan, moved: 0, gap: 0 };
  const day: DayMode = meal.day === 'off' ? 'off' : 'on';
  const tel = computeTelemetry(plan);
  const target = day === 'on' ? tel.kcalOn : tel.kcalOff;
  const gap = target - dayTotals(plan.meals, day).kcal;
  const moment = mealMoment(meal, plan, day);
  const snack = ['pre', 'post', 'colacion', 'merienda'].includes(moment);
  const room = snack ? snackCap(plan, moment, target) - kcalOf(totalsOf(eaten(meal.items))) : Infinity;
  let left = gap > 0 ? Math.min(gap, Math.max(0, room)) : gap;
  const sex = plan.profile.sex;
  let items = meal.items.map((i) => ({ ...i }));
  withCapSex(sex, () => {
    for (const k of ['c', 'f', 'p'] as const) {
      for (let pass = 0; pass < 3 && Math.abs(left) > 15; pass++) {
        const pool = items.filter((i) => anchorOf(i) === k && i.grams > 0);
        if (!pool.length) break;
        const share = left / pool.length;
        for (const it of pool) {
          const ref = FOOD_BY_ID[it.foodId!];
          const kpg = kcalOf(ref) / 100;
          if (!(kpg > 0)) continue;
          const cap = portionCap(it.foodId, { sex, role: meal.role });
          const floor = MAIN_MEATS.has(it.foodId!) && (meal.role === 'lunch' || meal.role === 'dinner') ? MAIN_MEAT_FLOOR[sex] : cap.min;
          const want = Math.round((it.grams + share / kpg) / 5) * 5;
          const g = Math.max(Math.min(floor, it.grams), Math.min(cap.max, want));
          const next = regrams(it, g);
          const delta = kcalOf(next) - kcalOf(it);
          if (!delta) continue;
          items = items.map((x) => (x.id === it.id ? next : x));
          left -= delta;
        }
      }
    }
  });
  const moved = kcalOf(totalsOf(items)) - kcalOf(totalsOf(meal.items));
  if (Math.abs(moved) < 1) return { plan, moved: 0, gap };
  const next = fitAltsToMain({ ...meal, items });
  return { plan: { ...plan, meals: plan.meals.map((m) => (m.id === mealId ? next : m)), updatedAt: Date.now() }, moved, gap };
}

/**
 * «Regenerar»: el plato del Recetario más cercano a lo que aporta hoy la comida que NO sea el actual (otro plato
 * distinto cada vez), apto para el alumno y para el momento (nada pesado antes de entrenar).
 */
export function regenerateSource(meal: Meal, plan: AthletePlan, day: DayMode): BankSource | null {
  const t = totalsOf(meal.items);
  const moment = mealMoment(meal, plan, day);
  const cur = (meal.title ?? '').toLowerCase().split(' + ')[0];
  let best: { id: string; score: number } | null = null;
  for (const d of CATALOG) {
    if (!categoryFits(d.category, meal)) continue;
    const o = catalogDishForMeal(d.id, meal, plan);
    if (!o || o.title.toLowerCase().split(' + ')[0] === cur) continue;
    const u = totalsOf(o.items);
    if (moment === 'pre' && u.f > PRE_FAT_MAX + 2) continue;
    const score = t.kcal > 50 ? Math.abs(u.kcal - t.kcal) / t.kcal + (Math.abs(u.p - t.p) / Math.max(1, t.p)) * 1.5 : 0;
    if (!best || score < best.score) best = { id: d.id, score };
  }
  return best ? { kind: 'catalog', id: best.id } : bestCatalogFor(meal, plan);
}

/** Ingredientes principales de la comida (de más a menos gramos), para la tarjeta compacta. */
export const mainIngredients = (items: FoodItem[]) => [...items].filter((i) => i.grams > 0).sort((a, b) => b.grams - a.grams);
