import { trainingWeekdays } from './bioenergetics';
import { mealMoment, type Moment } from './quickEdit';
import { timeToMinutes } from './schedule';
import type { AthletePlan, DayMode, FoodItem, Meal } from './types';

/**
 * GRILLA SEMANAL: lunes a domingo con su tipo de día (entreno / descanso según los días de entreno del perfil),
 * los totales del día y, por fila, cada comida en orden cronológico con la Opción 1 en corto (plato + kcal).
 * La comparten el Builder y la app del alumno (allí la arma el runtime con la misma lógica).
 */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
export const WD_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
export const WD_LONG = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export type RowKey = 'desayuno' | 'colacion-am' | 'almuerzo' | 'colacion-pm' | 'pre' | 'merienda' | 'colacion-noche' | 'cena';
export const ROW_LABEL: Record<RowKey, string> = {
  desayuno: 'Desayuno',
  'colacion-am': 'Colación',
  almuerzo: 'Almuerzo',
  'colacion-pm': 'Colación de tarde',
  pre: 'Pre-entreno',
  merienda: 'Merienda / Post',
  'colacion-noche': 'Colación',
  cena: 'Cena',
};
const ROW_ORDER: RowKey[] = ['desayuno', 'colacion-am', 'almuerzo', 'colacion-pm', 'pre', 'merienda', 'colacion-noche', 'cena'];

const eaten = (items: FoodItem[]) => items.filter((i) => i.foodId !== 'isotonica');
const tot = (items: FoodItem[]) => eaten(items).reduce((a, i) => ({ p: a.p + i.p, c: a.c + i.c, f: a.f + i.f }), { p: 0, c: 0, f: 0 });
const kcal = (t: { p: number; c: number; f: number }) => t.p * 4 + t.c * 4 + t.f * 9;

/** Nombre corto del plato para la celda: sin módulos («+ miel»), sin «(o …)» y sin el postre. */
export function shortDish(title: string | undefined, items: FoodItem[]) {
  const t = (title ?? '').split(' + ')[0].replace(/\s*\(o [^)]*\)/g, '').trim();
  if (t) return t;
  return [...items].sort((a, b) => b.grams - a.grams).slice(0, 2).map((i) => i.food.split(' (')[0]).join(' con ');
}

/** Fila de la grilla para una comida (las colaciones se separan por momento del día). */
export function rowOf(meal: Meal, plan: Pick<AthletePlan, 'profile'>, day: DayMode, lunchAt = 13 * 60): RowKey {
  const m: Moment = mealMoment(meal, plan, day);
  if (m === 'desayuno' || m === 'almuerzo' || m === 'cena' || m === 'pre') return m;
  if (m === 'post' || m === 'merienda') return 'merienda';
  if (m === 'postre') return 'cena';
  const t = timeToMinutes(meal.time);
  if (t < lunchAt) return 'colacion-am';
  return t >= 19 * 60 + 30 ? 'colacion-noche' : 'colacion-pm';
}

export interface WeekCell {
  meal: Meal;
  time: string;
  dish: string;
  kcal: number;
  hasAlts: boolean;
}
export interface WeekDay {
  wd: number;
  short: string;
  long: string;
  mode: DayMode;
  kcal: number;
  p: number;
  c: number;
  f: number;
}
export interface WeekGrid {
  days: WeekDay[];
  rows: { key: RowKey; label: string; cells: (WeekCell | null)[] }[];
}

/** Comidas de un tipo de día, en orden cronológico. */
export const mealsOfMode = (plan: Pick<AthletePlan, 'meals'>, mode: DayMode) =>
  plan.meals.filter((m) => m.day === mode || m.day === 'both').sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));

export function buildWeekGrid(plan: Pick<AthletePlan, 'meals' | 'profile'>): WeekGrid {
  const on = new Set(trainingWeekdays(plan.profile));
  const hasOn = plan.meals.some((m) => m.day !== 'off');
  const hasOff = plan.meals.some((m) => m.day !== 'on');
  const modeOf = (wd: number): DayMode => (on.has(wd) ? (hasOn ? 'on' : 'off') : hasOff ? 'off' : 'on');
  const byMode: Record<DayMode, Map<RowKey, WeekCell>> = { on: new Map(), off: new Map() };
  const totals: Record<DayMode, { p: number; c: number; f: number }> = { on: { p: 0, c: 0, f: 0 }, off: { p: 0, c: 0, f: 0 } };
  for (const mode of ['on', 'off'] as const) {
    const ms = mealsOfMode(plan, mode);
    const lunch = ms.find((m) => m.role === 'lunch');
    const lunchAt = lunch ? timeToMinutes(lunch.time) : 13 * 60;
    for (const meal of ms) {
      const t = tot(meal.items);
      totals[mode] = { p: totals[mode].p + t.p, c: totals[mode].c + t.c, f: totals[mode].f + t.f };
      const key = rowOf(meal, plan, mode, lunchAt);
      const prev = byMode[mode].get(key);
      // Dos comidas en la misma fila (raro): queda la primera y la otra pasa a la fila libre más cercana.
      const cell: WeekCell = { meal, time: meal.time, dish: shortDish(meal.title, meal.items), kcal: Math.round(kcal(t)), hasAlts: !!meal.alts?.length };
      if (!prev) byMode[mode].set(key, cell);
      else {
        const free = ROW_ORDER.slice(ROW_ORDER.indexOf(key) + 1).find((k) => !byMode[mode].has(k) && k.startsWith('colacion'));
        if (free) byMode[mode].set(free, cell);
      }
    }
  }
  const days: WeekDay[] = WEEK_ORDER.map((wd) => {
    const mode = modeOf(wd);
    const t = totals[mode];
    return { wd, short: WD_SHORT[wd], long: WD_LONG[wd], mode, kcal: Math.round(kcal(t)), p: Math.round(t.p), c: Math.round(t.c), f: Math.round(t.f) };
  });
  const rows = ROW_ORDER.filter((k) => byMode.on.has(k) || byMode.off.has(k)).map((key) => ({
    key,
    label: ROW_LABEL[key],
    cells: days.map((d) => byMode[d.mode].get(key) ?? null),
  }));
  return { days, rows };
}
