import { FOOD_BY_ID } from './foods';
import { portionCap } from './portionCaps';
import { itemFromFood } from './seed';
import type { FoodItem, MealRole, Sex } from './types';

/**
 * REBOZADO / EMPANADO (milanesas, suprema, nuggets): el pan rallado no es «pechuga a la plancha». Por cada 100 g de
 * carne / pescado / soja cocidos quedan adheridos ~12 g de pan rallado (≈ 9 g de HC); frita, además absorbe ~8 g de
 * aceite. Esos carbos se cuentan como cualquier otro ingrediente y se DESCUENTAN de la guarnición de almidón (arroz,
 * papa, puré, fideos, batata) para que el plato quede con los mismos HC y kcal que la versión sin rebozar.
 */
export const BREADED_RE = /milanes|rebozad|empanad[oa]s?\b(?! de)|apanad|nugget|suprema/i;
export const FRIED_RE = /\bfrit[oa]s?\b|a la sart[eé]n con aceite/i;
/** Pan rallado adherido por gramo de proteína cocida (al horno o frita). */
export const BREAD_RATIO = 0.12;
/** Aceite absorbido por gramo en la versión frita (al horno: rocío vegetal, despreciable). */
export const FRY_OIL_RATIO = 0.08;
/** Lo que se reboza: carnes, pollo, pescado, soja, tofu. */
export const COATABLE = new Set(['pollo', 'nalga', 'cuadril', 'lomo', 'merluza', 'picada', 'cerdo', 'soja-texturizada', 'tofu', 'salmon']);
/** Rebozadores: pan rallado (o harina de arroz / pan rallado sin TACC en la versión apta celíacos). */
export const COAT_IDS = new Set(['pan-rallado', 'harina-arroz', 'pan-rallado-sin-tacc']);
/** Guarniciones de almidón que se achican para compensar el rebozado. */
export const SIDE_STARCH = ['arroz', 'yamani', 'arroz-integral', 'papa', 'batata', 'fideos', 'fideos-integrales', 'fideos-sin-tacc', 'quinoa', 'polenta', 'noquis'];

export const coatGrams = (proteinGrams: number) => (proteinGrams > 0 ? Math.max(10, Math.round((proteinGrams * BREAD_RATIO) / 5) * 5) : 0);
export const fryOilGrams = (proteinGrams: number) => (proteinGrams > 0 ? Math.max(5, Math.round(proteinGrams * FRY_OIL_RATIO)) : 0);

const name = (id: string) => (FOOD_BY_ID[id]?.name ?? id).split(' (')[0].toLowerCase().replace(/\btacc\b/, 'TACC');
const carbsOf = (id: string, g: number) => ((FOOD_BY_ID[id]?.c ?? 0) * g) / 100;

/** ¿Es un plato rebozado? (por el nombre o porque ya lleva pan rallado). */
export const isBreaded = (title: string | undefined, items: { foodId?: string; grams: number }[]) =>
  BREADED_RE.test(title ?? '') || items.some((i) => i.foodId === 'pan-rallado' && i.grams > 0);

export interface BreadingInfo {
  /** Rebozador usado y sus gramos. */
  coatId: string;
  coat: number;
  /** HC del rebozado. */
  carbs: number;
  /** Aceite absorbido (frita). */
  oil: number;
  fried: boolean;
  /** Guarnición de almidón y cuántos gramos menos lleva frente al mismo plato sin rebozar. */
  sideId?: string;
  sideCut: number;
  /** Nota para la tarjeta de la comida. */
  note: string;
}

/** Datos del rebozado de un plato ya armado (null si no es rebozado). */
export function breadingInfo(title: string | undefined, items: FoodItem[]): BreadingInfo | null {
  if (!isBreaded(title, items)) return null;
  const coatIt = items.find((i) => i.foodId && COAT_IDS.has(i.foodId) && i.grams > 0);
  if (!coatIt?.foodId) return null;
  const fried = FRIED_RE.test(title ?? '');
  const carbs = carbsOf(coatIt.foodId, coatIt.grams);
  const side = items.filter((i) => i.foodId && SIDE_STARCH.includes(i.foodId) && i.grams > 0).sort((a, b) => b.grams - a.grams)[0];
  const sideCut = side?.foodId ? Math.round(carbs / ((FOOD_BY_ID[side.foodId].c || 1) / 100) / 5) * 5 : 0;
  const oil = fried ? items.filter((i) => i.foodId === 'aceite-fritura').reduce((a, i) => a + i.grams, 0) : 0;
  const note =
    `Rebozado ${fried ? 'frito' : 'al horno'}: ${Math.round(coatIt.grams)} g de ${name(coatIt.foodId)} (${Math.round(carbs)} g de HC)` +
    (fried && oil ? ` + ${oil} g de aceite absorbido` : '') +
    ' ya contados en los macros' +
    (side?.foodId && sideCut > 0 ? `; la guarnición de ${name(side.foodId)} va ${sideCut} g más chica que con la proteína a la plancha.` : '.');
  return { coatId: coatIt.foodId, coat: coatIt.grams, carbs, oil, fried, sideId: side?.foodId, sideCut, note };
}

const NOTE_RE = /^Rebozado (al horno|frito):/;
/** Pasos con la nota del rebozado al final (reemplaza la anterior, nunca la repite). */
export function withBreadingNote(steps: string[] | undefined, title: string | undefined, items: FoodItem[]): string[] | undefined {
  const info = breadingInfo(title, items);
  const rest = (steps ?? []).filter((s) => !NOTE_RE.test(s));
  if (!info) return steps ? rest : steps;
  return [...rest, info.note];
}

/**
 * Sincroniza el rebozado tras un cambio manual (gramos de la carne, reemplazo de la proteína o de la guarnición):
 * el pan rallado sigue a la proteína (12 g / 100 g) y la diferencia de HC se descuenta (o se devuelve) a la
 * guarnición de almidón, que nunca baja de su porción mínima. Frita: el aceite absorbido sigue a la proteína.
 */
export function syncBreading(title: string | undefined, items: FoodItem[], ctx: { sex?: Sex; role?: MealRole } = {}): FoodItem[] {
  if (!isBreaded(title, items)) return items;
  const meat = items.filter((i) => i.foodId && COATABLE.has(i.foodId) && i.grams > 0).sort((a, b) => b.grams - a.grams)[0];
  if (!meat) return items;
  const coatIt = items.find((i) => i.foodId && COAT_IDS.has(i.foodId));
  const coatId = coatIt?.foodId ?? 'pan-rallado';
  const want = coatGrams(meat.grams);
  const cur = coatIt?.grams ?? 0;
  let out = items;
  if (want !== cur) {
    const nextCoat = { ...itemFromFood(coatId, want), id: coatIt?.id ?? `${meat.id}-coat` };
    out = coatIt ? out.map((i) => (i === coatIt ? nextCoat : i)) : [...out, nextCoat];
    // La diferencia de HC sale de la guarnición de almidón (mismos HC del plato).
    const dc = carbsOf(coatId, want) - carbsOf(coatId, cur);
    const side = out.filter((i) => i.foodId && SIDE_STARCH.includes(i.foodId) && i.grams > 0).sort((a, b) => b.grams - a.grams)[0];
    if (side?.foodId && Math.abs(dc) >= 1) {
      const per = (FOOD_BY_ID[side.foodId].c || 1) / 100;
      const min = portionCap(side.foodId, { sex: ctx.sex, role: ctx.role }).min;
      const g = Math.max(min, Math.round((side.grams - dc / per) / 5) * 5);
      if (g !== side.grams) out = out.map((i) => (i === side ? { ...itemFromFood(side.foodId!, g), id: side.id } : i));
    }
  }
  if (FRIED_RE.test(title ?? '')) {
    const oilIt = out.find((i) => i.foodId === 'aceite-fritura');
    const og = fryOilGrams(meat.grams);
    if (!oilIt) out = [...out, { ...itemFromFood('aceite-fritura', og), id: `${meat.id}-oil` }];
    else if (oilIt.grams !== og) out = out.map((i) => (i === oilIt ? { ...itemFromFood('aceite-fritura', og), id: oilIt.id } : i));
  }
  return out;
}

/** Una comida (u opción) con el rebozado sincronizado y la nota al día en sus pasos. */
export function fixBreading<T extends { title?: string; items: FoodItem[]; steps?: string[] }>(o: T, ctx: { sex?: Sex; role?: MealRole } = {}): T {
  if (!isBreaded(o.title, o.items)) return o;
  const items = syncBreading(o.title, o.items, ctx);
  const steps = withBreadingNote(o.steps, o.title, items);
  return items === o.items && (steps ?? []).join('|') === (o.steps ?? []).join('|') ? o : { ...o, items, steps };
}
