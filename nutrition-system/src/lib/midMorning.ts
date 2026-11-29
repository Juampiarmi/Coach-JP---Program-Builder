import { allergiesOf, protocolOf } from './allergens';
import { balancePlan } from './balance';
import { bestCatalogFor, previewAssign } from './bankAssign';
import { dayTotals, mealsForDay } from './bioenergetics';
import { FOOD_BY_ID, macrosFor, snapUnit } from './foods';
import { fitAltsToMain } from './menuOptions';
import { portionCap, withCapSex } from './portionCaps';
import { timeToMinutes } from './schedule';
import { uid } from './seed';
import type { AthletePlan, DayMode, FoodItem, Meal } from './types';

/**
 * COLACIÓN DE MEDIA MAÑANA ON / OFF (Cronobiología y horarios, por día de entreno y de descanso).
 * Al desactivarla desaparece de ese día (Builder, app y lista de compras) y sus kcal y macros se reparten en
 * forma proporcional entre las comidas que quedan; el cierre fino del día vuelve a dar el 100 % del objetivo.
 */
export const MID_NAME = 'Colación de media mañana';

/** ¿Es la colación de media mañana? (nombre o colación entre las 9 y las 12). */
export function isMidMorning(m: Pick<Meal, 'name' | 'role' | 'time'>) {
  if (/media ma[ñn]ana/i.test(m.name)) return true;
  const t = timeToMinutes(m.time);
  return m.role === 'snack' && t >= 9 * 60 && t < 12 * 60 && !/merienda|tarde/i.test(m.name);
}

/** Días en que la colación de media mañana está excluida. */
export const midOffDays = (plan: Pick<AthletePlan, 'anamnesis'>): DayMode[] => (plan.anamnesis?.noMidMorning ?? []).filter((d): d is DayMode => d === 'on' || d === 'off');

const other = (d: DayMode): DayMode => (d === 'on' ? 'off' : 'on');

function scaleItem(it: FoodItem, k: number, ctx: { sex: 'F' | 'M'; role: Meal['role'] }): FoodItem {
  if (!(it.grams > 0) || k === 1) return it;
  if (it.foodId && FOOD_BY_ID[it.foodId]) {
    const cap = portionCap(it.foodId, ctx).max;
    const grams = Math.min(cap, snapUnit(it.foodId, it.grams * k));
    return { ...it, grams, ...macrosFor(it.foodId, grams)! };
  }
  const r = (x: number) => Math.round(x * 10) / 10;
  return { ...it, grams: Math.round(it.grams * k), p: r(it.p * k), c: r(it.c * k), f: r(it.f * k), leucine: r(it.leucine * k) };
}

/**
 * Quita la colación de media mañana del día `d`. Una comida compartida por los dos días («Todos los días») se
 * separa en entreno / descanso para poder repartir sólo en el día afectado. Devuelve cuántas se quitaron.
 */
export function excludeMidMorning(plan: AthletePlan, d: DayMode): { plan: AthletePlan; removed: number } {
  const mids = mealsForDay(plan.meals, d).filter(isMidMorning);
  if (!mids.length) return { plan, removed: 0 };
  const before = dayTotals(plan.meals, d);
  const midIds = new Set(mids.map((m) => m.id));
  // Comidas de ese día: las compartidas se duplican (una para cada día) para no tocar el otro día.
  const meals: Meal[] = [];
  for (const m of plan.meals) {
    if (midIds.has(m.id)) {
      if (m.day === 'both') meals.push({ ...m, day: other(d) });
      continue;
    }
    if (m.day === 'both') {
      meals.push({ ...m, day: other(d) });
      meals.push({ ...m, id: uid(), day: d, items: m.items.map((i) => ({ ...i, id: uid() })), alts: m.alts?.map((a) => ({ ...a, items: a.items.map((i) => ({ ...i, id: uid() })) })) });
    } else meals.push(m);
  }
  // Reparto proporcional: cada comida activa del día crece en la misma proporción de kcal.
  const after = dayTotals(meals, d);
  const k = after.kcal > 0 ? before.kcal / after.kcal : 1;
  const scaled = withCapSex(plan.profile.sex, () =>
    meals.map((m) => (m.day === d ? fitAltsToMain({ ...m, items: m.items.map((i) => scaleItem(i, k, { sex: plan.profile.sex, role: m.role })) }) : m)),
  );
  // Cierre fino (respeta Keto / Low Carb y topes): el día vuelve al 100 % del objetivo.
  return { plan: balancePlan({ ...plan, meals: scaled }).plan, removed: mids.length };
}

/** Vuelve a incluir la colación de media mañana en el día `d` (plato del Recetario apto) y recierra el día. */
export function includeMidMorning(plan: AthletePlan, d: DayMode): AthletePlan {
  if (mealsForDay(plan.meals, d).some(isMidMorning)) return plan;
  const day = mealsForDay(plan.meals, d);
  const breakfast = day.find((m) => m.role === 'breakfast');
  const lunch = day.find((m) => m.role === 'lunch');
  const bt = breakfast ? timeToMinutes(breakfast.time) : 7 * 60 + 30;
  const lt = lunch ? timeToMinutes(lunch.time) : 13 * 60;
  const at = Math.round((bt + lt) / 2 / 15) * 15;
  const time = `${String(Math.floor(at / 60)).padStart(2, '0')}:${String(at % 60).padStart(2, '0')}`;
  const empty: Meal = { id: uid(), name: MID_NAME, time, day: d, role: 'snack', items: [] };
  const src = bestCatalogFor(empty, plan);
  const opt = src ? previewAssign(src, empty, plan) : null;
  const meal: Meal = opt ? { ...empty, title: opt.title, steps: opt.steps, yieldInfo: opt.yieldInfo, items: opt.items.map((i) => ({ ...i, id: uid() })) } : empty;
  // El día se recierra: el resto de las comidas cede lo que suma la colación.
  const total = dayTotals(plan.meals, d).kcal;
  const add = meal.items.reduce((a, i) => a + i.p * 4 + i.c * 4 + i.f * 9, 0);
  const k = total > 0 ? Math.max(0.6, (total - add) / total) : 1;
  const meals: Meal[] = [];
  for (const m of plan.meals) {
    if (m.day === 'both') {
      meals.push({ ...m, day: other(d) });
      meals.push({ ...m, id: uid(), day: d, items: m.items.map((i) => ({ ...i, id: uid() })), alts: m.alts?.map((a) => ({ ...a, items: a.items.map((i) => ({ ...i, id: uid() })) })) });
    } else meals.push(m);
  }
  const scaled = withCapSex(plan.profile.sex, () => meals.map((m) => (m.day === d ? fitAltsToMain({ ...m, items: m.items.map((i) => scaleItem(i, k, { sex: plan.profile.sex, role: m.role })) }) : m)));
  return balancePlan({ ...plan, meals: [...scaled, meal] }).plan;
}

/**
 * Sin colación de media mañana los dos días: se quita sin separar las comidas compartidas (cada una crece en la
 * proporción media de los dos días) y el cierre fino ajusta cada día a su objetivo.
 */
export function excludeMidMorningBoth(plan: AthletePlan): { plan: AthletePlan; removed: number } {
  const mids = plan.meals.filter(isMidMorning);
  if (!mids.length) return { plan, removed: 0 };
  const ids = new Set(mids.map((m) => m.id));
  const kept = plan.meals.filter((m) => !ids.has(m.id));
  const k: Record<DayMode, number> = { on: 1, off: 1 };
  for (const d of ['on', 'off'] as const) {
    const a = dayTotals(kept, d).kcal;
    k[d] = a > 0 ? dayTotals(plan.meals, d).kcal / a : 1;
  }
  const scaled = withCapSex(plan.profile.sex, () =>
    kept.map((m) => fitAltsToMain({ ...m, items: m.items.map((i) => scaleItem(i, m.day === 'both' ? (k.on + k.off) / 2 : k[m.day], { sex: plan.profile.sex, role: m.role })) })),
  );
  return { plan: balancePlan({ ...plan, meals: scaled }).plan, removed: mids.length };
}

/** Aplica las exclusiones guardadas (al generar o asignar un plan nuevo). */
export function applyMidMorningPrefs(plan: AthletePlan): AthletePlan {
  const off = midOffDays(plan);
  if (off.length === 2) return excludeMidMorningBoth(plan).plan;
  return off.length ? excludeMidMorning(plan, off[0]).plan : plan;
}

// ---------------------------------------------------------------------------------------------------------
// REPARTO DE MACROS POR PORCENTAJES (ej. 40 % HC / 30 % P / 30 % G) sobre las kcal del día.
// ---------------------------------------------------------------------------------------------------------
export interface MacroPct {
  p: number;
  c: number;
  f: number;
}

/** Porcentajes actuales (enteros que suman 100) a partir de los gramos del día. */
export function pctOf(g: { p: number; c: number; f: number }): MacroPct {
  const kcal = g.p * 4 + g.c * 4 + g.f * 9;
  if (!(kcal > 0)) return { p: 30, c: 40, f: 30 };
  const p = Math.round((g.p * 400) / kcal);
  const c = Math.round((g.c * 400) / kcal);
  return { p, c, f: 100 - p - c };
}

/** Techo de carbohidratos por protocolo (g/día totales). */
export const PROTOCOL_CARB_MAX = { keto: 50, lowcarb: 100 } as const;

/**
 * Gramos y g/kg del día a partir de un reparto porcentual (debe sumar 100) y las kcal objetivo. En Keto /
 * Low Carb los carbohidratos no pasan su techo: lo que sobra va a grasas (las kcal no cambian).
 */
export function macrosFromPct(kcal: number, pct: MacroPct, weightKg: number, plan?: Pick<AthletePlan, 'anamnesis'>) {
  const sum = pct.p + pct.c + pct.f;
  if (Math.abs(sum - 100) > 0.5) return { ok: false as const, sum, msg: `La suma da ${Math.round(sum)} %: tiene que ser 100 %.` };
  let p = (kcal * pct.p) / 400;
  let c = (kcal * pct.c) / 400;
  let f = (kcal * pct.f) / 900;
  let msg = '';
  const proto = plan ? protocolOf(allergiesOf(plan)) : null;
  if (proto && c > PROTOCOL_CARB_MAX[proto]) {
    const cap = PROTOCOL_CARB_MAX[proto];
    f += ((c - cap) * 4) / 9;
    c = cap;
    msg = `Protocolo ${proto === 'keto' ? 'Keto' : 'Low Carb'}: los carbohidratos quedan en ${cap} g (techo del protocolo) y el resto pasa a grasas.`;
  }
  const r2 = (x: number) => Math.round(x * 100) / 100;
  const grams = { p: Math.round(p), c: Math.round(c), f: Math.round(f) };
  return { ok: true as const, sum, msg, grams, gkg: { p: r2(p / weightKg), c: r2(c / weightKg), f: r2(f / weightKg) } };
}
