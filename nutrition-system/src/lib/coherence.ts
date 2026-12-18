import { FOOD_BY_ID } from './foods';
import type { FoodItem, MealRole } from './types';

/**
 * COHERENCIA DE UN PLATO: que el título no prometa lo que no está, que no aparezcan comodines fuera de lugar
 * (ensalada en el desayuno, bebida de soja sin restricción, 300 g de frutillas), que un plato principal tenga una
 * sola fuente de carbo y una sola guarnición, y que los pasos no mezclen dulce y salado. Lo usan las pruebas
 * automáticas y la reparación de planes (protocolo / alergias) para decidir si una opción hay que rehacerla.
 */

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Lo que promete el título → alimentos que lo cumplen (cualquiera de la lista). */
const PROMISES: [RegExp, string[]][] = [
  [/\bbanana/, ['banana']],
  [/galletas de arroz/, ['galletas-arroz']],
  [/tostadas de arroz/, ['tostadas-arroz', 'galletas-arroz']],
  [/\bmiel\b/, ['miel']],
  [/\bavena\b/, ['avena', 'avena-sin-tacc', 'avena-instantanea', 'harina-avena', 'granola', 'granola-sin-tacc', 'granola-sin-azucar']],
  [/\bgranola\b/, ['granola', 'granola-sin-tacc', 'granola-sin-azucar']],
  [/\btostad[ao]s?\b|\bpan\b|sandwich|sándwich|tostado/, ['pan', 'pan-lactal', 'pan-arabe', 'pan-sin-tacc', 'tostadas-arroz', 'galletas-arroz', 'rapiditas', 'rapiditas-integrales', 'tortillas-maiz']],
  [/\barroz\b/, ['arroz', 'yamani', 'arroz-integral', 'galletas-arroz', 'tostadas-arroz', 'harina-arroz', 'fideos-sin-tacc']],
  [/yamani/, ['yamani']],
  [/quinoa/, ['quinoa']],
  [/\bpapas?\b|\bpure\b/, ['papa', 'calabaza', 'batata', 'noquis']],
  [/batata/, ['batata']],
  [/fideos|tallarines|spaghetti|pasta(?! de man)/, ['fideos', 'fideos-integrales', 'fideos-sin-tacc', 'fideos-legumbres']],
  [/polenta/, ['polenta']],
  [/lentejas/, ['lentejas']],
  [/garbanzos/, ['garbanzos', 'hummus']],
  [/porotos/, ['porotos']],
  [/\bpollo\b|pechuga/, ['pollo']],
  [/\blom(o|ito)\b/, ['lomo']],
  [/peceto|nalga/, ['nalga']],
  [/cuadril|\bbife\b/, ['cuadril', 'lomo', 'nalga']],
  [/carne picada|bolognesa|hamburguesa|albondiga/, ['picada', 'soja-texturizada', 'lentejas', 'cuadril', 'pollo']],
  [/merluza|pescado/, ['merluza']],
  [/\batun\b/, ['atun']],
  [/\bcerdo\b|solomillo/, ['cerdo']],
  [/jamon/, ['jamon']],
  [/\bclaras\b/, ['claras', 'huevo']],
  [/\bhuevos?\b|omelett?e|revuelto/, ['huevo', 'claras']],
  [/\byogur/, ['yogur', 'yogur-proteico', 'yogur-deslactosado', 'yogur-vegetal']],
  [/\bricota\b/, ['ricota']],
  [/queso untable/, ['untable', 'untable-deslactosado']],
  [/\bcafe\b/, []],
  [/\bleche\b(?! proteica)/, ['leche', 'leche-deslactosada', 'bebida-soja', 'bebida-almendra', 'leche-proteica']],
  [/\bpalta\b/, ['palta']],
  [/pasta de mani|\bmani\b/, ['mani', 'mani-tostado']],
  [/\bnueces\b/, ['nueces']],
  [/(?<!bebida de )almendras/, ['almendras']],
  [/frutillas/, ['frutillas']],
  [/manzana/, ['manzana']],
  [/mandarina|naranja/, ['naranja']],
  [/\btofu\b/, ['tofu']],
  [/proteina en polvo|whey|con proteina/, ['whey', 'whey-isolate', 'proteina-vegetal']],
  [/frutos secos/, ['nueces', 'almendras', 'mani', 'mani-tostado', 'semillas']],
  [/semillas/, ['semillas', 'granola-sin-azucar']],
  [/\bquesos?\b(?! untable)/, ['queso-light', 'queso-fetas-light', 'queso-fetas', 'queso-deslactosado', 'cottage', 'untable', 'untable-deslactosado', 'ricota']],
  [/espinaca/, ['espinaca']],
  [/\btomates?\b/, ['tomate']],
  [/zapallito/, ['zapallito', 'zucchini']],
  [/brocoli/, ['brocoli']],
  [/calabaza/, ['calabaza']],
];

/** Palabras del título que nombran ingredientes ausentes («Banana con galletas de arroz» sin banana ni galletas). */
export function missingPromises(title: string, items: Pick<FoodItem, 'foodId' | 'grams'>[]): string[] {
  // «(o manzana)» es una opción del plato, no una promesa.
  const t = norm(title.split(' + postre:')[0]).replace(/\(o [^)]*\)/g, '');
  const have = new Set(items.filter((i) => i.grams > 0).map((i) => i.foodId ?? ''));
  const out: string[] = [];
  for (const [re, ids] of PROMISES) {
    if (!ids.length) continue;
    const m = re.exec(t);
    if (m && !ids.some((id) => have.has(id))) out.push(m[0]);
  }
  return out;
}

/** Fuentes principales de carbo de un plato (arroz, papa, fideos…): un almuerzo o cena lleva una sola. */
export const MAIN_STARCH = new Set(['arroz', 'yamani', 'arroz-integral', 'papa', 'batata', 'fideos', 'fideos-integrales', 'fideos-sin-tacc', 'fideos-legumbres', 'quinoa', 'polenta', 'noquis']);
const MAIN_ROLES: MealRole[] = ['lunch', 'dinner'];

export interface CoherenceCtx {
  role: MealRole;
  /** Restricciones del alumno (para saber si la bebida de soja está justificada). */
  allergies?: string[];
  /** Nombre de la comida («Merienda», «Colación…»). */
  name?: string;
}

/** Problemas de un plato (vacío = coherente). */
export function optionIssues(o: { title?: string; items: FoodItem[]; steps?: string[] }, ctx: CoherenceCtx): string[] {
  const out: string[] = [];
  const main = MAIN_ROLES.includes(ctx.role) && !/postre/i.test(ctx.name ?? '');
  const items = o.items.filter((i) => i.grams > 0);
  const g = (id: string) => items.filter((i) => i.foodId === id).reduce((a, i) => a + i.grams, 0);
  const miss = o.title ? missingPromises(o.title, items) : [];
  if (miss.length) out.push(`el título nombra ${miss.join(', ')} y no está`);
  if (!main && g('vegetales') > 0) out.push('ensalada / vegetales mixtos fuera de almuerzo y cena');
  const dairyFree = (ctx.allergies ?? []).some((a) => a === 'dairy' || a === 'lactose' || a === 'veg' || a === 'vegan');
  if (g('bebida-soja') > 0 && !dairyFree) out.push('bebida de soja sin restricción a lácteos');
  if (g('frutillas') > 150) out.push(`${g('frutillas')} g de frutillas (máx. 150 g)`);
  if (main) {
    const st = items.filter((i) => MAIN_STARCH.has(i.foodId ?? '') && i.grams >= 60);
    if (st.length > 1) out.push(`dos fuentes de carbo (${st.map((i) => i.foodId).join(' + ')})`);
    const sides = items.filter((i) => FOOD_BY_ID[i.foodId ?? '']?.group === 'veg' && i.grams >= 120);
    if (g('vegetales') >= 100 && sides.length > 1) out.push(`dos guarniciones de verdura (${sides.map((i) => i.foodId).join(' + ')})`);
  }
  if (g('palta') > 0 && g('palta') < 25) out.push(`${g('palta')} g de palta (porción impracticable)`);
  // Cena + postre: son dos preparaciones (salado y dulce) en la misma toma; se revisa el plato principal.
  if (o.steps?.length && !/\+ postre:/i.test(o.title ?? '')) {
    const s = norm(o.steps.join(' '));
    const sweet = /vainilla|edulcorante|canela/.test(s);
    const savory = /provenzal|\bajo\b|oregano|pimenton|comino/.test(s);
    if (sweet && savory) out.push('pasos que mezclan dulce (vainilla / canela) y salado (ajo / provenzal)');
  }
  return out;
}
