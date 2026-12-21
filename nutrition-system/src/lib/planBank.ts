import { DEFAULT_TRAINING, fits, hhmm, isMidday, mainAnchors, r15, snackTries, trainingOf, type MainTimes, type Training } from './agenda';
import { inferYield, type YieldInfo } from './yieldInfo';
import { allergiesOf, FOOD_ALLERGENS, protocolOf, recipeSafe, safeRecipes, type Allergen } from './allergens';
import { CITES } from './evidence';
import { CATALOG, catalogRecipe, type CatCategory } from './catalog';
import { FOOD_BY_ID, netCarbs, unitStep } from './foods';
import { comboSteps, type Combo, type ComboPart } from './menuOptions';
import { missingPromises } from './coherence';
import { coatGrams, withBreadingNote } from './breading';
import { isLiquid, mealVolumeCap, portionCap, solidGrams, type CapCtx } from './portionCaps';
import { itemFromFood, uid } from './seed';
import type { AthletePlan, FoodItem, Macros, Meal, MealDay, MealRole, Phase, Sex } from './types';

// =====================================================================================================
// BANCO DE PLANES MAESTROS (nutrición deportiva · Argentina)
// 8 planes maestros (mujer / hombre × definición, recomposición, hipertrofia, rendimiento) × 3 variantes
// (estándar, sin TACC, vegetariano) = 24 planes. Cada uno con día de entreno y de descanso, escalón calórico
// automático (A base / B denso) y 4-5 opciones reales por comida.
// Escalado: los gramos salen de los macros del objetivo (g/kg × peso del alumno), siempre dentro de la
// Tabla Única de Topes (portionCaps.ts). Si faltan calorías se suma densidad (más carbo / grasa dentro del tope,
// aceite, fruta de postre, frutos secos) o una colación extra; nunca se agranda un lácteo o una verdura.
// =====================================================================================================

export type BankGoal = 'def' | 'rec' | 'hip' | 'ren';
export type BankVariant = 'std' | 'stacc' | 'veg' | 'keto' | 'lowcarb';
export type BankPlanId = `${Sex}-${BankGoal}`;

export interface BankSelection {
  plan: BankPlanId;
  variant: BankVariant;
}

interface GoalDef {
  id: BankGoal;
  label: string;
  short: string;
  phase: Phase;
  anamnesisGoal: string;
  /** g/kg: proteína por sexo; carbos y grasas por día. */
  p: Record<Sex, number>;
  on: { c: number; f: number };
  off: { c: number; f: number };
  balance: string;
  rationale: string;
  evidence: { label: string; doi?: string }[];
}

export const BANK_GOALS: GoalDef[] = [
  {
    id: 'def',
    label: 'Definición',
    short: 'Pérdida de grasa con proteína alta',
    phase: 'recomp',
    anamnesisGoal: 'cut',
    p: { F: 2.2, M: 2.4 },
    on: { c: 3.0, f: 0.8 },
    off: { c: 1.8, f: 1.0 },
    balance: 'Déficit de −15 a −20 %',
    rationale: 'Proteína alta para conservar el músculo en déficit, carbos alrededor del entreno los días de entreno y comidas de alta saciedad (proteína + verduras + fibra).',
    evidence: [CITES.protein, CITES.bodyComp, CITES.morton],
  },
  {
    id: 'rec',
    label: 'Recomposición',
    short: 'Déficit leve, ciclado entreno / descanso',
    phase: 'maintenance',
    anamnesisGoal: 'recomp',
    p: { F: 2.2, M: 2.2 },
    on: { c: 4.0, f: 0.9 },
    off: { c: 2.5, f: 1.1 },
    balance: 'Déficit leve a mantenimiento',
    rationale: 'Más carbos los días de entreno para rendir y recuperar, menos los de descanso; proteína constante para ganar músculo mientras baja la grasa.',
    evidence: [CITES.bodyComp, CITES.protein, CITES.timing],
  },
  {
    id: 'hip',
    label: 'Hipertrofia',
    short: 'Volumen limpio (+250 a +400 kcal)',
    phase: 'surplus',
    anamnesisGoal: 'hypertrophy',
    p: { F: 2.0, M: 2.0 },
    on: { c: 5.5, f: 1.0 },
    off: { c: 4.0, f: 1.1 },
    balance: 'Superávit controlado',
    rationale: 'Superávit chico para ganar músculo con poca grasa, proteína repartida en 5-6 tomas y carga de glucógeno antes y después de entrenar.',
    evidence: [CITES.iraki, CITES.protein, CITES.issnReview],
  },
  {
    id: 'ren',
    label: 'Rendimiento CrossFit / Híbrido',
    short: 'Alta disponibilidad de carbohidratos',
    phase: 'maintenance',
    anamnesisGoal: 'peri',
    p: { F: 1.8, M: 1.8 },
    on: { c: 6.0, f: 1.0 },
    off: { c: 3.5, f: 1.0 },
    balance: 'Mantenimiento, carbos altos los días de entreno',
    rationale: 'Carbos altos los días de entreno para sostener sesiones intensas y dobles, recarga rápida después de entrenar y proteína suficiente para recuperar.',
    evidence: [CITES.carbs, CITES.burke, CITES.timing],
  },
];

export const BANK_VARIANTS: { id: BankVariant; label: string; note: string }[] = [
  { id: 'std', label: 'Estándar', note: 'Omnívoro, comidas típicas de la mesa argentina.' },
  {
    id: 'stacc',
    label: 'Sin TACC',
    note: 'Apto celíacos: arroz, papa, batata, polenta, galletas de arroz y panqueques de harina de arroz primero; pan y fideos sin TACC como alternativa.',
  },
  { id: 'veg', label: 'Vegetariano', note: 'Ovo-lácteo: huevos, lácteos, legumbres, tofu y soja, con la proteína justa en cada comida principal.' },
  {
    id: 'lowcarb',
    label: 'Low Carb',
    note: 'Carbos netos ~50-100 g/día: proteína magra, verduras de bajo índice glucémico, palta, frutos secos, huevos y oliva; sin cereales refinados, azúcares ni tubérculos altos en carbos.',
  },
  {
    id: 'keto',
    label: 'Keto',
    note: 'Cetogénica: carbos netos ≤ 30-50 g/día (≤ 5-10 % de las kcal), proteína moderada 1,6-2,0 g/kg y el resto de la energía con grasas saludables (palta, oliva, huevos, quesos, frutos secos, carnes y pescados).',
  },
];

export const STACC_WARNING =
  'SIN TACC: usá tostadora, tabla, colador y aceite de fritura aparte (contaminación cruzada). Fiambres, quesos, yogures, dulces, salsas y suplementos sólo con el sello oficial «Sin TACC».';

/** Techo de proteína diaria en la mujer (g/kg): rango fisiológico 1,6-2,3. */
export const PROTEIN_MAX_F = 2.3;
/** Pisos de energía: protegen la energía disponible (≥ 30 kcal/kg de masa magra). */
export const KCAL_FLOOR: Record<Sex, number> = { F: 1400, M: 1800 };
/** Escalón B (denso) a partir de estas kcal del día de entreno. */
const TIER_B: Record<Sex, number> = { F: 1700, M: 2600 };
export const SEX_LABEL: Record<Sex, string> = { F: 'Mujer activa', M: 'Hombre activo' };
export const SEX_RANGE: Record<Sex, string> = { F: '1.400 – 2.100 kcal', M: '2.000 – 3.200 kcal' };
/**
 * Topes de energía por toma (kcal de lo que se come; la isotónica es para tomar durante el entreno y no cuenta).
 * Una colación es una colación: entre comidas no entra un plato principal. Antes de entrenar (≤ 75 min) la toma es
 * chica, de fácil digestión, con poca grasa y sin un vaso de leche (ISSN / ACSM: 1-4 g/kg de carbos 1-4 h antes,
 * y a menos de 1 h sólo carbos simples en poca cantidad). La de después de entrenar es la comida de recuperación
 * (proteína ~0,3 g/kg + carbos ≥ 0,8 g/kg): un poco más grande, pero sigue siendo una colación. En días muy grandes
 * el tope sube con el día (colación ≤ 15 %, antes de entrenar ≤ 9 %, después ≤ 18 % de las kcal). Si con estos topes faltan calorías, el cierre del día
 * agranda las comidas principales (dentro de su tope) o suma otra colación o el postre, nunca una colación gigante.
 */
export const SNACK_KCAL: Record<Sex, { snack: number; pre: number; post: number }> = { F: { snack: 340, pre: 220, post: 400 }, M: { snack: 460, pre: 300, post: 560 } };
/** Grasa máxima (g) de la toma de antes de entrenar: la grasa retrasa el vaciado gástrico. */
export const PRE_FAT_MAX = 6;

/** Preferencias del alumno (ficha de ingreso / anamnesis): ordenan las opciones, no cambian los macros. */
export interface BankPrefs {
  /** Alimentos favoritos (ids de la base): las recetas que los usan van primero. */
  favorites?: string[];
  /** Alimentos que no come: las recetas que los usan salen (si quedan opciones suficientes). */
  aversions?: string[];
  /** «Casi no cocino»: primero lo práctico (sin horno, guisos ni preparaciones caseras largas). */
  quick?: boolean;
  /** Antojos frecuentes: colaciones proteicas (saciedad) y postre saludable para cerrar el día. */
  cravings?: boolean;
  /** Días sin colación de media mañana (ficha: «Colación de media mañana: No»): ni se crea. */
  noMidMorning?: MealDay[];
  /** Hora de acostarse («HH:MM»): con la cena a menos de 2 h, la cena es más liviana. */
  bedTime?: string;
}

/** Texto libre de la ficha («pollo, carne, atún, pan negro…») → ids de alimentos de la base. */
const FOOD_WORDS: [RegExp, string[]][] = [
  [/pollo|pechuga/, ['pollo']],
  [/carne|vaca|bife|peceto|lomo|cuadril|nalga/, ['cuadril', 'lomo', 'nalga', 'picada']],
  [/at[uú]n/, ['atun']],
  [/merluza|pescado/, ['merluza']],
  [/cerdo/, ['cerdo']],
  [/huevo/, ['huevo', 'claras']],
  [/yamani|arroz/, ['arroz', 'yamani', 'arroz-integral', 'galletas-arroz', 'tostadas-arroz']],
  [/\bpapas?\b/, ['papa']],
  [/batata/, ['batata']],
  [/avena/, ['avena', 'granola']],
  [/fideo/, ['fideos', 'fideos-integrales']],
  [/\bpan\b|tostada/, ['pan', 'pan-lactal']],
  [/quinoa/, ['quinoa']],
  [/fruta/, ['banana', 'manzana', 'naranja', 'frutillas', 'pera', 'arandanos']],
  [/banana/, ['banana']],
  [/manzana/, ['manzana']],
  [/frutilla/, ['frutillas']],
  [/palta/, ['palta']],
  [/man[ií]/, ['mani']],
  [/nuez|nueces/, ['nueces']],
  [/almendra/, ['almendras']],
  [/oliva/, ['oliva']],
  [/yogur/, ['yogur', 'yogur-proteico']],
  [/ricota/, ['ricota']],
  [/queso/, ['queso-light', 'untable']],
  [/lenteja/, ['lentejas']],
  [/garbanzo/, ['garbanzos']],
  [/poroto/, ['porotos']],
  [/leche/, ['leche']],
  [/br[oó]coli/, ['brocoli']],
];
export function foodIdsFromText(text: string | undefined): string[] {
  const out = new Set<string>();
  for (const part of String(text ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[,;/\n]|\by\b/)) {
    for (const [re, ids] of FOOD_WORDS) if (re.test(part)) ids.forEach((id) => FOOD_BY_ID[id] && out.add(id));
  }
  return [...out];
}
/** Antojos en la ficha o en las notas («tengo muchos antojos», ansiedad por lo dulce, picoteo). */
export const CRAVINGS_RE = /antojo|ansiedad por (lo )?dulce|picote|picoteo/i;
/** Preferencias del alumno para el banco, desde su anamnesis y perfil. */
export function bankPrefsOf(plan: { anamnesis?: Partial<{ favorites: string; aversions: string; noCook: boolean; cravings: boolean; noMidMorning: MealDay[]; bedTime: string; mealTimesAuto: boolean }>; profile?: { notes?: string } }): BankPrefs {
  const an = plan.anamnesis ?? {};
  return {
    noMidMorning: an.noMidMorning ?? [],
    // La hora de dormir cuenta cuando la cargó el alumno / coach (horarios fijados), no la de fábrica.
    bedTime: an.mealTimesAuto === false ? an.bedTime : undefined,
    favorites: foodIdsFromText(an.favorites),
    aversions: foodIdsFromText(an.aversions),
    quick: an.noCook === true,
    cravings: an.cravings ?? CRAVINGS_RE.test(plan.profile?.notes ?? ''),
  };
}

/** Objetivo del banco desde la anamnesis (ficha de ingreso): «Rendimiento deportivo» es el plan de rendimiento, no recomposición. */
export function goalFromPlan(goal: string | undefined, phase: string): BankGoal {
  if (goal === 'peri') return 'ren';
  if (goal === 'cut') return 'def';
  if (goal === 'hypertrophy') return 'hip';
  if (goal === 'recomp') return 'rec';
  return phase === 'surplus' ? 'hip' : phase === 'recomp' ? 'def' : 'rec';
}

/** Pesos de referencia (vista previa y prueba automática). */
export const REF_WEIGHTS: Record<Sex, number[]> = { F: [48, 54, 60, 66, 72, 78], M: [62, 70, 78, 86, 94, 102] };

export const BANK_PLAN_IDS: BankPlanId[] = (['F', 'M'] as Sex[]).flatMap((s) => BANK_GOALS.map((g) => `${s}-${g.id}` as BankPlanId));
export const goalOf = (id: BankPlanId) => BANK_GOALS.find((g) => g.id === id.split('-')[1])!;
export const sexOf = (id: BankPlanId) => id.split('-')[0] as Sex;

// ---------------------------------------------------------------------------------------------------------
// Recetas (4-5 opciones por comida y variante). r: macro que ajusta ese ingrediente; x: cantidad fija.
// ---------------------------------------------------------------------------------------------------------

type SlotKind = 'breakfast' | 'mid' | 'lunch' | 'pre' | 'merienda' | 'dinner' | 'dessert' | 'extra';
type R = Omit<Combo, 'roles'> & { female?: R; catId?: string; yieldInfo?: YieldInfo };
const P = (id: string, extra: Partial<ComboPart> = {}): ComboPart => ({ id, r: 'p', ...extra });
const C = (id: string, extra: Partial<ComboPart> = {}): ComboPart => ({ id, r: 'c', ...extra });
const F = (id: string, extra: Partial<ComboPart> = {}): ComboPart => ({ id, r: 'f', ...extra });
const X = (id: string, g: number): ComboPart => ({ id, r: 'x', g });
/** Rebozador de una milanesa: sus gramos siguen a la proteína (12 g de pan rallado por 100 g) y sus HC se descuentan de la guarnición. */
const COAT = (id = 'pan-rallado'): ComboPart => ({ id, r: 'x', g: 0, coat: true });
/** El pan rallado acompaña a la proteína del plato (se recalcula cada vez que cambian sus gramos). */
function recoat(rec: R, g: Record<string, number>) {
  const c = rec.parts.find((p) => p.coat);
  const pid = rec.parts.find((p) => p.r === 'p')?.id;
  if (!c || !pid) return;
  g[c.id] = Math.min(coatGrams(g[pid] ?? 0), portionCap(c.id, {}).max);
}
const SELLO = 'Elegí fiambres, quesos, yogures, dulces y suplementos con el sello oficial «Sin TACC».';

const STD: Record<SlotKind, R[]> = {
  breakfast: [
    { title: 'Café con leche, tostadas integrales con queso untable y huevos revueltos', parts: [P('huevo'), C('pan'), X('leche', 200), X('untable', 15)], steps: ['Prepará el café con {leche} de leche descremada.', 'Batí {huevo} y cocinalos revueltos en sartén antiadherente 2-3 min.', 'Tostá {pan} de pan integral y untalo con {untable} de queso untable.'] },
    { title: 'Panqueques de avena y yogur con frutillas', parts: [P('claras', { min: 66 }), C('avena'), X('huevo', 60), X('yogur', 120), X('frutillas', 150)], steps: ['Mixeá {avena} de avena arrollada (o harina de avena) con {huevo}, {claras}, la mitad del yogur (de {yogur} en total), 1 cdita de polvo de hornear y unas gotas de esencia de vainilla.', 'Dejá reposar la mezcla 5 min para que la avena se hidrate.', 'En sartén antiadherente a fuego medio-bajo, cociná de a 2-3 cucharadas: cuando aparecen burbujitas (2 min), dalos vuelta y cociná 1-2 min más.', 'Serví con el resto del yogur y {frutillas} de frutillas cortadas. Con mate o café.'] },
    { title: 'Yogur con granola y banana[ con proteína|whey][ y nueces|nueces]', parts: [X('yogur', 200), P('whey', { min: 0 }), C('granola'), F('nueces'), X('banana', 100)], steps: ['Poné {yogur} de yogur en un bowl[ y mezclá {whey} de proteína en polvo].', 'Sumá {granola} de granola y {banana} de banana en rodajas.', '[Terminá con {nueces} de nueces picadas.] Con mate o café.'] },
    { title: 'Tostado de jamón y queso con café con leche y una mandarina', parts: [P('jamon'), C('pan'), X('queso-light', 30), X('leche', 200), X('naranja', 150)], steps: ['Armá el tostado con {pan} de pan integral, {jamon} de jamón cocido natural y {queso-light} de queso light.', 'Tostalo en sandwichera o sartén hasta que se derrita el queso.', 'Acompañá con café con {leche} de leche y {naranja} de mandarina.'] },
    { title: 'Mate con tostadas, ricota y miel + huevos duros', parts: [P('huevo'), C('pan'), X('ricota', 60), X('miel', 10)], steps: ['Herví {huevo} 9-10 min.', 'Tostá {pan} de pan integral y untalo con {ricota} de ricota y {miel} de miel.', 'Con mate amargo o café.'] },
    { title: 'Mate con tostadas integrales, palta y tomate + una mandarina', parts: [C('pan'), F('palta'), X('tomate', 50), X('naranja', 150)], steps: ['Tostá {pan} de pan integral.', 'Pisá {palta} de palta con limón y sal, untá las tostadas y sumá {tomate} de tomate.', 'Acompañá con {naranja} de mandarina. Con mate o café.'] },
  ],
  mid: [
    { title: 'Yogur con avena y frutillas', parts: [P('yogur', { min: 150 }), C('avena'), X('frutillas', 100)], steps: ['Mezclá {yogur} de yogur con {avena} de avena.', 'Sumá {frutillas} de frutillas cortadas.'] },
    { title: 'Sándwich integral de atún con tomate', parts: [P('atun'), C('pan'), X('tomate', 50)], steps: ['Escurrí {atun} de atún al natural.', 'Armá el sándwich con {pan} de pan integral, el atún y {tomate} de tomate y lechuga.'] },
    { title: 'Mate con galletas de arroz, pasta de maní y banana', parts: [C('galletas-arroz'), F('mani'), X('banana', 120)], steps: ['Untá {galletas-arroz} de galletas de arroz con {mani} de pasta de maní.', 'Acompañá con {banana} de banana. Con mate.'] },
    { title: 'Frutos secos, fruta y un vaso de leche', parts: [P('leche', { min: 200 }), F('nueces'), X('manzana', 180)], steps: ['Serví {nueces} de nueces y {manzana} de manzana.', 'Tomá {leche} de leche descremada.'] },
    { title: 'Yogur bebible y una banana', parts: [P('yogur-proteico', { min: 150 }), C('banana')], steps: ['Llevá {yogur-proteico} de yogur bebible y {banana} de banana: se toma en cualquier lado.'] },
    { title: 'Barra proteica y una manzana', parts: [X('barra-proteica', 46), C('manzana')], steps: ['Llevá 1 barra proteica entera ({barra-proteica}, 15-20 g de proteína) y {manzana} de manzana en la mochila.', 'Elegí una barra nacional y revisá el rótulo: suele tener gluten, lácteos y maní o frutos secos.'] },
  ],
  lunch: [
    { title: 'Pechuga grillada con arroz yamaní y ensalada mixta', parts: [P('pollo'), C('yamani'), F('oliva'), X('vegetales', 200)], steps: ['Grillá {pollo} de pechuga 5-6 min por lado.', 'Serví con {yamani} de arroz yamaní cocido.', 'Ensalada mixta con {vegetales} de verduras y {oliva} de aceite de oliva.'] },
    { title: 'Peceto al horno con papas al natural y ensalada', parts: [P('nalga'), C('papa'), F('oliva'), X('vegetales', 200)], steps: ['Cociná {nalga} de peceto al horno a 200 °C, 25-30 min.', 'Herví {papa} de papa con cáscara.', 'Ensalada de {vegetales} de tomate y lechuga con {oliva} de aceite de oliva.'] },
    { title: 'Fideos con bolognesa magra', parts: [P('picada'), C('fideos'), F('oliva', { max: 10 }), X('tomate', 100)], steps: ['Dorá {picada} de carne picada especial con cebolla[ y {oliva} de aceite].', 'Sumá {tomate} de salsa de tomate natural y cociná 10 min.', 'Mezclá con {fideos} de fideos cocidos al dente.'] },
    { title: 'Merluza a la plancha con puré de calabaza y papa', parts: [P('merluza'), C('papa'), F('oliva'), X('calabaza', 150)], steps: ['Cociná {merluza} de merluza a la plancha 3-4 min por lado.', 'Pisá {papa} de papa y {calabaza} de calabaza hervidas con {oliva} de aceite de oliva.'] },
    { title: 'Ensalada completa de pollo, huevo y arroz', parts: [P('pollo'), C('arroz'), F('oliva'), X('huevo', 60), X('vegetales', 200)], steps: ['Cortá {pollo} de pollo grillado en tiras y {huevo} de huevo duro.', 'Mezclá con {arroz} de arroz frío y {vegetales} de verduras.', 'Condimentá con {oliva} de aceite de oliva y limón.'] },
    { title: 'Milanesas de pollo al horno con puré de papa y ensalada', parts: [P('pollo'), C('papa'), F('oliva', { max: 10 }), COAT(), X('vegetales', 150)], steps: ['Cortá {pollo} de pechuga en láminas finas, humedecelas con agua y mostaza y pasalas por {pan-rallado} de pan rallado.', 'Hornealas a 200 °C sobre placa con rocío vegetal, 8-10 min por lado, hasta dorar.', 'Herví {papa} de papa 20 min y pisala[ con {oliva} de aceite de oliva].', 'Serví con {vegetales} de ensalada.'] },
  ],
  pre: [
    { title: 'Yogur con banana y galletas de arroz', parts: [P('yogur', { min: 150 }), C('banana'), X('galletas-arroz', 18)], steps: ['Serví {yogur} de yogur con {banana} de banana en rodajas.', 'Acompañá con {galletas-arroz} de galletas de arroz. Con mate.'] },
    { title: 'Licuado de leche, banana y avena[ con proteína|whey]', parts: [P('whey', { min: 0 }), C('banana'), X('leche', 250), X('avena', 20)], steps: ['Licuá {leche} de leche con {banana} de banana, {avena} de avena[ y {whey} de proteína en polvo].'] },
    { title: 'Sándwich de pan lactal con jamón y miel', parts: [P('jamon'), C('pan-lactal'), X('miel', 10)], steps: ['Armá el sándwich con {pan-lactal} de pan lactal y {jamon} de jamón cocido.', 'Sumá {miel} de miel en una de las tapas.'] },
    { title: 'Galletas de arroz con dulce de membrillo y un vaso de leche', parts: [P('leche', { min: 200 }), C('galletas-arroz'), X('dulce-membrillo', 20)], steps: ['Untá {galletas-arroz} de galletas de arroz con {dulce-membrillo} de dulce de membrillo.', 'Tomá {leche} de leche.'] },
    { title: 'Alfajor proteico con fruta', parts: [X('alfajor-proteico', 50), C('banana')], steps: ['Comé 1 alfajor proteico entero ({alfajor-proteico}) y {banana} de banana 60-90 min antes de entrenar.', 'Revisá el rótulo: suele tener gluten y lácteos.'] },
    { title: 'Banana con galletas de arroz y miel', parts: [C('banana'), X('galletas-arroz', 18), X('miel', 10)], steps: ['Comé {banana} de banana con {galletas-arroz} de galletas de arroz y {miel} de miel 60-90 min antes de entrenar.'] },
  ],
  merienda: [
    { title: 'Mate con yogur y frutillas[ + nueces|nueces]', parts: [P('yogur', { min: 150 }), F('nueces'), X('frutillas', 150)], steps: ['Serví {yogur} de yogur con {frutillas} de frutillas.', '[Sumá {nueces} de nueces.] Con mate.'] },
    { title: 'Tostadas de arroz con ricota y tomate', parts: [P('ricota'), C('tostadas-arroz'), X('tomate', 50)], steps: ['Untá {tostadas-arroz} de tostadas de arroz con {ricota} de ricota.', 'Sumá {tomate} de tomate en rodajas, sal y orégano.'] },
    { title: 'Mate, huevo duro y fruta', parts: [P('huevo'), X('manzana', 180)], steps: ['Herví {huevo} 9-10 min.', 'Acompañá con {manzana} de manzana. Con mate.'] },
    { title: 'Café con leche y tostado de jamón y queso', parts: [P('jamon'), C('pan'), X('leche', 200), X('queso-light', 30)], steps: ['Armá el tostado con {pan} de pan integral, {jamon} de jamón y {queso-light} de queso light.', 'Acompañá con café con {leche} de leche.'] },
    { title: 'Mate con tostadas integrales, palta y tomate', parts: [C('pan'), F('palta'), X('tomate', 50)], steps: ['Tostá {pan} de pan integral.', 'Pisá {palta} de palta con limón y sal, untá las tostadas y sumá {tomate} de tomate en rodajas.', 'Con mate o té.'] },
    { title: 'Mate con fruta y frutos secos', parts: [C('manzana'), F('nueces')], steps: ['Comé {manzana} de manzana (o la fruta de estación) con {nueces} de nueces.', 'Con mate o té.'] },
  ],
  dinner: [
    { title: 'Wok de pollo con verduras y arroz', parts: [P('pollo'), C('arroz'), F('oliva'), X('vegetales', 200)], steps: ['Saltá {pollo} de pollo en tiras con {oliva} de aceite.', 'Sumá {vegetales} de verduras (morrón, zanahoria, zucchini) 3-4 min.', 'Serví con {arroz} de arroz cocido.'] },
    { title: 'Hamburguesas caseras de carne magra con batata al horno y ensalada', parts: [P('picada'), C('batata'), F('oliva'), X('vegetales', 150)], steps: ['Formá las hamburguesas con {picada} de carne picada especial y cocinalas a la plancha.', 'Asá {batata} de batata en gajos a 200 °C, 30 min.', 'Ensalada de {vegetales} de verduras con {oliva} de aceite.'] },
    { title: 'Omelette de huevos y claras con queso y verduras + pan integral', parts: [P('claras', { min: 66 }), C('pan'), X('huevo', 120), X('queso-light', 30), X('vegetales', 150)], steps: ['Batí {huevo} con {claras}.', 'Cociná el omelette con {vegetales} de verduras salteadas y {queso-light} de queso light.', 'Acompañá con {pan} de pan integral.'] },
    { title: 'Merluza al horno con papas rústicas', parts: [P('merluza'), C('papa'), F('oliva'), X('vegetales', 150)], steps: ['Hacé {merluza} de merluza al horno con limón, 15 min.', 'Asá {papa} de papa en gajos con {oliva} de aceite de oliva.', 'Sumá {vegetales} de ensalada.'] },
    { title: 'Wok de lomo con arroz y verduras', parts: [P('lomo'), C('arroz'), F('oliva'), X('vegetales', 200)], steps: ['Saltá {lomo} de lomo en tiras con {oliva} de aceite a fuego fuerte.', 'Sumá {vegetales} de verduras y salsa de soja.', 'Serví con {arroz} de arroz.'] },
    { title: 'Milanesa de merluza al horno con arroz y ensalada', parts: [P('merluza'), C('arroz'), F('oliva', { max: 10 }), COAT(), X('vegetales', 150)], steps: ['Humedecé {merluza} de merluza con limón y mostaza y pasala por {pan-rallado} de pan rallado.', 'Horneala a 200 °C sobre placa con rocío vegetal, 8-10 min por lado.', 'Herví el arroz 15-18 min y serví {arroz} cocido.', 'Ensalada de {vegetales} de verduras[ con {oliva} de aceite de oliva].'] },
  ],
  // Postre saludable: va dentro de la cena (nunca una comida suelta a la noche); sólo se suma en volumen alto.
  dessert: [
    { title: 'Yogur con frutillas y granola', parts: [P('yogur', { min: 150 }), C('granola'), X('frutillas', 100)], steps: ['De postre: {yogur} de yogur con {frutillas} de frutillas y {granola} de granola.'] },
    { title: 'Banana con pasta de maní', parts: [C('banana'), F('mani')], steps: ['De postre: {banana} de banana en rodajas con {mani} de pasta de maní.'] },
  ],
  extra: [
    { title: 'Sándwich integral de jamón y queso', parts: [P('jamon'), C('pan'), X('queso-light', 30)], steps: ['Armá el sándwich con {pan} de pan integral, {jamon} de jamón y {queso-light} de queso light.'] },
    { title: 'Yogur con granola y banana', parts: [P('yogur', { min: 150 }), C('granola'), X('banana', 100)], steps: ['Serví {yogur} de yogur con {granola} de granola y {banana} de banana.'] },
    { title: 'Frutos secos y fruta', parts: [C('banana'), F('nueces')], steps: ['Comé {nueces} de nueces con {banana} de banana.'] },
    { title: 'Licuado de leche, banana y avena', parts: [P('leche', { min: 200 }), C('avena'), X('banana', 120)], steps: ['Licuá {leche} de leche con {banana} de banana y {avena} de avena.'] },
  ],
};

const STACC: Record<SlotKind, R[]> = {
  breakfast: [
    { title: 'Panqueques de harina de arroz y yogur con queso untable y frutillas', parts: [P('huevo'), C('harina-arroz'), X('yogur', 60), X('untable', 15), X('frutillas', 150)], steps: ['Mezclá {harina-arroz} de harina de arroz con {huevo}, {yogur} de yogur, 1 cdita de polvo de hornear con sello Sin TACC y esencia de vainilla, hasta que no queden grumos.', 'Dejá reposar la mezcla 5 min.', 'En sartén antiadherente a fuego medio-bajo, cociná de a 2-3 cucharadas: 2 min de un lado, dalos vuelta y 1-2 min más.', 'Untalos con {untable} de queso untable y serví con {frutillas} de frutillas.', SELLO] },
    { title: 'Mate con galletas de arroz, queso untable y huevos revueltos', parts: [P('huevo'), C('galletas-arroz'), X('untable', 20), X('naranja', 150)], steps: ['Batí {huevo} y cocinalos revueltos 2-3 min.', 'Untá {galletas-arroz} de galletas de arroz con {untable} de queso untable.', 'Acompañá con {naranja} de mandarina. Con mate.', SELLO] },
    { title: 'Yogur con frutillas y banana[ + nueces|nueces]', parts: [P('yogur', { min: 150 }), C('banana'), F('nueces'), X('frutillas', 100)], steps: ['Serví {yogur} de yogur con {banana} de banana y {frutillas} de frutillas.', '[Sumá {nueces} de nueces.]', SELLO] },
    { title: 'Café con leche y tostadas de pan sin TACC con jamón y queso', parts: [P('jamon'), C('pan-sin-tacc'), X('leche', 200), X('queso-light', 30)], steps: ['Tostá {pan-sin-tacc} de pan sin TACC en tostadora propia.', 'Armá con {jamon} de jamón y {queso-light} de queso light.', 'Acompañá con café con {leche} de leche.', SELLO] },
    { title: 'Tostadas de arroz con ricota y miel + huevos duros', parts: [P('huevo'), C('tostadas-arroz'), X('ricota', 60), X('miel', 10)], steps: ['Herví {huevo} 9-10 min.', 'Untá {tostadas-arroz} de tostadas de arroz con {ricota} de ricota y {miel} de miel.', SELLO] },
    { title: 'Mate con tostadas de arroz, palta y tomate + una mandarina', parts: [C('tostadas-arroz'), F('palta'), X('tomate', 50), X('naranja', 150)], steps: ['Pisá {palta} de palta con limón y sal.', 'Untá {tostadas-arroz} de tostadas de arroz y sumá {tomate} de tomate.', 'Acompañá con {naranja} de mandarina. Con mate o café.', SELLO] },
  ],
  mid: [
    { title: 'Yogur con banana', parts: [P('yogur', { min: 150 }), C('banana')], steps: ['Serví {yogur} de yogur con {banana} de banana en rodajas.', SELLO] },
    { title: 'Galletas de arroz con queso untable y fruta', parts: [C('galletas-arroz'), X('untable', 30), X('naranja', 150)], steps: ['Untá {galletas-arroz} de galletas de arroz con {untable} de queso untable.', 'Acompañá con {naranja} de mandarina.', SELLO] },
    { title: 'Mate con frutos secos y fruta', parts: [F('nueces'), C('manzana')], steps: ['Comé {nueces} de nueces con {manzana} de manzana. Con mate.'] },
    { title: 'Leche con cacao amargo y tostadas de arroz', parts: [P('leche', { min: 200 }), C('tostadas-arroz'), X('cacao-amargo', 10)], steps: ['Tomá {leche} de leche con {cacao-amargo} de cacao amargo.', 'Acompañá con {tostadas-arroz} de tostadas de arroz.', SELLO] },
    { title: 'Sándwich chico de pan sin TACC con jamón y queso', parts: [P('jamon'), C('pan-sin-tacc'), X('queso-light', 30)], steps: ['Armá el sándwich con {pan-sin-tacc} de pan sin TACC, {jamon} de jamón y {queso-light} de queso light.', 'Llevalo en un táper propio.', SELLO] },
    { title: 'Yogur bebible y una banana', parts: [P('yogur-proteico', { min: 150 }), C('banana')], steps: ['Llevá {yogur-proteico} de yogur bebible y {banana} de banana.', SELLO] },
  ],
  lunch: [
    { title: 'Pechuga grillada con arroz y ensalada mixta', parts: [P('pollo'), C('arroz'), F('oliva'), X('vegetales', 200)], steps: ['Grillá {pollo} de pechuga 5-6 min por lado.', 'Serví con {arroz} de arroz cocido.', 'Ensalada mixta con {vegetales} de verduras y {oliva} de aceite de oliva.'] },
    { title: 'Peceto al horno con papas al natural', parts: [P('nalga'), C('papa'), F('oliva'), X('vegetales', 150)], steps: ['Cociná {nalga} de peceto al horno a 200 °C, 25-30 min.', 'Herví {papa} de papa con cáscara.', 'Ensalada de {vegetales} de verduras con {oliva} de aceite de oliva.'] },
    { title: 'Merluza a la plancha con polenta cremosa y ensalada', parts: [P('merluza'), C('polenta'), F('oliva'), X('vegetales', 150)], steps: ['Cociná {merluza} de merluza a la plancha 3-4 min por lado.', 'Prepará {polenta} de polenta cremosa con agua y sal.', 'Ensalada de {vegetales} de verduras con {oliva} de aceite de oliva.'] },
    { title: 'Fideos de arroz sin TACC con bolognesa magra', parts: [P('picada'), C('fideos-sin-tacc'), F('oliva', { max: 10 }), X('tomate', 100)], steps: ['Dorá {picada} de carne picada con cebolla[ y {oliva} de aceite].', 'Sumá {tomate} de salsa de tomate (con sello Sin TACC) y cociná 10 min.', 'Mezclá con {fideos-sin-tacc} de fideos sin TACC, cocidos en una olla y colador propios.'] },
    { title: 'Milanesas de peceto rebozadas en harina de arroz, al horno, con puré de calabaza', parts: [P('nalga'), C('papa'), COAT('harina-arroz'), X('huevo', 60), X('calabaza', 150)], steps: ['Pasá {nalga} de peceto en finas láminas por {huevo} batido y {harina-arroz} de harina de arroz.', 'Hornealas a 200 °C, 10 min por lado.', 'Pisá {papa} de papa y {calabaza} de calabaza hervidas.'] },
  ],
  pre: [
    { title: 'Banana con galletas de arroz y miel', parts: [C('banana'), X('galletas-arroz', 18), X('miel', 10)], steps: ['Comé {banana} de banana con {galletas-arroz} de galletas de arroz y {miel} de miel 60-90 min antes de entrenar.'] },
    { title: 'Yogur con banana', parts: [P('yogur', { min: 150 }), C('banana')], steps: ['Serví {yogur} de yogur con {banana} de banana.', SELLO] },
    { title: 'Licuado de leche y banana[ con proteína|whey]', parts: [P('whey', { min: 0 }), C('banana'), X('leche', 250)], steps: ['Licuá {leche} de leche con {banana} de banana[ y {whey} de proteína en polvo con sello Sin TACC].'] },
    { title: 'Tostadas de pan sin TACC con dulce de membrillo y un vaso de leche', parts: [P('leche', { min: 200 }), C('pan-sin-tacc'), X('dulce-membrillo', 20)], steps: ['Tostá {pan-sin-tacc} de pan sin TACC y untalo con {dulce-membrillo} de dulce de membrillo.', 'Tomá {leche} de leche.', SELLO] },
  ],
  merienda: [
    { title: 'Mate con yogur y frutillas[ + nueces|nueces]', parts: [P('yogur', { min: 150 }), F('nueces'), X('frutillas', 150)], steps: ['Serví {yogur} de yogur con {frutillas} de frutillas.', '[Sumá {nueces} de nueces.] Con mate.', SELLO] },
    { title: 'Tostadas de arroz con ricota y tomate', parts: [P('ricota'), C('tostadas-arroz'), X('tomate', 50)], steps: ['Untá {tostadas-arroz} de tostadas de arroz con {ricota} de ricota.', 'Sumá {tomate} de tomate, sal y orégano.', SELLO] },
    { title: 'Mate, huevo duro y fruta', parts: [P('huevo'), X('manzana', 180)], steps: ['Herví {huevo} 9-10 min.', 'Acompañá con {manzana} de manzana. Con mate.'] },
    { title: 'Café con leche y pan sin TACC con queso', parts: [P('queso-light'), C('pan-sin-tacc'), X('leche', 200)], steps: ['Tostá {pan-sin-tacc} de pan sin TACC con {queso-light} de queso light.', 'Acompañá con café con {leche} de leche.', SELLO] },
    { title: 'Mate con tostadas de arroz, palta y tomate', parts: [C('tostadas-arroz'), F('palta'), X('tomate', 50)], steps: ['Pisá {palta} de palta con limón y sal.', 'Untá {tostadas-arroz} de tostadas de arroz y sumá {tomate} de tomate en rodajas.', 'Con mate o té.', SELLO] },
    { title: 'Mate con fruta y frutos secos', parts: [C('manzana'), F('nueces')], steps: ['Comé {manzana} de manzana (o la fruta de estación) con {nueces} de nueces.', 'Con mate o té.'] },
  ],
  dinner: [
    { title: 'Wok de pollo con verduras y arroz', parts: [P('pollo'), C('arroz'), F('oliva'), X('vegetales', 200)], steps: ['Saltá {pollo} de pollo en tiras con {oliva} de aceite.', 'Sumá {vegetales} de verduras 3-4 min (salsa de soja con sello Sin TACC).', 'Serví con {arroz} de arroz.'] },
    { title: 'Hamburguesas caseras de carne pura con batata al horno', parts: [P('picada'), C('batata'), F('oliva'), X('vegetales', 150)], steps: ['Formá las hamburguesas con {picada} de carne picada pura (sin pan rallado) y cocinalas a la plancha.', 'Asá {batata} de batata en gajos con {oliva} de aceite.', 'Sumá {vegetales} de ensalada.'] },
    { title: 'Pizza de polenta con pollo, queso y tomate', parts: [P('pollo'), C('polenta'), X('queso-light', 30), X('tomate', 100)], steps: ['Extendé {polenta} de polenta firme en una placa y dorala 15 min a 200 °C.', 'Cubrí con {tomate} de tomate, {pollo} de pollo desmenuzado y {queso-light} de queso light.', 'Gratiná 5 min.', SELLO] },
    { title: 'Merluza al horno con papas rústicas', parts: [P('merluza'), C('papa'), F('oliva'), X('vegetales', 150)], steps: ['Hacé {merluza} de merluza al horno con limón, 15 min.', 'Asá {papa} de papa en gajos con {oliva} de aceite de oliva.', 'Sumá {vegetales} de ensalada.'] },
    { title: 'Omelette con queso y verduras + pan sin TACC', parts: [P('claras', { min: 66 }), C('pan-sin-tacc'), X('huevo', 120), X('queso-light', 30), X('vegetales', 150)], steps: ['Batí {huevo} con {claras}.', 'Cociná el omelette con {vegetales} de verduras y {queso-light} de queso light.', 'Acompañá con {pan-sin-tacc} de pan sin TACC.', SELLO] },
  ],
  dessert: [
    { title: 'Yogur con frutillas y banana', parts: [P('yogur', { min: 150 }), C('banana'), X('frutillas', 100)], steps: ['De postre: {yogur} de yogur con {frutillas} de frutillas y {banana} de banana.', SELLO] },
    { title: 'Banana con pasta de maní', parts: [C('banana'), F('mani')], steps: ['De postre: {banana} de banana en rodajas con {mani} de pasta de maní.', SELLO] },
  ],
  extra: [
    { title: 'Yogur con banana', parts: [P('yogur', { min: 150 }), C('banana')], steps: ['Serví {yogur} de yogur con {banana} de banana.', SELLO] },
    { title: 'Galletas de arroz con pasta de maní y fruta', parts: [C('galletas-arroz'), F('mani'), X('naranja', 150)], steps: ['Untá {galletas-arroz} de galletas de arroz con {mani} de pasta de maní.', 'Acompañá con {naranja} de mandarina.'] },
    { title: 'Frutos secos y fruta', parts: [C('banana'), F('nueces')], steps: ['Comé {nueces} de nueces con {banana} de banana.'] },
    { title: 'Licuado de leche y banana', parts: [P('leche', { min: 200 }), C('banana')], steps: ['Licuá {leche} de leche con {banana} de banana.'] },
  ],
};

const VEG: Record<SlotKind, R[]> = {
  breakfast: [
    STD.breakfast[0],
    STD.breakfast[1],
    STD.breakfast[2],
    { title: 'Tostado de queso y tomate con café con leche', parts: [P('queso-light'), C('pan'), X('leche', 200), X('tomate', 50)], steps: ['Armá el tostado con {pan} de pan integral, {queso-light} de queso light y {tomate} de tomate.', 'Acompañá con café con {leche} de leche.'] },
    STD.breakfast[4],
    STD.breakfast[5],
  ],
  mid: [
    STD.mid[0],
    { title: 'Sándwich integral de huevo duro y tomate', parts: [P('huevo'), C('pan'), X('tomate', 50)], steps: ['Herví {huevo} 9-10 min y cortalo en rodajas.', 'Armá el sándwich con {pan} de pan integral y {tomate} de tomate y lechuga.'] },
    STD.mid[2],
    STD.mid[3],
    STD.mid[4],
    STD.mid[5],
  ],
  lunch: [
    { title: 'Guiso de lentejas con arroz y huevo duro + yogur de postre', parts: [P('huevo'), C('lentejas'), F('oliva', { max: 10 }), X('arroz', 80), X('vegetales', 150), X('yogur', 150)], steps: ['Cociná {lentejas} de lentejas con {vegetales} de cebolla, morrón y zanahoria[ y {oliva} de aceite].', 'Serví con {arroz} de arroz y {huevo} de huevo duro.', 'De postre, {yogur} de yogur (suma la proteína que le falta a la legumbre).'] },
    { title: 'Tofu grillado con arroz yamaní y verduras salteadas', parts: [P('tofu'), C('yamani'), F('oliva'), X('vegetales', 200)], steps: ['Grillá {tofu} de tofu firme en cubos con salsa de soja.', 'Saltá {vegetales} de verduras con {oliva} de aceite.', 'Serví con {yamani} de arroz yamaní.'] },
    { title: 'Milanesas de soja al horno con puré de papa', parts: [P('soja-texturizada'), C('papa'), F('oliva'), X('huevo', 60), COAT()], steps: ['Mezclá {soja-texturizada} de soja texturizada hidratada con {huevo} y formá las milanesas.', 'Pasalas por {pan-rallado} de pan rallado y hornealas 10 min por lado.', 'Serví con puré de {papa} de papa y {oliva} de aceite de oliva.'] },
    { title: 'Ensalada completa de garbanzos, huevo y queso', parts: [P('huevo'), C('garbanzos'), F('oliva'), X('queso-light', 30), X('vegetales', 200)], steps: ['Mezclá {garbanzos} de garbanzos cocidos con {vegetales} de verduras.', 'Sumá {huevo} de huevo duro y {queso-light} de queso light en cubos.', 'Condimentá con {oliva} de aceite de oliva.'] },
    { title: 'Omelette de claras con queso, papas al horno y ensalada', parts: [P('claras', { min: 66 }), C('papa'), F('oliva'), X('huevo', 60), X('queso-light', 30), X('vegetales', 150)], steps: ['Batí {huevo} con {claras} y cociná el omelette con {queso-light} de queso light.', 'Asá {papa} de papa en gajos con {oliva} de aceite.', 'Sumá {vegetales} de ensalada.'] },
    { title: 'Polenta cremosa con salsa de tomate, huevo poché y queso', parts: [P('huevo'), C('polenta'), X('queso-light', 30), X('tomate', 100)], steps: ['Prepará {polenta} de polenta cremosa con agua y sal.', 'Cociná {huevo} poché en la salsa de {tomate} de tomate.', 'Serví con {queso-light} de queso por encima.'] },
    { title: 'Papas al horno con huevo, queso y ensalada', parts: [P('huevo'), C('papa'), F('oliva'), X('queso-light', 30), X('vegetales', 150)], steps: ['Asá {papa} de papa en gajos con {oliva} de aceite, 30 min a 200 °C.', 'Sumá {huevo} a la plancha y {queso-light} de queso.', 'Acompañá con {vegetales} de ensalada.'] },
  ],
  pre: [STD.pre[0], STD.pre[1], { title: 'Tostadas de pan lactal con queso untable y miel', parts: [P('untable'), C('pan-lactal'), X('miel', 10)], steps: ['Untá {pan-lactal} de pan lactal con {untable} de queso untable y {miel} de miel.'] }, STD.pre[3], STD.pre[4]],
  merienda: [STD.merienda[0], STD.merienda[1], STD.merienda[2], { title: 'Café con leche y tostado de queso', parts: [P('queso-light'), C('pan'), X('leche', 200)], steps: ['Armá el tostado con {pan} de pan integral y {queso-light} de queso light.', 'Acompañá con café con {leche} de leche.'] }],
  dinner: [
    { title: 'Wok de tofu con verduras y arroz', parts: [P('tofu'), C('arroz'), F('oliva'), X('vegetales', 200)], steps: ['Saltá {tofu} de tofu en cubos con {oliva} de aceite.', 'Sumá {vegetales} de verduras y salsa de soja.', 'Serví con {arroz} de arroz.'] },
    { title: 'Pizza casera de pan árabe con queso, huevo y verduras', parts: [P('huevo'), C('pan-arabe'), X('queso-light', 40), X('vegetales', 100)], steps: ['Cubrí {pan-arabe} de pan árabe con {vegetales} de tomate y verduras.', 'Sumá {queso-light} de queso light y {huevo} de huevo.', 'Horneá 8-10 min a 220 °C.'] },
    STD.dinner[2],
    { title: 'Guiso de porotos y calabaza con huevo', parts: [P('huevo'), C('porotos'), F('oliva', { max: 10 }), X('calabaza', 150), X('vegetales', 100)], steps: ['Cociná {porotos} de porotos con {calabaza} de calabaza y {vegetales} de verduras[ con {oliva} de aceite].', 'Serví con {huevo} de huevo duro o poché.'] },
    { title: 'Ñoquis de papa con salsa de tomate y ricota', parts: [P('ricota'), C('noquis'), F('oliva', { max: 10 }), X('tomate', 100)], steps: ['Herví {noquis} de ñoquis hasta que floten.', 'Serví con {tomate} de salsa de tomate[, {oliva} de aceite] y {ricota} de ricota por encima.'] },
  ],
  dessert: STD.dessert,
  extra: [
    { title: 'Sándwich integral de queso y tomate', parts: [P('queso-light'), C('pan'), X('tomate', 50)], steps: ['Armá el sándwich con {pan} de pan integral, {queso-light} de queso light y {tomate} de tomate.'] },
    STD.extra[1],
    STD.extra[2],
    STD.extra[3],
  ],
};

// ---------------------------------------------------------------------------------------------------------
// KETO: carbos netos ≤ 30-50 g/día. Proteína moderada, verduras de hoja y fibrosas, palta, oliva, huevos, quesos,
// frutos secos, carnes y pescados. Ningún cereal, tubérculo, legumbre, azúcar ni fruta (salvo frutillas).
// ---------------------------------------------------------------------------------------------------------
const KT = {
  huevosPalta: { title: 'Huevos duros con palta', parts: [P('huevo'), F('palta')], steps: ['Herví {huevo} 9-10 min.', 'Acompañá con {palta} de palta con sal, pimienta y limón.'] },
  quesoNueces: { title: 'Queso light en cubos con nueces', parts: [P('queso-light'), F('nueces')], steps: ['Serví {queso-light} de queso light en cubos con {nueces} de nueces.'] },
  jamonQueso: { title: 'Rollitos de jamón y queso con aceitunas', parts: [P('jamon'), X('queso-light', 30), F('aceitunas')], steps: ['Armá rollitos con {jamon} de jamón cocido natural y {queso-light} de queso light.', 'Acompañá con {aceitunas} de aceitunas.'] },
  cottageAlmendras: { title: 'Queso cottage con almendras y canela', parts: [P('cottage'), F('almendras')], steps: ['Serví {cottage} de queso cottage con canela.', 'Sumá {almendras} de almendras.'] },
  cottageFrutillas: { title: 'Queso cottage con frutillas', parts: [P('cottage'), X('frutillas', 80), F('almendras', { min: 0 })], steps: ['Serví {cottage} de queso cottage con {frutillas} de frutillas en cubos y canela.', '[Sumá {almendras} de almendras.]'] },
  frutos: { title: 'Puñado medido de nueces y almendras', parts: [F('nueces'), X('almendras', 15)], steps: ['Serví {nueces} de nueces y {almendras} de almendras medidas (no directo de la bolsa).'] },
  paltaSemillas: { title: 'Palta con limón, sal y semillas', parts: [F('palta'), X('semillas', 10)], steps: ['Cortá {palta} de palta, condimentá con limón y sal y espolvoreá {semillas} de semillas.'] },
  aceitunas: { title: 'Aceitunas con almendras', parts: [F('aceitunas'), X('almendras', 15)], steps: ['Serví {aceitunas} de aceitunas con {almendras} de almendras.'] },
  batido: { title: 'Batido de proteína con bebida de almendras', parts: [P('whey'), X('bebida-almendra', 250), F('almendras', { min: 0 })], steps: ['Licuá {whey} de proteína en polvo con {bebida-almendra} de bebida de almendras sin azúcar y hielo.', '[Acompañá con {almendras} de almendras.]'] },
} satisfies Record<string, R>;
const KETO: Record<SlotKind, R[]> = {
  breakfast: [
    { title: 'Huevos revueltos con palta, tomate y queso', parts: [P('huevo'), F('palta'), X('tomate', 80), X('queso-light', 30)], steps: ['Batí {huevo} y cocinalos revueltos en sartén antiadherente 2-3 min con {queso-light} de queso light.', 'Serví con {palta} de palta en láminas y {tomate} de tomate. Café o mate sin azúcar.'] },
    { title: 'Omelette de espinaca y champiñones con queso', parts: [P('huevo'), F('oliva'), X('espinaca', 60), X('champinones', 60), X('queso-light', 30)], steps: ['Salteá {champinones} de champiñones y {espinaca} de espinaca en {oliva} de aceite de oliva 3 min.', 'Sumá {huevo} batidos y {queso-light} de queso light; tapá y cociná a fuego bajo 3-4 min. Doblá y serví con café o mate sin azúcar.'] },
    { title: 'Queso cottage con nueces, frutillas y canela', parts: [P('cottage'), F('nueces'), X('frutillas', 80)], steps: ['Serví {cottage} de queso cottage con {frutillas} de frutillas en cubos y canela.', 'Sumá {nueces} de nueces picadas. Café o mate sin azúcar.'] },
    { title: 'Revuelto de claras y huevo con jamón y palta', parts: [P('claras', { min: 66 }), X('huevo', 60), X('jamon', 40), F('palta')], steps: ['Batí {claras} de claras con {huevo} y cociná revuelto con {jamon} de jamón cocido picado.', 'Acompañá con {palta} de palta pisada con limón y sal.'] },
    { title: 'Jamón cocido, queso y palta con café', parts: [P('jamon'), F('palta'), X('queso-light', 30), X('tomate', 60)], steps: ['Armá un plato con {jamon} de jamón cocido natural, {queso-light} de queso light y {tomate} de tomate.', 'Sumá {palta} de palta en láminas con sal y limón. Café o mate sin azúcar.'] },
    { title: 'Tofu salteado con espinaca y palta', parts: [P('tofu'), F('palta'), X('espinaca', 60)], steps: ['Desmenuzá {tofu} de tofu y salteá con {espinaca} de espinaca, cúrcuma, sal y pimienta 4-5 min.', 'Serví con {palta} de palta en láminas.'] },
  ],
  mid: [KT.huevosPalta, KT.quesoNueces, KT.frutos, KT.jamonQueso, KT.paltaSemillas],
  lunch: [
    { title: 'Pollo a la plancha con ensalada verde y palta', parts: [P('pollo'), F('oliva'), X('palta', 50), X('lechuga', 80), X('tomate', 100)], steps: ['Cociná {pollo} de pechuga de pollo a la plancha 5-6 min por lado.', 'Armá la ensalada con {lechuga} de lechuga, {tomate} de tomate y {palta} de palta; condimentá con {oliva} de aceite de oliva, sal y limón.'] },
    { title: 'Bife de cuadril con brócoli salteado en oliva', parts: [P('cuadril'), F('oliva'), X('brocoli', 150)], steps: ['Cociná {cuadril} de bife de cuadril a la plancha a tu punto.', 'Salteá {brocoli} de brócoli en {oliva} de aceite de oliva con ajo 4-5 min.'] },
    { title: 'Merluza al horno con zucchini y queso gratinado', parts: [P('merluza'), F('oliva'), X('zucchini', 150), X('queso-light', 30)], steps: ['Acomodá {merluza} de merluza y {zucchini} de zucchini en rodajas en una fuente con {oliva} de aceite de oliva.', 'Cubrí con {queso-light} de queso light y horneá a 200 °C 15-18 min.'] },
    { title: 'Cerdo a la plancha con rúcula, tomate y aceitunas', parts: [P('cerdo'), F('oliva'), X('rucula', 50), X('tomate', 100), X('aceitunas', 20)], steps: ['Cociná {cerdo} de solomillo de cerdo a la plancha 5 min por lado.', 'Ensalada: {rucula} de rúcula, {tomate} de tomate y {aceitunas} de aceitunas con {oliva} de aceite de oliva.'] },
  ],
  pre: [KT.batido, { title: 'Huevo duro con almendras', parts: [P('huevo'), F('almendras')], steps: ['Herví {huevo} 9-10 min.', 'Acompañá con {almendras} de almendras.'] }, KT.cottageFrutillas, { title: 'Jamón cocido con queso light', parts: [P('jamon'), X('queso-light', 30)], steps: ['Serví {jamon} de jamón cocido natural con {queso-light} de queso light.'] }],
  merienda: [KT.cottageFrutillas, KT.huevosPalta, KT.frutos, KT.quesoNueces, KT.paltaSemillas],
  dinner: [
    { title: 'Hamburguesas de carne con champiñones salteados y palta', parts: [P('picada'), F('palta'), X('champinones', 120), X('lechuga', 60)], steps: ['Formá medallones con {picada} de carne picada magra, sal y pimienta; cocinalos a la plancha 4 min por lado.', 'Salteá {champinones} de champiñones y serví con {lechuga} de lechuga y {palta} de palta.'] },
    { title: 'Omelette grande de espinaca y queso con ensalada de tomate', parts: [P('huevo'), F('oliva'), X('espinaca', 100), X('queso-light', 40), X('tomate', 100)], steps: ['Salteá {espinaca} de espinaca en {oliva} de aceite de oliva 2 min.', 'Sumá {huevo} batidos y {queso-light} de queso light; cociná tapado a fuego bajo 4-5 min.', 'Acompañá con {tomate} de tomate en rodajas con orégano.'] },
    { title: 'Pollo al horno con zapallitos y morrón asados', parts: [P('pollo'), F('oliva'), X('zapallito', 150), X('morron', 60)], steps: ['Acomodá {pollo} de pollo, {zapallito} de zapallito y {morron} de morrón en tiras en una fuente con {oliva} de aceite de oliva.', 'Horneá a 200 °C 25 min con sal, pimentón y ajo.'] },
    { title: 'Merluza a la plancha con ensalada de rúcula y palta', parts: [P('merluza'), F('palta'), X('rucula', 50), X('tomate', 100)], steps: ['Cociná {merluza} de merluza a la plancha 3-4 min por lado.', 'Ensalada: {rucula} de rúcula, {tomate} de tomate y {palta} de palta con limón y sal.'] },
  ],
  dessert: [
    { title: 'Frutillas con nueces', parts: [C('frutillas'), F('nueces')], steps: ['De postre: {frutillas} de frutillas con {nueces} de nueces picadas y canela.'] },
    { title: 'Queso cottage con canela', parts: [P('cottage'), F('almendras', { min: 0 })], steps: ['De postre: {cottage} de queso cottage con canela y esencia de vainilla[ y {almendras} de almendras].'] },
  ],
  extra: [KT.frutos, KT.quesoNueces, KT.aceitunas, KT.huevosPalta],
};

// ---------------------------------------------------------------------------------------------------------
// LOW CARB: carbos netos ~50-100 g/día de fuentes integrales (avena, pan integral, quinoa, legumbres, calabaza,
// frutillas, manzana); sin cereales refinados, azúcares ni tubérculos altos en carbos.
// ---------------------------------------------------------------------------------------------------------
const LOWCARB: Record<SlotKind, R[]> = {
  breakfast: [
    { title: 'Avena con yogur, frutillas y nueces', parts: [P('yogur', { min: 150 }), C('avena'), F('nueces'), X('frutillas', 100)], steps: ['Mezclá {yogur} de yogur natural con {avena} de avena arrollada.', 'Sumá {frutillas} de frutillas y {nueces} de nueces picadas.'] },
    { title: 'Huevos revueltos con tostada integral y palta', parts: [P('huevo'), C('pan'), F('palta'), X('tomate', 60)], steps: ['Batí {huevo} y cocinalos revueltos 2-3 min.', 'Tostá {pan} de pan integral; untá {palta} de palta y sumá {tomate} de tomate.'] },
    KETO.breakfast[1],
    { title: 'Queso cottage con frutillas y almendras', parts: [P('cottage'), C('frutillas'), F('almendras')], steps: ['Serví {cottage} de queso cottage con {frutillas} de frutillas y canela.', 'Sumá {almendras} de almendras.'] },
    { title: 'Tostada integral con palta y tomate + frutillas', parts: [C('pan'), F('palta'), X('tomate', 60), X('frutillas', 100)], steps: ['Tostá {pan} de pan integral y untá {palta} de palta con limón y sal.', 'Sumá {tomate} de tomate y acompañá con {frutillas} de frutillas. Café o mate sin azúcar.'] },
  ],
  mid: [
    { title: 'Yogur con frutillas y nueces', parts: [P('yogur', { min: 150 }), C('frutillas'), F('nueces')], steps: ['Serví {yogur} de yogur natural con {frutillas} de frutillas y {nueces} de nueces.'] },
    { title: 'Manzana con pasta de maní', parts: [C('manzana'), F('mani')], steps: ['Cortá {manzana} de manzana en gajos y untalos con {mani} de pasta de maní 100 % natural.'] },
    KT.frutos,
    KT.huevosPalta,
  ],
  lunch: [
    { title: 'Pollo grillado con quinoa y ensalada', parts: [P('pollo'), C('quinoa'), F('oliva'), X('lechuga', 60), X('tomate', 100)], steps: ['Cociná {pollo} de pechuga de pollo a la plancha 5-6 min por lado.', 'Serví con {quinoa} de quinoa cocida, {lechuga} de lechuga y {tomate} de tomate con {oliva} de aceite de oliva.'] },
    { title: 'Bife de cuadril con calabaza asada y ensalada verde', parts: [P('cuadril'), C('calabaza'), F('oliva'), X('lechuga', 80)], steps: ['Asá {calabaza} de calabaza en cubos a 200 °C 25 min con {oliva} de aceite de oliva.', 'Cociná {cuadril} de bife de cuadril a la plancha y serví con {lechuga} de lechuga.'] },
    { title: 'Bowl de atún con garbanzos, tomate y palta', parts: [P('atun'), C('garbanzos'), F('palta'), X('tomate', 100), X('lechuga', 50)], steps: ['Mezclá {atun} de atún al natural con {garbanzos} de garbanzos cocidos.', 'Sumá {tomate} de tomate, {lechuga} de lechuga y {palta} de palta; sal y limón.'] },
    KETO.lunch[1],
  ],
  pre: [
    { title: 'Yogur con frutillas y avena', parts: [P('yogur', { min: 150 }), C('frutillas'), X('avena', 20)], steps: ['Serví {yogur} de yogur natural con {frutillas} de frutillas y {avena} de avena.'] },
    { title: 'Manzana con queso light', parts: [C('manzana'), P('queso-light')], steps: ['Acompañá {manzana} de manzana con {queso-light} de queso light en cubos.'] },
    { title: 'Batido de proteína con frutillas', parts: [P('whey'), C('frutillas'), X('bebida-almendra', 250)], steps: ['Licuá {whey} de proteína en polvo con {frutillas} de frutillas y {bebida-almendra} de bebida de almendras sin azúcar.'] },
    { title: 'Tostada integral con jamón', parts: [P('jamon'), C('pan')], steps: ['Tostá {pan} de pan integral y sumá {jamon} de jamón cocido natural.'] },
    { title: 'Manzana con almendras', parts: [C('manzana'), F('almendras')], steps: ['Acompañá {manzana} de manzana con {almendras} de almendras.'] },
  ],
  merienda: [
    { title: 'Yogur con avena, frutillas y nueces', parts: [P('yogur', { min: 150 }), C('frutillas'), F('nueces'), X('avena', 20)], steps: ['Serví {yogur} de yogur natural con {avena} de avena, {frutillas} de frutillas y {nueces} de nueces.'] },
    { title: 'Tostada integral con queso untable y huevo', parts: [P('huevo'), C('pan'), X('untable', 20)], steps: ['Herví {huevo} 9-10 min.', 'Tostá {pan} de pan integral y untalo con {untable} de queso untable.'] },
    { title: 'Manzana con pasta de maní', parts: [C('manzana'), F('mani')], steps: ['Cortá {manzana} de manzana en gajos y untalos con {mani} de pasta de maní 100 % natural.'] },
    KT.cottageFrutillas,
  ],
  dinner: [
    { title: 'Merluza al horno con lentejas y espinaca', parts: [P('merluza'), C('lentejas'), F('oliva'), X('espinaca', 80)], steps: ['Horneá {merluza} de merluza a 200 °C 15 min con {oliva} de aceite de oliva.', 'Salteá {espinaca} de espinaca y mezclá con {lentejas} de lentejas cocidas.'] },
    KETO.dinner[0],
    { title: 'Pollo al horno con calabaza y brócoli', parts: [P('pollo'), C('calabaza'), F('oliva'), X('brocoli', 120)], steps: ['Acomodá {pollo} de pollo, {calabaza} de calabaza y {brocoli} de brócoli en una fuente con {oliva} de aceite de oliva.', 'Horneá a 200 °C 25-30 min con sal, pimentón y romero.'] },
    KETO.dinner[1],
  ],
  dessert: [
    { title: 'Frutillas con yogur', parts: [P('yogur', { min: 100 }), C('frutillas')], steps: ['De postre: {frutillas} de frutillas con {yogur} de yogur natural y canela.'] },
    { title: 'Manzana asada con canela y nueces', parts: [C('manzana'), F('nueces')], steps: ['De postre: {manzana} de manzana asada con canela y {nueces} de nueces picadas.'] },
  ],
  extra: [KT.frutos, { title: 'Manzana con pasta de maní', parts: [C('manzana'), F('mani')], steps: ['Cortá {manzana} de manzana en gajos y untalos con {mani} de pasta de maní 100 % natural.'] }, KT.huevosPalta, KT.cottageAlmendras],
};

export const RECIPES: Record<BankVariant, Record<SlotKind, R[]>> = { std: STD, stacc: STACC, veg: VEG, keto: KETO, lowcarb: LOWCARB };

/**
 * RECETARIO COACH JP en el banco: cada plato del catálogo entra en las comidas de su categoría y sólo en las
 * variantes que admite (Sin TACC con sus ingredientes aptos, Vegetariana sin carnes).
 *  · desayuno → Desayuno · plato principal → Almuerzo y Cena · merienda → Merienda
 *  · colación → Colación de media mañana / de tarde (y antes de entrenar si es de fácil digestión)
 */
// Postre saludable: también en la merienda / colación de la tarde y en el postre de la cena.
const KINDS_OF: Record<CatCategory, SlotKind[]> = { desayuno: ['breakfast'], plato_principal: ['lunch', 'dinner'], merienda: ['merienda'], colacion: ['mid', 'extra'], postre: ['merienda', 'dessert'] };
export const CATALOG_RECIPES: Record<BankVariant, Record<SlotKind, R[]>> = Object.fromEntries(
  (['std', 'stacc', 'veg', 'keto', 'lowcarb'] as BankVariant[]).map((v) => {
    const out = Object.fromEntries((Object.keys(STD) as SlotKind[]).map((k) => [k, [] as R[]])) as Record<SlotKind, R[]>;
    for (const d of CATALOG) {
      const r = catalogRecipe(d, v);
      if (!r) continue;
      const kinds = [...KINDS_OF[d.category], ...(d.category === 'colacion' && d.peri ? (['pre'] as SlotKind[]) : [])];
      const yieldInfo: YieldInfo = { yieldType: d.yieldType ?? 'individual', servings: d.servings ?? 1, unit: d.yieldUnit, storage: d.storage ?? '' };
      for (const k of kinds) out[k].push({ ...r, catId: d.id, yieldInfo });
    }
    return [v, out];
  }),
) as Record<BankVariant, Record<SlotKind, R[]>>;

// ---------------------------------------------------------------------------------------------------------
// Estructura de cada día: comidas según escalón y reparto de macros por comida.
// ---------------------------------------------------------------------------------------------------------

interface SlotDef {
  kind: SlotKind;
  name: string;
  role: MealRole;
  time: string;
  /** Peso relativo de proteína / carbos / grasas en el día. */
  w: [number, number, number];
}
const SLOT: Record<SlotKind, SlotDef> = {
  breakfast: { kind: 'breakfast', name: 'Desayuno', role: 'breakfast', time: '07:30', w: [1, 1, 1] },
  mid: { kind: 'mid', name: 'Colación de media mañana', role: 'snack', time: '10:30', w: [0.5, 0.5, 0.6] },
  lunch: { kind: 'lunch', name: 'Almuerzo', role: 'lunch', time: '13:00', w: [1.3, 1.2, 1.2] },
  pre: { kind: 'pre', name: 'Merienda', role: 'peri', time: '17:15', w: [0.5, 1, 0.2] },
  merienda: { kind: 'merienda', name: 'Merienda', role: 'snack', time: '17:00', w: [0.6, 0.5, 0.7] },
  dinner: { kind: 'dinner', name: 'Cena', role: 'dinner', time: '21:00', w: [1.3, 1.1, 1.1] },
  dessert: { kind: 'dessert', name: 'Postre', role: 'dinner', time: '21:00', w: [0.2, 0.3, 0.2] },
  extra: { kind: 'extra', name: 'Colación de tarde', role: 'snack', time: '16:00', w: [0.4, 0.5, 0.4] },
};

/**
 * Cantidad de comidas del día: 4 (mujer, escalón base), 5, o 6 sólo el día de entreno del hombre en escalón denso.
 * Entreno al mediodía (11:30-14:00): 5 tomas limpias (media mañana antes, almuerzo después, merienda y cena).
 */
export function mealCount(sex: Sex, tierB: boolean, day: MealDay, tr: BankTraining = DEFAULT_TRAINING) {
  if (sex === 'F') return tierB ? 5 : 4;
  return tierB && day === 'on' && !isMidday(tr) ? 6 : 5;
}

export type BankTraining = Training;
export type BankMainTimes = MainTimes;
export { DEFAULT_TRAINING, trainingOf };

interface Placed extends SlotDef {
  at: number;
}

/**
 * Agenda argentina del día (agenda.ts): Desayuno · Colación de media mañana · Almuerzo · Merienda (pre-entreno) ·
 * Cena. La cena siempre cierra el día. A la mañana el desayuno pasa a después de entrenar y la colación
 * queda a media mañana; a la tarde-noche la merienda se refuerza como pre-entreno.
 */
function daySlots(n: number, day: MealDay, tr: BankTraining = DEFAULT_TRAINING, fixed: BankMainTimes = {}, noMid = false): Placed[] {
  const on = day === 'on';
  const a = mainAnchors(on, tr, fixed);
  const at = (kind: SlotKind, t: number, name = SLOT[kind].name): Placed => ({ ...SLOT[kind], name, time: hhmm(t), at: t });
  const mains = [at('breakfast', a.B, a.bName), at('lunch', a.L, a.lName), at('dinner', a.D)];
  const evening = on && tr.start >= 15 * 60;
  const n0 = n - 3;
  let order: ('mid' | 'merienda' | 'pre')[] = n0 === 1 ? (evening ? ['pre', 'merienda'] : ['merienda', 'mid']) : n0 === 2 ? (evening ? ['mid', 'pre', 'merienda'] : ['mid', 'merienda']) : evening ? ['mid', 'pre', 'merienda'] : ['mid', 'merienda', 'pre'];
  if (!on) order = order.filter((k) => k !== 'pre');
  // «Colación de media mañana: No» en la ficha: esa toma no existe (la energía va a las otras).
  if (noMid) order = order.filter((k) => k !== 'mid');
  // Merienda fijada en la ficha: va primero para quedarse con su horario exacto.
  if (fixed.merienda !== undefined && order.includes('merienda')) order = ['merienda', ...order.filter((k) => k !== 'merienda')];
  const taken = [...mains];
  let left = n0;
  for (const kind of order) {
    if (!left) break;
    const tries = snackTries(kind, a, tr);
    const { lo, hi } = tries;
    // La colación de media mañana va a mitad de camino entre el desayuno y el almuerzo (no pegada al desayuno),
    // salvo que entrene a la mañana (ahí la agenda la usa como toma de después de entrenar).
    const mid = (a.B + a.L) / 2;
    const times = kind === 'merienda' && fixed.merienda !== undefined ? [fixed.merienda, ...tries.times] : kind === 'mid' && !(on && tr.start < 13 * 60) ? [...tries.times].sort((x, y) => Math.abs(x - mid) - Math.abs(y - mid)) : tries.times;
    const t = times.find((x) => x > lo && x < hi && fits(x, taken.map((p) => p.at), a, tr, on));
    if (t === undefined) continue;
    taken.push(at(kind, t));
    left--;
  }
  // Carbos alrededor del entreno: la toma de antes suma carbos y baja grasas (digestión liviana); la de después
  // repone glucógeno. El total del día no cambia, sólo cómo se reparte.
  // La toma previa al entreno se llama «Merienda» (o «Colación de media mañana» si entrena a la mañana); el
  // «pre-entreno» queda como dato secundario (rol peri / reparto de carbos), no en el nombre.
  const preAt = new Set<Placed>();
  const shift = (p: Placed): Placed => {
    if (!on || p.kind === 'pre') return p;
    if (/después de entrenar/.test(p.name)) return { ...p, w: [p.w[0], p.w[1] * 1.3, p.w[2] * 0.8] };
    if (preAt.has(p)) return { ...p, w: [p.w[0] * 0.8, p.w[1] * 1.2, p.w[2] * 0.6] };
    return p;
  };
  const hasPre = taken.some((x) => x.kind === 'pre');
  const hasPostMerienda = on && taken.some((x) => (x.kind === 'merienda' || x.kind === 'mid') && x.at >= tr.end && x.at <= tr.end + 120 && x.kind === 'merienda');
  return taken
    .map((p) => {
      if (p.kind === 'pre') {
        const morning = !taken.some((x) => x.kind === 'mid') && p.at >= 9 * 60 && p.at < 12 * 60;
        return { ...p, name: morning ? 'Colación de media mañana' : hasPostMerienda ? 'Colación antes de entrenar' : 'Merienda' };
      }
      // Si la merienda pre-entreno existe, la otra toma de la tarde pasa a «Colación de tarde» (sin nombres repetidos).
      if (p.kind === 'merienda' && hasPre && !(on && p.at >= tr.end && p.at <= tr.end + 120)) return { ...p, name: 'Colación de tarde' };
      if ((p.kind === 'mid' || p.kind === 'merienda') && on) {
        if (p.at >= tr.end && p.at <= tr.end + 120) return { ...p, name: `${p.name} (después de entrenar)` };
        if (p.at < tr.start && p.at >= tr.start - 120) {
          const q = { ...p };
          preAt.add(q);
          return q;
        }
      }
      return p;
    })
    .map((p) => {
      const q = { ...p, name: p.kind === 'breakfast' ? a.bName : p.kind === 'lunch' ? a.lName : p.name };
      if (preAt.has(p)) preAt.add(q);
      return shift(q);
    })
    .sort((x, y) => x.at - y.at);
}

// ---------------------------------------------------------------------------------------------------------
// Motor: macros del objetivo → gramos dentro de los topes → cierre del día por densidad energética.
// ---------------------------------------------------------------------------------------------------------

type Tot = { p: number; c: number; f: number; kcal: number };
const kcalOf = (m: { p: number; c: number; f: number }) => m.p * 4 + m.c * 4 + m.f * 9;
const totals = (items: FoodItem[]): Tot => {
  const t = items.reduce((a, i) => ({ p: a.p + i.p, c: a.c + i.c, f: a.f + i.f }), { p: 0, c: 0, f: 0 });
  return { ...t, kcal: kcalOf(t) };
};

/** Macros del día (g) a partir del objetivo y el peso; respeta el piso de energía subiendo los carbos. */
export function dayTargets(goal: GoalDef, sex: Sex, weightKg: number, variant: BankVariant = 'std') {
  const mk = (d: { c: number; f: number }, isOn: boolean) => {
    const p = goal.p[sex];
    let c = d.c;
    const kcal = kcalOf({ p: p * weightKg, c: c * weightKg, f: d.f * weightKg });
    if (kcal < KCAL_FLOOR[sex]) c += (KCAL_FLOOR[sex] - kcal) / 4 / weightKg;
    if (variant !== 'keto' && variant !== 'lowcarb') return { p, c: Math.round(c * 100) / 100, f: d.f };
    // Protocolos: mismas calorías del objetivo; carbos netos acotados y el resto de la energía con grasas.
    //  · Keto: ~30 g/día de carbos del plato (las verduras suman, el total queda ≤ 50 g) y proteína moderada 1,6-2,0 g/kg.
    //  · Low carb: 50-100 g/día (un poco más el día de entreno) con proteína del objetivo (máx. 2,2 g/kg).
    const day = Math.max(kcal, KCAL_FLOOR[sex]);
    const pp = variant === 'keto' ? Math.min(2.0, Math.max(1.6, p)) : Math.min(sex === 'F' ? 2.0 : 2.2, p);
    const cDay = variant === 'keto' ? 30 : Math.min(100, Math.max(50, weightKg * (isOn ? 1.1 : 0.8)));
    const ff = Math.max(0.8, (day - 4 * pp * weightKg - 4 * cDay) / 9 / weightKg);
    const r2 = (x: number) => Math.round(x * 100) / 100;
    return { p: r2(pp), c: r2(cDay / weightKg), f: r2(ff) };
  };
  const on = mk(goal.on, true);
  const off = mk(goal.off, false);
  const grams = (g: Macros) => ({ p: g.p * weightKg, c: g.c * weightKg, f: g.f * weightKg });
  return { gkg: { on, off }, on: { ...grams(on), kcal: kcalOf(grams(on)) }, off: { ...grams(off), kcal: kcalOf(grams(off)) } };
}

const stepOf = (id: string) => {
  const u = FOOD_BY_ID[id]?.unit;
  if (id === 'huevo' || id === 'claras' || FOOD_BY_ID[id]?.group === 'protein-snack') return unitStep(id);
  // Las tapas de tarta se porcionan con cuchillo (de a 5 g), no por unidad.
  if (u && u.grams <= 60 && FOOD_BY_ID[id].group !== 'dairy-protein' && !/^tapa-tarta/.test(id)) return u.grams;
  return 5;
};

interface Ctx extends CapCtx {
  sex: Sex;
  /** Protocolo Keto / Low Carb: el cierre del día suma grasas (y en low carb, frutillas), nunca carbos rápidos. */
  diet?: 'keto' | 'lowcarb';
  /** Filtro de alérgenos del alumno para los módulos de densidad (nueces, etc.). */
  ok?: (foodId: string) => boolean;
}

/** Gramos de una receta para un objetivo de macros, cada ingrediente dentro de su rango (tope duro incluido). */
function solve(rec: R, T: Tot, ctx: Ctx): Record<string, number> {
  const g: Record<string, number> = {};
  const lim = (p: ComboPart) => {
    const cap = portionCap(p.id, ctx);
    // La proteína y el carbo que dan nombre al plato siempre van (al menos su porción mínima real);
    // la grasa y lo marcado con min: 0 (proteína en polvo opcional, nueces) pueden quedar afuera.
    // Lo que nombra el título (la palta de «tostadas con palta») también va siempre.
    const lo = p.min !== undefined && p.min > 0 ? Math.min(p.min, cap.min) : (p.min ?? (p.r === 'p' || p.r === 'c' || promised(rec.title, p.id) ? cap.min : 0));
    return { lo: Math.min(lo, cap.max), hi: Math.min(p.max ?? Infinity, cap.max), capMin: cap.min };
  };
  rec.parts.forEach((p) => (g[p.id] = p.r === 'x' ? Math.min(fixedGrams(p, ctx), portionCap(p.id, ctx).max) : 0));
  const macro = (k: 'p' | 'c' | 'f', skip: string) => rec.parts.reduce((a, p) => (p.id === skip ? a : a + (FOOD_BY_ID[p.id][k] * g[p.id]) / 100), 0);
  for (let it = 0; it < 6; it++) {
    recoat(rec, g);
    for (const k of ['p', 'c', 'f'] as const) {
      const part = rec.parts.find((p) => p.r === k);
      if (!part) continue;
      const per = FOOD_BY_ID[part.id][k] / 100;
      if (!(per > 0)) continue;
      const { lo, hi, capMin } = lim(part);
      const st = stepOf(part.id);
      let v = Math.round(Math.max(0, (T[k] - macro(k, part.id)) / per) / st) * st;
      // Porciones mínimas reales: un ingrediente o va en porción de verdad o no va (nada de 8 g de whey).
      if (v > 0 && v < capMin) v = v >= capMin / 2 || lo > 0 ? capMin : 0;
      g[part.id] = Math.min(hi, Math.max(lo, v));
    }
  }
  recoat(rec, g);
  fitVolume(rec, g, ctx);
  recoat(rec, g);
  return g;
}

/** Cantidad fija de un ingrediente: en la mujer, guarniciones de verdura y fruta un 25 % más chicas y leche ≤ 200 ml. */
function fixedGrams(p: ComboPart, ctx: Ctx) {
  const g = p.g ?? 0;
  if (ctx.sex !== 'F') return g;
  const grp = FOOD_BY_ID[p.id]?.group;
  if (grp === 'veg' || grp === 'fruit') return Math.max(50, Math.round((g * 0.75) / 5) * 5);
  if (p.id === 'leche' || p.id === 'leche-deslactosada') return Math.min(g, 200);
  return g;
}

/**
 * Tope de volumen sólido de la toma (MEAL_VOLUME): si el plato quedó grande, achica primero la guarnición de
 * verdura / fruta (hasta el 60 %), después el carbo y por último la proteína, nunca por debajo de su porción mínima.
 */
function fitVolume(rec: R, g: Record<string, number>, ctx: Ctx, cap = mealVolumeCap(ctx.sex, ctx.role)) {
  const order: { id: string; floor: number }[] = [
    ...rec.parts.filter((p) => p.r === 'x' && ['veg', 'fruit'].includes(FOOD_BY_ID[p.id]?.group ?? '')).map((p) => ({ id: p.id, floor: Math.round(fixedGrams(p, ctx) * 0.6) })),
    ...rec.parts.filter((p) => p.r === 'c').map((p) => ({ id: p.id, floor: p.min ?? portionCap(p.id, ctx).min })),
    ...rec.parts.filter((p) => p.r === 'f').map((p) => ({ id: p.id, floor: promised(rec.title, p.id) ? portionCap(p.id, ctx).min : 0 })),
    ...rec.parts.filter((p) => p.r === 'p').map((p) => ({ id: p.id, floor: p.min !== undefined && p.min > 0 ? Math.min(p.min, portionCap(p.id, ctx).min) : (p.min ?? portionCap(p.id, ctx).min) })),
  ];
  for (const { id, floor } of order) {
    const over = solidGrams(g) - cap;
    if (over <= 0) return;
    if (isLiquid(id) || !(g[id] > floor)) continue;
    const st = stepOf(id);
    const next = Math.max(floor, Math.floor((g[id] - over) / st) * st);
    g[id] = next < portionCap(id, ctx).min && floor === 0 ? 0 : next;
  }
}

/** Guarniciones de verdura / fruta de la opción 1 que se pueden achicar (hasta el 60 %) para hacer lugar a un carbo. */
const sides = (w: Work, ctx: Ctx) =>
  w.recipes[0].parts.filter((p) => p.r === 'x' && ['veg', 'fruit'].includes(FOOD_BY_ID[p.id]?.group ?? '')).map((p) => ({ id: p.id, floor: Math.round(fixedGrams(p, ctx) * 0.6) }));

/** Gramos sólidos que todavía entran en la toma (los líquidos no cuentan), contando lo que ceden las guarniciones. */
function roomFor(w: Work, id: string, ctx: Ctx) {
  if (isLiquid(id)) return Infinity;
  const cap = w.vol ? w.vol() : mealVolumeCap(ctx.sex, w.slot.role);
  const give = sides(w, ctx).filter((s) => s.id !== id).reduce((a, s) => a + Math.max(0, (w.grams[0][s.id] ?? 0) - s.floor), 0);
  return cap - solidGrams(w.grams[0]) + give;
}

/** Hace lugar achicando guarniciones de verdura / fruta (poca energía por gramo) antes de agrandar un carbo denso. */
function makeRoom(w: Work, id: string, need: number, ctx: Ctx) {
  const cap = w.vol ? w.vol() : mealVolumeCap(ctx.sex, w.slot.role);
  let over = solidGrams(w.grams[0]) + need - cap;
  for (const s of sides(w, ctx)) {
    if (over <= 0) return;
    if (s.id === id) continue;
    const cur = w.grams[0][s.id] ?? 0;
    const cut = Math.min(over, Math.max(0, cur - s.floor));
    const st = stepOf(s.id);
    const next = Math.max(s.floor, Math.floor((cur - cut) / st) * st);
    w.grams[0][s.id] = next;
    over -= cur - next;
  }
}

const toItems = (g: Record<string, number>) =>
  Object.entries(g)
    .filter(([, v]) => v > 0)
    .map(([id, v]) => itemFromFood(id, v));

interface Work {
  slot: SlotDef;
  T: Tot;
  recipes: R[];
  /** Gramos de cada opción (la 1 es la que cierra el día). */
  grams: Record<string, number>[];
  added: Set<string>;
  /** Volumen sólido disponible (el postre comparte el de la cena). */
  vol?: () => number;
  /** Tope de energía de la toma (colaciones y la toma de antes de entrenar); sin tope en las comidas principales. */
  kcalCap?: number;
  /** Toma de antes de entrenar (≤ 2 h): poca grasa; la isotónica para el entreno va acá. */
  pre?: boolean;
  /** Toma de después de entrenar: proteína + carbos para recuperar, sin isotónica ni grasas agregadas. */
  post?: boolean;
  /** Comida principal 1-4 h antes de entrenar: sin agregar grasas (palta, aceite extra). */
  preMain?: boolean;
  /** Todas las recetas aptas de la comida (de acá salen alternativas parejas con la opción 1). */
  pool?: R[];
}

/** Energía de lo que se come en la toma (la isotónica es para durante el entreno). */
const eatenKcal = (g: Record<string, number>) => totals(toItems(Object.fromEntries(Object.entries(g).filter(([id]) => id !== 'isotonica')))).kcal;
/** Gramos que todavía entran por el tope de energía de la toma (Infinity sin tope). */
function kcalRoomGrams(w: Work, id: string, st: number) {
  if (w.kcalCap === undefined || id === 'isotonica') return Infinity;
  const kpg = kcalOf(FOOD_BY_ID[id]) / 100;
  return Math.max(0, Math.floor((w.kcalCap - eatenKcal(w.grams[0])) / kpg / st) * st);
}

/** Ingrediente ajustable de la opción 1 para subir / bajar energía (los fijos y las verduras no se tocan). */
const adjustable = (w: Work, k: 'p' | 'c' | 'f') => w.recipes[0].parts.filter((p) => p.r === k).map((p) => p.id);

/** Módulos de densidad por comida: lo que se suma (en este orden) cuando faltan calorías. */
const MODULES: Record<SlotKind, { c: string[]; f: string[] }> = {
  breakfast: { c: ['miel', 'naranja'], f: ['nueces'] },
  mid: { c: ['banana', 'miel'], f: ['nueces'] },
  lunch: { c: ['naranja'], f: ['oliva', 'palta'] },
  pre: { c: ['miel', 'banana'], f: [] },
  merienda: { c: ['dulce-membrillo', 'manzana'], f: ['nueces'] },
  dinner: { c: ['naranja'], f: ['oliva'] },
  dessert: { c: [], f: [] },
  extra: { c: [], f: [] },
};
const KETO_MODULES: Record<SlotKind, { c: string[]; f: string[] }> = {
  breakfast: { c: [], f: ['nueces', 'palta', 'oliva'] },
  mid: { c: [], f: ['almendras', 'nueces'] },
  lunch: { c: [], f: ['oliva', 'palta'] },
  pre: { c: [], f: ['almendras', 'palta'] },
  merienda: { c: [], f: ['nueces', 'almendras'] },
  dinner: { c: [], f: ['oliva', 'palta'] },
  dessert: { c: [], f: [] },
  extra: { c: [], f: ['almendras', 'palta'] },
};
const LOWCARB_MODULES: Record<SlotKind, { c: string[]; f: string[] }> = {
  ...KETO_MODULES,
  breakfast: { c: ['frutillas'], f: ['nueces', 'palta'] },
  mid: { c: ['frutillas'], f: ['almendras', 'nueces'] },
  merienda: { c: ['manzana'], f: ['nueces'] },
};
/** Módulos de densidad de cada comida según el protocolo del alumno. */
const modsOf = (kind: SlotKind, ctx: { diet?: 'keto' | 'lowcarb' }) => (ctx.diet === 'keto' ? KETO_MODULES : ctx.diet === 'lowcarb' ? LOWCARB_MODULES : MODULES)[kind];
const moduleTitle = (id: string, kind: SlotKind) =>
  id === 'naranja' ? (kind === 'lunch' || kind === 'dinner' ? ' + fruta de postre' : ' + una mandarina') : ({ nueces: ' + nueces', banana: ' + banana', manzana: ' + manzana', miel: ' + miel', 'dulce-membrillo': ' + dulce de membrillo', palta: ' + palta', semillas: ' + semillas', almendras: ' + almendras', aceitunas: ' + aceitunas', frutillas: ' + frutillas', oliva: '', isotonica: ' + bebida isotónica para el entreno', 'galletas-arroz': ' + galletas de arroz' } as Record<string, string>)[id] ?? '';
/** Título con tramos opcionales "[ con proteína|whey]": sólo se nombra lo que el plato lleva de verdad. */
const titleFor = (title: string, g: Record<string, number>) => title.replace(/\[([^|\]]*)\|([a-z-]+)\]/g, (_, txt: string, id: string) => ((g[id] ?? 0) > 0 ? txt : ''));

function dayKcal(ws: Work[]) {
  return ws.reduce((a, w) => a + totals(toItems(w.grams[0])).kcal, 0);
}

/** Cambia una cantidad dentro de su rango; devuelve las kcal que movió. */
function nudge(w: Work, id: string, kcalWanted: number, ctx: Ctx, opts: { allowNew?: boolean; floor?: number; max?: number } = {}): number {
  const g = w.grams[0];
  const ref = FOOD_BY_ID[id];
  const kpg = kcalOf(ref) / 100;
  if (!(kpg > 0)) return 0;
  const base = portionCap(id, { ...ctx, role: w.slot.role });
  const cap = { min: base.min, max: Math.min(base.max, opts.max ?? Infinity) };
  const cur = g[id] ?? 0;
  if (cur === 0 && !opts.allowNew) return 0;
  const st = stepOf(id);
  let next: number;
  if (kcalWanted > 0) {
    const want = cur + Math.max(st, Math.round(kcalWanted / kpg / st) * st);
    next = Math.min(cap.max, Math.max(cur === 0 ? cap.min : cur, want));
    // Tope de volumen de la toma: si no entra, se agranda hasta donde entra (o se busca densidad en otro lado).
    const room = roomFor(w, id, ctx);
    if (next - cur > room) next = cur + Math.max(0, Math.floor(room / st) * st);
    const kroom = kcalRoomGrams(w, id, st);
    if (next - cur > kroom) next = cur + kroom;
    if (next > 0 && next < cap.min) return 0;
    if (!isLiquid(id) && next > cur) makeRoom(w, id, next - cur, ctx);
  } else {
    const floor = opts.floor ?? cap.min;
    const want = cur - Math.max(st, Math.round(-kcalWanted / kpg / st) * st);
    next = Math.max(floor, want);
    if (next < cap.min && floor === 0) next = 0;
  }
  if (next === cur) return 0;
  g[id] = next;
  if (cur === 0) w.added.add(id);
  if (next === 0) {
    delete g[id];
    w.added.delete(id);
  }
  // Milanesa: el pan rallado acompaña a la proteína.
  const coat = w.recipes[0].parts.find((p) => p.coat);
  let dCoat = 0;
  if (coat && w.recipes[0].parts.some((p) => p.r === 'p' && p.id === id)) {
    const was = g[coat.id] ?? 0;
    recoat(w.recipes[0], g);
    dCoat = ((g[coat.id] ?? 0) - was) * (kcalOf(FOOD_BY_ID[coat.id]) / 100);
  }
  return (next - cur) * kpg + dCoat;
}

function dayMacros(ws: Work[]): Tot {
  return ws.reduce((a, w) => {
    const t = totals(toItems(w.grams[0]));
    return { p: a.p + t.p, c: a.c + t.c, f: a.f + t.f, kcal: a.kcal + t.kcal };
  }, { p: 0, c: 0, f: 0, kcal: 0 });
}

type Move = [Work, string, { allowNew?: boolean; floor?: number; max?: number }];
/** Módulo de densidad: como mucho 1 unidad por comida (1 fruta de postre, 1 banana, 1 cda de aceite). */
const MODULE_MAX: Record<string, number> = { almendras: 30, frutillas: 150, naranja: 150, banana: 120, manzana: 180, nueces: 30, semillas: 30, oliva: 15, miel: 20, 'dulce-membrillo': 20, palta: 50 };
/** Equivalente seguro de un módulo de densidad para un alumno con alergia. */
const MODULE_SAFE: Record<string, string> = { nueces: 'semillas', almendras: 'semillas', mani: 'semillas' };

/**
 * Cierre del día: lleva la opción 1 de cada comida al total de calorías (±2 %) corrigiendo primero el macro más
 * desviado. Faltan calorías: sube el macro (carbos o grasas) más por debajo de su meta, con los ingredientes de la
 * receta hasta su tope y después con módulos de densidad (fruta de postre, aceite, frutos secos); si todo está al
 * tope, colación extra. Sobran: baja el macro más pasado (lo agregado primero; la proteína nunca por debajo de su
 * porción mínima real). Lejos de la meta reparte entre todas las comidas; cerca, hace el ajuste fino que mejor cierra.
 */
function closeDay(ws: Work[], target: Tot, ctx: Ctx, extraLeft: { n: number }, mkExtra: () => Work | null) {
  // Mujer: la energía que falta sale primero de densidad limpia (miel, membrillo, frutos secos, palta, aceite) y
  // recién después de agrandar el plato. Hombre: primero el plato (dentro de su tope), después los módulos.
  const up = (k: 'c' | 'f'): Move[] => (ctx.sex === 'F' ? [...mods(k), ...parts(k)] : [...parts(k), ...mods(k)]);
  // Keto / low carb: la energía sale de las grasas, así que antes y después de entrenar también van (la regla no aplica).
  const noFat = (w: Work) => !ctx.diet && (w.pre || w.post || w.preMain);
  const parts = (k: 'c' | 'f'): Move[] => ws.filter((w) => !(k === 'f' && noFat(w))).flatMap((w) => adjustable(w, k).map((id): Move => [w, id, { allowNew: k === 'f' }]));
  // Carbo líquido para el entreno (isotónica): en la toma pegada al entreno (antes o después), sin volumen sólido.
  // Sólo en la toma de ANTES (para tomar durante la sesión): después de entrenar la recarga es comida de verdad.
  const preTraining = (w: Work) => !!w.pre;
  // Una colación suma como mucho 2 módulos de densidad (nada de «galletas + banana + miel + nueces + fruta»).
  const snackFull = (w: Work, id: string) => !ctx.diet && !w.added.has(id) && ((w.kcalCap !== undefined && w.added.size >= (w.post ? 3 : 2)) || (w.slot.kind === 'breakfast' && w.added.size >= 3));
  const mods = (k: 'c' | 'f'): Move[] => [
    ...ws.flatMap((w) => (k === 'c' && preTraining(w) && !ctx.diet && (!ctx.ok || ctx.ok('isotonica')) ? [[w, 'isotonica', { allowNew: true, max: 500 }] as Move] : [])),
    ...ws.flatMap((w) =>
      modsOf(w.slot.kind, ctx)[k]
        .filter((id) => !adjustable(w, k).includes(id) && !(k === 'f' && w.recipes[0].parts.some((p) => p.r === 'f' && FOOD_BY_ID[p.id].group === 'fat')))
        // Alergia: el módulo se cambia por su equivalente seguro (nueces → semillas) o se saltea.
        .map((id) => (ctx.ok && !ctx.ok(id) ? (MODULE_SAFE[id] ?? '') : id))
        .filter((id) => id && (!ctx.ok || ctx.ok(id)) && !adjustable(w, k).includes(id))
        // Con postre en la cena, nada de fruta de postre aparte (un solo postre).
        .filter((id) => !(w.slot.kind === 'dinner' && ws.some((d) => d.slot.kind === 'dessert')))
        .filter((id) => !(k === 'f' && noFat(w)) && !snackFull(w, id))
        // Miel o dulce de membrillo no van sobre un plato salado (tostadas con tomate, jamón, palta…).
        .filter((id) => !(SWEET_MODS.has(id) && isSavory(w.recipes[0])))
        .map((id): Move => [w, id, { allowNew: true, max: ctx.diet ? undefined : MODULE_MAX[id] }]),
    ),
  ];
  // Si sobra energía, se recorta primero lo más tarde del día (la cena, cerca de dormir) y después hacia atrás.
  const late = [...ws].sort((a, b) => ((b.slot as Placed).at ?? 0) - ((a.slot as Placed).at ?? 0));
  const down = (k: 'p' | 'c' | 'f'): Move[] => [
    ...late.filter((w) => !(w.post && k !== 'f')).flatMap((w) => [...w.added].filter((id) => (k === 'f' ? [...modsOf(w.slot.kind, ctx).f, 'semillas'] : [...modsOf(w.slot.kind, ctx).c, 'isotonica']).includes(id)).map((id): Move => [w, id, { floor: 0 }])),
    ...late.filter((w) => !(w.post && k !== 'f')).flatMap((w) => adjustable(w, k).map((id): Move => [w, id, k === 'f' && !promised(w.recipes[0].title, id) ? { floor: 0 } : {}])),
  ];
  const kpgOf = (id: string) => kcalOf(FOOD_BY_ID[id]) / 100;
  // Antes de cerrar: proteína muy por encima de la meta (varias comidas en su porción mínima) se recorta una vez
  // hacia la mínima real; después el cierre nunca la vuelve a subir salvo que todo lo demás esté al tope.
  for (let i = 0; i < 20; i++) {
    const D = dayMacros(ws);
    if (D.p <= target.p * 1.1) break;
    let m = 0;
    for (const [w, id, o] of down('p')) m += Math.abs(nudge(w, id, -Math.min(120, (D.p - target.p * 1.1) * 4), ctx, o));
    if (!m) break;
  }
  for (let guard = 0; guard < 400; guard++) {
    const D = dayMacros(ws);
    const gap = target.kcal - D.kcal;
    const dev = { p: D.p / target.p - 1, c: D.c / target.c - 1, f: D.f / target.f - 1 };
    if (Math.abs(gap) <= target.kcal * 0.02) return;
    let lists: Move[][];
    if (gap > 0) {
      // Keto: la energía que falta sale siempre de grasas; low carb: carbos sólo mientras estén por debajo de su meta.
      const order = (['c', 'f'] as const).slice().sort((a, b) => dev[a] - dev[b]).filter((k) => !(k === 'c' && (ctx.diet === 'keto' || (ctx.diet === 'lowcarb' && dev.c >= 0))));
      lists = order.map((k) => up(k));
    } else {
      const order = (['p', 'c', 'f'] as const).slice().sort((a, b) => dev[b] - dev[a]);
      lists = order.map((k) => down(k));
    }
    let moved = 0;
    const fine = Math.abs(gap) < target.kcal * 0.08;
    for (const list of lists) {
      if (!list.length) continue;
      if (fine) {
        // Ajuste fino: el único movimiento que más acerca al total sin pasarse.
        let best: { m: Move; err: number } | null = null;
        for (const m of list) {
          const [w, id] = m;
          const cur = w.grams[0][id] ?? 0;
          const base = portionCap(id, { ...ctx, role: w.slot.role });
          const cap = { min: base.min, max: Math.min(base.max, m[2].max ?? Infinity) };
          const st = stepOf(id);
          const g = Math.round(gap / kpgOf(id) / st) * st || Math.sign(gap) * st;
          const floor = m[2].floor ?? cap.min;
          let next = gap > 0 ? Math.min(cap.max, Math.max(cur === 0 ? cap.min : cur, cur + g)) : Math.max(floor, cur + g);
          if (gap > 0) {
            const room = roomFor(w, id, ctx);
            if (next - cur > room) next = cur + Math.max(0, Math.floor(room / st) * st);
            const kroom = kcalRoomGrams(w, id, st);
            if (next - cur > kroom) next = cur + kroom;
            if (next > 0 && next < cap.min) continue;
          }
          if (gap < 0 && next < cap.min && floor === 0) next = 0;
          if (cur === 0 && !m[2].allowNew) continue;
          const err = Math.abs(gap - (next - cur) * kpgOf(id));
          if (next !== cur && err < Math.abs(gap) && (!best || err < best.err)) best = { m, err };
        }
        if (best) moved = Math.abs(nudge(best.m[0], best.m[1], gap, ctx, best.m[2]));
      } else {
        // Reparto con presupuesto: cada comida toma su parte del faltante y nunca se mueve más de lo que falta.
        let rem = gap;
        list.forEach(([w, id, o], k) => {
          if (Math.abs(rem) < target.kcal * 0.01 || Math.sign(rem) !== Math.sign(gap)) return;
          const left = list.length - k;
          const m = nudge(w, id, rem / left, ctx, o);
          rem -= m;
          moved += Math.abs(m);
        });
      }
      if (moved) break;
    }
    if (!moved && gap > 0 && extraLeft.n > 0) {
      const ex = mkExtra();
      if (ex) {
        ws.push(ex);
        extraLeft.n--;
        continue;
      }
    }
    // Último recurso (carbos y grasas al tope): más proteína, primero en desayuno y colaciones; el almuerzo y la cena
    // sólo mientras no pasen su techo por plato (no un plato de 70 g de proteína por cerrar calorías).
    if (!moved && gap > 0) {
      const main = (w: Work) => w.slot.kind === 'lunch' || w.slot.kind === 'dinner';
      const room = (w: Work) => !main(w) || totals(toItems(w.grams[0])).p < w.T.p + 4;
      // La de después de entrenar también (proteína de recuperación, hasta su tope por toma).
      const ps = [...late.filter((w) => w.post).flatMap((w) => adjustable(w, 'p').map((id): Move => [w, id, {}])), ...down('p').map((m): Move => [m[0], m[1], {}])];
      for (const [w, id, o] of [...ps.filter(([w]) => !main(w)), ...ps.filter(([w]) => main(w))]) if (!moved && room(w)) moved = nudge(w, id, gap, ctx, o);
    }
    if (!moved) return;
  }
}

/** Lleva una alternativa a las kcal de la opción 1 (dentro de los topes) moviendo sus carbos, grasas y proteína. */
function fitAlt(rec: R, g: Record<string, number>, kcal: number, slot: SlotDef, ctx: Ctx, volCap?: number) {
  const w: Work = { slot, T: { p: 0, c: 0, f: 0, kcal }, recipes: [rec], grams: [g], added: new Set(), vol: volCap === undefined ? undefined : () => volCap };
  if (volCap !== undefined) fitVolume(rec, g, ctx, volCap);
  for (let guard = 0; guard < 60; guard++) {
    const gap = kcal - totals(toItems(g)).kcal;
    if (Math.abs(gap) <= kcal * 0.05) return;
    let moved = 0;
    for (const k of (gap > 0 ? ['c', 'f', 'p'] : ['f', 'c', 'p']) as ('p' | 'c' | 'f')[]) {
      for (const id of adjustable(w, k)) {
        // Al recortar, el carbo / grasa que da nombre al plato no baja de su mínimo explícito (el arroz del arroz con leche).
        const pm = rec.parts.find((p) => p.id === id)?.min;
        // Lo que nombra el título (la palta de «tostadas con palta») no se quita: baja hasta su porción mínima.
        const keepIt = promised(rec.title, id);
        moved = nudge(w, id, gap, ctx, { floor: gap < 0 && k !== 'p' ? (pm && pm > 0 ? pm : keepIt ? undefined : 0) : undefined });
        if (moved) break;
      }
      if (moved) break;
    }
    if (!moved) return;
  }
}

/**
 * Alternativa pareja con la opción 1: primero la proteína (el ingrediente proteico se acerca a la de la opción 1),
 * después las calorías con carbos y grasas. Las opciones de una comida quedan a ±10 % kcal y ±15 % proteína.
 */
function fitAltPK(rec: R, g: Record<string, number>, tgt: { kcal: number; p: number }, slot: SlotDef, ctx: Ctx, volCap?: number): string[] {
  const w: Work = { slot, T: { p: tgt.p, c: 0, f: 0, kcal: tgt.kcal }, recipes: [rec], grams: [g], added: new Set(), vol: volCap === undefined ? undefined : () => volCap };
  if (volCap !== undefined) fitVolume(rec, g, ctx, volCap);
  for (let round = 0; round < 3; round++) {
    const gp = tgt.p - totals(toItems(g)).p;
    if (Math.abs(gp) > Math.max(tgt.p * 0.08, 2))
      for (const id of adjustable(w, 'p')) {
        const per = FOOD_BY_ID[id].p / 100;
        if (!(per > 0)) continue;
        if (nudge(w, id, (gp / per) * (kcalOf(FOOD_BY_ID[id]) / 100), ctx, {})) break;
      }
    fitAlt(rec, g, tgt.kcal, slot, ctx, volCap);
  }
  // Si con su receta no llega a las calorías de la opción 1: los mismos módulos de densidad de la comida (fruta,
  // frutos secos, miel), como mucho 2 (3 en el desayuno, como la opción 1), y quedan nombrados en el título.
  const added: string[] = [];
  // Antes de entrenar, si la fruta y la miel no alcanzan: galletas de arroz (carbo liviano, sin grasa).
  const preExtra = slot.kind === 'pre' && !ctx.diet ? ['galletas-arroz'] : [];
  for (const id of [...modsOf(slot.kind, ctx).c, ...preExtra, ...modsOf(slot.kind, ctx).f]) {
    if (added.length >= (slot.kind === 'breakfast' || preExtra.length ? 3 : 2) || totals(toItems(g)).kcal >= tgt.kcal * 0.95) break;
    if (rec.parts.some((p) => p.id === id) || (ctx.ok && !ctx.ok(id)) || (SWEET_MODS.has(id) && isSavory(rec))) continue;
    if (nudge(w, id, tgt.kcal - totals(toItems(g)).kcal, ctx, { allowNew: true, max: ctx.diet ? undefined : MODULE_MAX[id] })) added.push(id);
  }
  return added;
}
/** ¿La alternativa queda pareja con la opción 1? (±10 % kcal y ±15 % proteína, o 5 g en tomas chicas). */
/** En la toma de antes de entrenar (carbos simples) la proteína es mínima: tolerancia absoluta de 8 g. */
export const OPTION_PARITY = { kcal: 0.1, p: 0.15, pAbs: 5, pAbsPre: 8 };
const parityErr = (main: { kcal: number; p: number }, alt: { kcal: number; p: number }) => ({ k: Math.abs(alt.kcal / Math.max(1, main.kcal) - 1), p: Math.abs(alt.p - main.p) });
const parityOk = (main: { kcal: number; p: number }, alt: { kcal: number; p: number }, pre = false) => {
  const e = parityErr(main, alt);
  return e.k <= OPTION_PARITY.kcal && e.p <= Math.max(OPTION_PARITY.p * main.p, pre ? OPTION_PARITY.pAbsPre : OPTION_PARITY.pAbs);
};

/**
 * Orden de las opciones según el objetivo: en hipertrofia y rendimiento (más carbos, proteína 1,8-2 g/kg) las
 * colaciones arrancan por las livianas en proteína; en definición y recomposición, por las proteicas (saciedad).
 */
function ordered(goal: BankGoal, kind: SlotKind, recs: R[], lightF = false, proteinFirst = false): R[] {
  const lean = (r: R) => (r.parts.some((p) => p.r === 'p' && (p.min ?? 1) > 0) || r.parts.some((p) => p.r === 'x' && /alfajor|yogur|whey|barra|huevo|queso|jamon/.test(p.id)) ? 1 : 0);
  // Desayuno de la mujer liviana: la opción sin proteína animal (tostadas con palta y fruta) entra entre las 5 opciones
  // (segunda), para que el cierre la use si la proteína del día se pasa de 2,3 g/kg.
  if (kind === 'breakfast') {
    if (!lightF) return recs.filter((r) => lean(r) === 1).concat(recs.filter((r) => lean(r) === 0));
    const light = recs.filter((r) => lean(r) === 0);
    const rest = recs.filter((r) => lean(r) === 1);
    return [...rest.slice(0, 1), ...light.slice(0, 1), ...rest.slice(1), ...light.slice(1)];
  }
  if (!['pre', 'mid', 'merienda', 'dessert', 'extra'].includes(kind)) return recs;
  // Mujer liviana (< 60 kg): con el bife de ≥ 120 g en almuerzo y cena la proteína ya está cubierta; las colaciones
  // arrancan por fruta, frutos secos, palta o tostadas.
  // Antojos: las colaciones arrancan por las proteicas (más saciedad), salvo la de antes de entrenar.
  const carbFirst = kind === 'pre' || (!proteinFirst && (lightF || goal === 'hip' || goal === 'ren'));
  return [...recs].sort((a, b) => (carbFirst ? lean(a) - lean(b) : lean(b) - lean(a)));
}

/**
 * MUJER SIN LECHE FLUIDA: la leche como bebida (vaso de leche, café con leche, licuados, leche con cacao) cuesta
 * volumen y saciedad. En la mujer el café con leche pasa a café apenas cortado (un chorrito de 30 ml), el vaso de
 * leche y el licuado de leche a yogur griego chico, y el licuado con proteína se hace con agua.
 */
const MILK = new Set(['leche', 'leche-deslactosada']);
function femaleNoMilk(rec: R): R {
  const milk = rec.parts.find((p) => MILK.has(p.id));
  if (!milk) return rec;
  const steps = rec.steps ?? [];
  // Café con leche → café apenas cortado.
  if (milk.r === 'x' && /caf[eé] con leche/i.test(rec.title)) {
    return {
      ...rec,
      title: rec.title.replace(/(C|c)af[eé] con leche/g, (_, c: string) => (c === 'C' ? 'Café' : 'café') + ' apenas cortado'),
      parts: rec.parts.map((p) => (p === milk ? { ...p, g: 30 } : p)),
      steps: steps.map((t) => t.replace(/caf[eé] con \{(leche[a-z-]*)\} de leche( descremada)?/g, 'café apenas cortado (un chorrito: {$1} de leche$2)')),
    };
  }
  // Licuado con proteína: con agua fría (la proteína deja de ser opcional).
  if (milk.r === 'x' && rec.parts.some((p) => p.id === 'whey')) {
    return {
      ...rec,
      title: rec.title.replace(/Licuado de leche, banana y avena\[ con proteína\|whey\]/, 'Licuado con agua, banana, avena y proteína').replace(/Licuado de leche y banana\[ con proteína\|whey\]/, 'Licuado con agua, banana y proteína'),
      parts: rec.parts.filter((p) => p !== milk).map((p) => (p.id === 'whey' ? { ...p, min: 20 } : p)),
      steps: steps.map((t) => t.replace(/Licuá \{leche[a-z-]*\} de leche con/, 'Licuá 250 ml de agua fría con').replace(/\[ y (\{whey\}[^\]]*)\]/, ' y $1')),
    };
  }
  // Vaso de leche / licuado de leche / leche con cacao → yogur griego chico.
  if (milk.r === 'p') {
    return {
      ...rec,
      title: rec.title
        .replace(/un vaso de leche/, 'un yogur griego chico')
        .replace(/^Licuado de leche, banana y avena/, 'Yogur griego con banana y avena')
        .replace(/^Licuado de leche y banana/, 'Yogur griego con banana')
        .replace(/^Leche con cacao amargo/, 'Yogur griego con cacao amargo'),
      parts: rec.parts.map((p) => (p === milk ? { id: 'yogur', r: 'p' as const, min: 120 } : p)),
      steps: steps.map((t) =>
        t
          .replace(/Tomá \{leche[a-z-]*\} de leche con \{cacao-amargo\} de cacao amargo\./, 'Mezclá {yogur} de yogur griego con {cacao-amargo} de cacao amargo.')
          .replace(/Tomá \{leche[a-z-]*\} de leche( descremada)?\./, 'Sumá {yogur} de yogur griego.')
          .replace(/Licuá \{leche[a-z-]*\} de leche con/, 'Mezclá {yogur} de yogur griego con'),
      ),
    };
  }
  return rec;
}

/** Recetas con legumbres: pesadas para la comida de antes de entrenar (gases, fibra, digestión lenta). */
const LEGUMES = new Set(['lentejas', 'garbanzos', 'porotos', 'hummus', 'soja-texturizada']);
/** Grasas densas que no van en la toma de antes de entrenar. */
const PRE_FATS = new Set(['mani', 'nueces', 'almendras', 'palta', 'semillas', 'aceitunas', 'oliva']);
/** Preparaciones largas (horno, guisos, caseras): al final para quien «casi no cocina». */
const ELABORATE = /horno|guis|caser|milanesa|panqueque|pizza|tarta|bud[ií]n|mug cake|alb[oó]ndiga|relleno|lasa[ñn]a|empanada|ñoquis|asad[oa]s/i;
const hasPart = (r: R, ids: Set<string>) => r.parts.some((p) => ids.has(p.id));
/** Toma apta para antes de entrenar: sin grasas densas ni un vaso de leche. */
const preFriendly = (r: R) => !r.parts.some((p) => PRE_FATS.has(p.id) && (p.r === 'f' ? (p.min ?? 1) > 0 || true : (p.g ?? 0) >= 10)) && !r.parts.some((p) => MILK.has(p.id) && (p.r !== 'x' || (p.g ?? 0) >= 200) && !(p.r === 'p' && p.min === 0));
/** Puntaje de la toma de después de entrenar: proteína real (lo primero) + carbos, sin grasa agregada. */
const postScore = (r: R) =>
  (r.parts.some((p) => p.r === 'p' && (p.min ?? 1) > 0) || r.parts.some((p) => p.r === 'x' && ['yogur', 'leche', 'huevo', 'queso-light', 'jamon', 'ricota', 'yogur-proteico', 'barra-proteica', 'alfajor-proteico'].includes(p.id)) ? 3 : 0) +
  (r.parts.some((p) => p.r === 'c') || r.parts.some((p) => p.r === 'x' && ['fruit', 'carb'].includes(FOOD_BY_ID[p.id]?.group ?? '')) ? 2 : 0) -
  (r.parts.some((p) => p.r === 'f' && PRE_FATS.has(p.id)) ? 1 : 0);

/** ¿El título nombra este ingrediente? (entonces no se puede quitar al ajustar la opción). */
const promised = (title: string, id: string) => missingPromises(title, [{ foodId: id, grams: 1 }]).length < missingPromises(title, []).length;
/** Ingredientes salados: a un plato con estos no se le suman miel ni dulce de membrillo. */
const SAVORY = new Set(['tomate', 'vegetales', 'lechuga', 'jamon', 'atun', 'pollo', 'queso-light', 'queso-fetas', 'palta', 'hummus', 'aceitunas']);
const SWEET_MODS = new Set(['miel', 'dulce-membrillo']);
const isSavory = (r: R) => r.parts.some((p) => SAVORY.has(p.id));
/** Merienda argentina (2.º desayuno): infusión + pan / tostadas / galletas / avena / yogur / huevo / queso, no fruta sola. */
/** Bocaditos dulces y postres (trufas, bombones, mousse, flan): colación o postre, nunca desayuno. */
const SWEET_BITE = /trufa|bocadit|bomb[oó]n|mousse|\bflan\b/i;
const BREAKFAST_NO = new Set(['arroz', 'yamani', 'arroz-integral', 'fideos', 'fideos-integrales', 'fideos-sin-tacc', 'lentejas', 'garbanzos', 'porotos']);
const PRE_NO = new Set(['nueces', 'almendras', 'mani', 'mani-tostado', 'semillas']);
const MERIENDA_BASE = new Set(['cereal', 'dairy-protein', 'eggs', 'protein-snack', 'whey']);
const argMerienda = (r: R) => r.parts.some((p) => MERIENDA_BASE.has(FOOD_BY_ID[p.id]?.group ?? '') && (p.r !== 'x' || (p.g ?? 0) >= 15));

/** Sin cafeína de noche (≥ 19:30 o la cena): el mate y el café pasan a té de hierbas / leche sola. */
const NIGHT_FROM = 19 * 60 + 30;
function decaf(text: string) {
  return text
    .replace(/^Mate con (\w)/, (_, c: string) => c.toUpperCase())
    .replace(/^Mate, (\w)/, (_, c: string) => c.toUpperCase())
    .replace(/^Café con leche y /, 'Vaso de leche y ')
    .replace(/ con café con leche/, ' con un vaso de leche')
    .replace(/\s*Con mate( amargo)?( o (té|café))?\./g, ' Con té de hierbas o agua.')
    .replace(/\s*Con mate o café\./g, ' Con té de hierbas o agua.')
    .replace(/Con mate( o té)?\./g, 'Con té de hierbas o agua.')
    .replace(/Café o mate sin azúcar\./g, 'Con té de hierbas o agua.')
    .replace(/café con \{(leche[a-z-]*)\} de leche/g, '{$1} de leche tibia')
    .replace(/ Con mate\.$/, ' Con té de hierbas o agua.');
}

function buildDay(sel: BankSelection, day: MealDay, tierB: boolean, target: Tot, tr: BankTraining, fixed: BankMainTimes, allergies: Allergen[], weightKg = 70, prefs: BankPrefs = {}): Meal[] {
  const sex = sexOf(sel.plan);
  const veg = sel.variant === 'veg' || allergies.includes('veg');
  const diet = sel.variant === 'keto' || sel.variant === 'lowcarb' ? sel.variant : undefined;
  const ctx: Ctx = { sex, veg, diet, ok: allergies.length ? (id) => !(FOOD_ALLERGENS[id] ?? []).some((a) => allergies.includes(a)) : undefined };
  const goalId = goalOf(sel.plan).id;
  const lightF = sex === 'F' && weightKg <= 62;
  const forSex = (lists: Record<SlotKind, R[]>) => (sex === 'F' ? (Object.fromEntries(Object.entries(lists).map(([k, list]) => [k, list.map((r) => r.female ?? femaleNoMilk(r))])) as Record<SlotKind, R[]>) : lists);
  const base = forSex(RECIPES[sel.variant]);
  const cat = forSex(CATALOG_RECIPES[sel.variant]);
  // Alergias: recetas aptas primero; si no alcanzan, las otras con el ingrediente sustituido por un equivalente seguro.
  // Como mucho 5 opciones por comida (la sugerida + 4 alternativas): 3 clásicas del banco + 2 del Recetario Coach JP,
  // que rotan entre el día de entreno y el de descanso y entre almuerzo y cena (más variedad en la semana).
  type Moment = { pre?: boolean; post?: boolean; preMain?: boolean; merienda?: boolean; late?: boolean };
  const fav = new Set(prefs.favorites ?? []);
  const avoid = new Set(prefs.aversions ?? []);
  const prefScore = (r: R) => Math.min(2, r.parts.filter((p) => fav.has(p.id)).length) - (prefs.quick && ELABORATE.test(r.title) ? 2 : 0);
  /** Saca lo que no corresponde al momento (o lo manda al final si no quedan opciones suficientes) y ordena por preferencias. */
  const tune = (list: R[], k: SlotKind, m: Moment) => {
    const keep = (bad: (r: R) => boolean, xs: R[]) => (xs.filter((r) => !bad(r)).length >= 3 ? xs.filter((r) => !bad(r)) : [...xs.filter((r) => !bad(r)), ...xs.filter(bad)]);
    let xs = keep((r) => hasPart(r, avoid), list);
    if (m.preMain) xs = keep((r) => hasPart(r, LEGUMES), xs);
    if (m.pre && !diet) xs = keep((r) => !preFriendly(r), xs);
    if (m.merienda) xs = keep((r) => !argMerienda(r), xs);
    if (k === 'breakfast') xs = xs.filter((r) => !SWEET_BITE.test(r.title));
    // Postre de una cena a menos de 2 h de dormir: liviano y sin proteína agregada (fruta), la proteína ya está en la cena.
    if (m.late && k === 'dessert') xs = keep((r) => r.parts.some((p) => p.r === 'p' && (p.min ?? 1) > 0), xs);
    xs = xs.map((r, i) => ({ r, i, s: prefScore(r) + (m.post ? postScore(r) * 2 : 0) })).sort((a, b) => b.s - a.s || a.i - b.i).map((x) => x.r);
    return xs;
  };
  // Antojos: en definición y recomposición las colaciones arrancan por las proteicas (saciedad). En rendimiento e
  // hipertrofia no: ahí los carbos mandan (rendimiento y recuperación) y la estrategia es el postre que cierra el día.
  const proteinFirst = !!prefs.cravings && goalId !== 'ren' && goalId !== 'hip';
  const cache = new Map<string, R[]>();
  const poolCache = new Map<string, R[]>();
  const recipesFor = (k: SlotKind, m: Moment = {}): R[] => {
    const key = `${k}|${m.pre ? 1 : 0}${m.post ? 1 : 0}${m.preMain ? 1 : 0}${m.merienda ? 1 : 0}${m.late ? 1 : 0}`;
    const hit = cache.get(key);
    if (hit) return hit;
      const opt = { veg, role: SLOT[k].role, sex };
      const pf = proteinFirst || (k === 'dessert' && !!prefs.cravings && !m.late);
      const orig = tune(ordered(goalId, k, safeRecipes(base[k], allergies, opt), lightF, pf), k, m);
      const fromCat = tune(ordered(goalId, k, safeRecipes(cat[k] ?? [], allergies, opt), lightF, pf), k, m);
      // Cada plan maestro (objetivo × sexo) arranca en otro punto del recetario: entre los 24 planes se usa completo.
      const seed = BANK_GOALS.findIndex((g) => g.id === goalId) * 2 + (sex === 'F' ? 0 : 1);
      const off = fromCat.length ? (seed * 4 + (day === 'off' ? 2 : 0) + (k === 'dinner' ? 2 * 8 + 4 : 0) + (k === 'extra' ? 3 : 0)) % fromCat.length : 0;
      const rot = [...fromCat.slice(off), ...fromCat.slice(0, off)];
      const pick = [...orig.slice(0, 3), ...rot.slice(0, 2)];
      const rest = [...orig.slice(3), ...rot.slice(2)];
      const out = [...pick, ...rest].slice(0, 5);
      cache.set(key, out);
      poolCache.set(key, [...pick, ...rest]);
      return out;
  };
  /** Todas las recetas aptas de la comida (para encontrar alternativas que queden parejas con la opción 1). */
  // Comidas equivalentes de donde también salen alternativas (con los filtros del momento: pre liviano, merienda
  // argentina, sin lo que no come): almuerzo ↔ cena, merienda ↔ desayuno ↔ colaciones.
  const RELATED: Record<SlotKind, SlotKind[]> = { breakfast: ['merienda'], mid: ['extra', 'merienda'], merienda: ['mid', 'extra', 'breakfast'], extra: ['mid', 'merienda'], pre: ['mid', 'extra'], lunch: ['dinner'], dinner: ['lunch'], dessert: [] };
  const poolFor = (k: SlotKind, m: Moment = {}) => {
    const key = (kk: SlotKind) => `${kk}|${m.pre ? 1 : 0}${m.post ? 1 : 0}${m.preMain ? 1 : 0}${m.merienda ? 1 : 0}${m.late ? 1 : 0}`;
    const out: R[] = [];
    const seen = new Set<string>();
    for (const kk of [k, ...RELATED[k]]) {
      recipesFor(kk, m);
      for (const r of poolCache.get(key(kk)) ?? []) {
        // Desayuno: de la merienda no se toman platos con arroz, fideos o legumbres (arroz con leche).
        if (k === 'breakfast' && kk !== k && r.parts.some((p) => BREAKFAST_NO.has(p.id))) continue;
        if (k === 'breakfast' && SWEET_BITE.test(r.title)) continue;
        if (!seen.has(r.title)) (seen.add(r.title), out.push(r));
      }
    }
    return out;
  };
  const recipes = Object.fromEntries((Object.keys(base) as SlotKind[]).map((k) => [k, recipesFor(k)])) as Record<SlotKind, R[]>;
  /** Momento de cada toma respecto del entreno (sólo el día de entreno). */
  const bedAt = prefs.bedTime && /^\d{2}:\d{2}$/.test(prefs.bedTime) ? +prefs.bedTime.slice(0, 2) * 60 + +prefs.bedTime.slice(3, 5) : undefined;
  const momentOf = (slot: SlotDef): Moment => {
    const at = (slot as Placed).at ?? +slot.time.slice(0, 2) * 60 + +slot.time.slice(3, 5);
    const base: Moment = {};
    if (slot.kind === 'merienda' && /^Merienda/.test(slot.name)) base.merienda = true;
    if ((slot.kind === 'dinner' || slot.kind === 'dessert') && bedAt !== undefined && (((bedAt - at) % 1440) + 1440) % 1440 < 120) base.late = true;
    if (day !== 'on') return base;
    const withBase = (m: Moment): Moment => ({ ...base, ...m });
    const snack = slot.role === 'snack' || slot.role === 'peri';
    if (snack && at < tr.start && tr.start - at <= 120) return withBase({ pre: true });
    if (snack && at >= tr.end && at <= tr.end + 120) return withBase({ post: true });
    if ((slot.role === 'lunch' || slot.role === 'breakfast') && at < tr.start && tr.start - at >= 60 && tr.start - at <= 240) return withBase({ preMain: true });
    return base;
  };
  // La comida principal 1-4 h antes de entrenar: un poco más de carbos y menos grasa (digestión más rápida).
  const noMid = (prefs.noMidMorning ?? []).includes(day);
  const slots = daySlots(mealCount(sex, tierB, day, tr), day, tr, fixed, noMid).map((p) => (momentOf(p).preMain ? { ...p, w: [p.w[0], p.w[1] * 1.1, p.w[2] * 0.75] as [number, number, number] } : p));
  const wsum = slots.reduce((a, k) => [a[0] + k.w[0], a[1] + k.w[1], a[2] + k.w[2]], [0, 0, 0]);
  const mainPCap = Math.max(Math.min(55, Math.max(45, 0.6 * weightKg)), target.p * 0.27);
  const mkWork = (slot: SlotDef, share?: [number, number, number], only?: R[]): Work => {
    const s = share ?? [slot.w[0] / wsum[0], slot.w[1] / wsum[1], slot.w[2] / wsum[2]];
    const T = { p: target.p * s[0], c: target.c * s[1], f: target.f * s[2], kcal: 0 };
    const m = momentOf(slot);
    const snack = slot.role === 'snack' || slot.role === 'peri';
    const at = (slot as Placed).at ?? 0;
    // Tope: el mayor entre el fijo por sexo y una fracción del día (colación ≤ 15 %, pre ≤ 9 %, post ≤ 18 %), para que
    // un atleta de 4.000 kcal tenga colaciones proporcionadas sin que ninguna se vuelva un plato principal.
    // Cena a menos de 2 h de dormir: ≤ 22 % del día (mín. 560 / 720 kcal) contando el postre, proteína ≤ 0,55 g/kg.
    if (m.late && slot.kind === 'dinner') T.p = Math.min(T.p, 0.55 * weightKg);
    // Plato principal: techo de proteína por toma (45-55 g, ~0,6 g/kg) salvo que la meta del día lo pida (atletas muy
    // grandes); lo que sobra va a carbos, así el día queda en su g/kg y no en 2,3 por porciones de 200 g de carne.
    if (slot.kind === 'lunch' || slot.kind === 'dinner') T.p = Math.min(T.p, mainPCap);
    const lateCap = Math.max(sex === 'F' ? 560 : 720, target.kcal * 0.22);
    const kcalCap = m.late && slot.kind === 'dinner'
      ? lateCap
      : m.late && slot.kind === 'dessert'
        ? Math.round(lateCap * 0.2)
        : snack && slot.kind !== 'dessert'
        ? m.pre && tr.start - at <= 75 && !ctx.diet
          ? Math.max(SNACK_KCAL[sex].pre, target.kcal * 0.09)
          : m.post
            ? Math.max(SNACK_KCAL[sex].post, target.kcal * 0.22)
            : Math.max(SNACK_KCAL[sex].snack, target.kcal * 0.15)
        : undefined;
    // Después de entrenar: proteína para recuperar (~0,3 g/kg) y carbos para reponer glucógeno (≥ 0,7 g/kg).
    if (m.post) T.p = Math.max(T.p, Math.min(40, (sex === 'F' ? 0.25 : 0.3) * weightKg) + 0.5);
    if (m.post && !ctx.diet) {
      T.c = Math.max(T.c, 0.8 * weightKg);
      T.f = Math.min(T.f, 8);
    }
    if (m.pre && !ctx.diet) T.f = Math.min(T.f, PRE_FAT_MAX * 0.6);
    T.kcal = kcalOf(T);
    if (kcalCap !== undefined && T.kcal > kcalCap * 0.92) {
      // La colación no crece más allá de su tope: lo que sobra lo reparte el cierre del día en las principales.
      const k = (kcalCap * 0.92) / T.kcal;
      if (m.post) {
        T.f *= k;
        T.c = Math.max(0, (kcalCap * 0.92 - T.p * 4 - T.f * 9) / 4);
      } else {
        T.p *= k;
        T.c *= k;
        T.f *= k;
      }
      T.kcal = kcalOf(T);
    }
    const recs = only ?? recipesFor(slot.kind, m);
    const w: Work = { slot, T, recipes: recs, grams: recs.map((r) => solve(r, T, { ...ctx, role: slot.role })), added: new Set(), kcalCap, ...m, pool: only ? undefined : poolFor(slot.kind, m) };
    // Comida principal antes de entrenar: un plato más chico (85 % del volumen) para no entrenar pesado.
    if (m.preMain) {
      const vc = Math.round(mealVolumeCap(sex, slot.role) * 0.85);
      w.vol = () => vc;
      w.recipes.forEach((r, i) => fitVolume(r, w.grams[i], { ...ctx, role: slot.role }, vc));
    }
    // Las porciones mínimas pueden pasar el tope: se recorta primero la grasa, después el carbo y la proteína.
    const c2 = { ...ctx, role: slot.role };
    trimToCap(w);
    // Después de entrenar la proteína es un piso: con porciones enteras (huevos de a uno) se redondea para arriba.
    if (m.post)
      for (const id of adjustable(w, 'p')) {
        const per = FOOD_BY_ID[id].p / 100;
        for (let i = 0; i < 3 && per > 0 && totals(toItems(w.grams[0])).p < T.p; i++) {
          const before = w.grams[0][id] ?? 0;
          nudge(w, id, ((T.p - totals(toItems(w.grams[0])).p) / per) * (kcalOf(FOOD_BY_ID[id]) / 100) + kcalOf(FOOD_BY_ID[id]) / 4, c2);
          if ((w.grams[0][id] ?? 0) <= before) break;
        }
      }
    // La de después de entrenar es la comida de recuperación: un poco más de volumen que una colación común.
    if (m.post) {
      const vp = mealVolumeCap(sex, 'snack') + 60;
      w.vol = () => vp;
    }
    // Después de entrenar: si la receta no llega a los carbos de recuperación, se completa con fruta o miel
    // (la energía va a reponer glucógeno ahora y no a agrandar la cena antes de dormir).
    if (m.post && !ctx.diet) {
      const cNow = () => totals(toItems(w.grams[0])).c;
      for (const id of [...adjustable(w, 'c'), 'banana', 'miel']) {
        if (cNow() >= T.c * 0.95) break;
        if (ctx.ok && !ctx.ok(id)) continue;
        const isNew = !(id in w.grams[0]) && !adjustable(w, 'c').includes(id);
        nudge(w, id, (T.c - cNow()) * 4, c2, { allowNew: true, max: isNew ? MODULE_MAX[id] : undefined });
      }
    }
    if (m.pre && !ctx.diet)
      for (const id of adjustable(w, 'f'))
        for (let i = 0; i < 6 && totals(toItems(w.grams[0])).f > PRE_FAT_MAX; i++) if (!nudge(w, id, -(totals(toItems(w.grams[0])).f - PRE_FAT_MAX) * 9, c2, { floor: 0 })) break;
    return w;
  };
  /** Recorta una toma hasta su tope de energía (grasa → carbo → proteína; lo que nombra el título no se quita). */
  function trimToCap(w: Work) {
    const cap = w.kcalCap;
    if (cap === undefined) return;
    const c2 = { ...ctx, role: w.slot.role };
    // Después de entrenar la proteína es un piso (recuperación): el recorte sale de grasa y carbos.
    for (const k of (w.post ? ['f', 'c'] : ['f', 'c', 'p']) as ('f' | 'c' | 'p')[])
      for (const id of adjustable(w, k)) {
        const floor = k === 'f' && !promised(w.recipes[0].title, id) ? 0 : undefined;
        for (let i = 0; i < 6 && eatenKcal(w.grams[0]) > cap; i++) if (!nudge(w, id, cap - eatenKcal(w.grams[0]), c2, floor === 0 ? { floor: 0 } : {})) break;
      }
  }
  const ws = slots.map((k) => mkWork(k));
  // Atletas grandes que con los topes no llegan: primero una colación de tarde (o de media mañana) donde entre en la
  // agenda; si no hay lugar, un postre saludable dentro de la cena. Nunca una comida suelta después de cenar.
  const extraLeft = { n: 2 };
  const busy = (t: number) => day === 'on' && t > tr.start - 30 && t < tr.end + 15;
  const dinnerAt = slots.find((x) => x.kind === 'dinner')!.at;
  const mkExtra = (): Work | null => {
    const placed = ws.map((w) => (w.slot as Placed).at).filter((x) => x !== undefined);
    const lunchAt = slots.find((x) => x.kind === 'lunch')!.at;
    // Último lugar: 20:00, entre una merienda temprana y una cena tardía (a 2 h de cada una).
    const t = [16 * 60, 15 * 60 + 30, 15 * 60, 11 * 60, 11 * 60 + 30, 18 * 60 + 30, 19 * 60, r15(tr.end + 30), 20 * 60].find(
      (x) => ws.filter((w) => w.slot.kind !== 'dessert').length < 6 && x >= 9 * 60 && x <= dinnerAt - 120 && !busy(x) && placed.every((y) => Math.abs(y - x) >= 120) && !(noMid && x < slots.find((q) => q.kind === 'lunch')!.at),
    );
    if (t !== undefined) {
      const name = t < lunchAt ? 'Colación de media mañana' : 'Colación de tarde';
      return mkWork({ ...SLOT.extra, name, time: hhmm(t), at: t } as Placed, [0.12, 0.12, 0.1]);
    }
    return mkDessert();
  };
  const mkDessert = (small = false): Work | null => {
    if (ws.some((w) => w.slot.kind === 'dessert') || !recipes.dessert?.length) return null;
    // Postre: si la cena ya tenía fruta de postre, la reemplaza (un solo postre).
    const dinner = ws.find((w) => w.slot.kind === 'dinner')!;
    if (dinner.added.has('naranja')) {
      delete dinner.grams[0].naranja;
      dinner.added.delete('naranja');
    }
    // El postre de los antojos es chico (≈ 5 % del día): cierra el día con algo dulce y medido, no es otra comida.
    const dSlot = { ...SLOT.dessert, at: dinnerAt, time: hhmm(dinnerAt) } as Placed;
    const dLate = !!momentOf(dSlot).late;
    const dw = mkWork(dSlot, small ? [0.05, dLate ? 0.02 : 0.05, 0.04] : [0.08, dLate ? 0.03 : 0.1, 0.08], [recipesFor('dessert', momentOf(dSlot))[0]]);
    // El postre comparte el volumen de la cena (es parte de la misma toma): la cena le hace lugar.
    fitVolume(dinner.recipes[0], dinner.grams[0], { ...ctx, role: 'dinner' }, mealVolumeCap(sex, 'dinner') - solidGrams(dw.grams[0]));
    dw.vol = () => mealVolumeCap(sex, 'dinner') - solidGrams(dinner.grams[0]);
    // Cena tardía: el postre entra dentro del tope de la cena (la cena le hace lugar en energía también).
    if (dinner.kcalCap !== undefined && dw.kcalCap !== undefined) {
      dinner.kcalCap = Math.max(0, dinner.kcalCap - dw.kcalCap);
      trimToCap(dinner);
      trimToCap(dw);
    }
    dinner.vol = () => mealVolumeCap(sex, 'dinner') - solidGrams(dw.grams[0]);
    fitVolume(dw.recipes[0], dw.grams[0], { ...ctx, role: 'dinner' }, dw.vol());
    return dw;
  };
  // Antojos frecuentes: el día cierra con un postre saludable dentro de la cena (proteico, medido) en vez de
  // prohibir lo dulce; las colaciones ya arrancan por las proteicas (más saciedad).
  if (prefs.cravings) {
    const d = mkDessert(true);
    if (d) ws.push(d);
  }
  closeDay(ws, target, ctx, extraLeft, mkExtra);
  const carbCeil = () => {
  // Keto / Low Carb: techo de carbos NETOS del día (keto 42 g, low carb su meta de 50-100 g). Primero se bajan los
  // carbos ajustables y los módulos de carbo; si no alcanza, las colaciones y el desayuno rotan a su opción con
  // menos carbos. Después el día se vuelve a cerrar con grasas.
  if (ctx.diet) {
    const lim = ctx.diet === 'keto' ? 38 : Math.max(50, Math.min(96, target.c));
    const netOf = (g: Record<string, number>) => netCarbs(toItems(g));
    const dayNet = () => ws.reduce((a, w) => a + netOf(w.grams[0]), 0);
    for (let round = 0; round < 12 && dayNet() > lim; round++) {
      let cut = 0;
      for (const w of ws) {
        for (const id of [...adjustable(w, 'c'), ...[...w.added].filter((x) => modsOf(w.slot.kind, ctx).c.includes(x))]) {
          if (dayNet() <= lim) break;
          cut += Math.abs(nudge(w, id, -Math.min(300, (dayNet() - lim) * 4 * 1.4), ctx, w.added.has(id) ? { floor: 0 } : {}));
        }
      }
      if (!cut) {
        let best: { w: Work; i: number; save: number } | null = null;
        for (const w of ws) {
          if (w.recipes.length < 2) continue;
          const cur = netOf(w.grams[0]);
          w.grams.forEach((g, i) => {
            const save = cur - netOf(g);
            if (i > 0 && save > 2 && (!best || save > best.save)) best = { w, i, save };
          });
        }
        if (!best) break;
        const { w, i } = best as { w: Work; i: number };
        const order = [i, ...w.recipes.map((_, k) => k).filter((k) => k !== i)];
        w.recipes = order.map((k) => w.recipes[k]);
        w.grams = order.map((k, j) => (j === 0 ? { ...w.grams[k] } : w.grams[k]));
        w.added = new Set();
      }
      closeDay(ws, target, ctx, extraLeft, mkExtra);
    }
  }

  };
  const protCeil = () => {
  // Techo fisiológico de proteína en la mujer (2,3 g/kg): si las porciones mínimas de las principales y del desayuno
  // la pasan, el desayuno y las colaciones rotan a su opción con menos proteína y el día se vuelve a cerrar.
  // Keto: proteína moderada (≤ 2,0 g/kg, sin exceso gluconeogénico) con el mismo mecanismo.
  if (sex === 'F' || ctx.diet === 'keto') {
    const pMax = Math.min(sex === 'F' ? PROTEIN_MAX_F : Infinity, ctx.diet === 'keto' ? 2.0 : Infinity) * weightKg * 0.98;
    const pOf = (g: Record<string, number>) => totals(toItems(g)).p;
    for (let round = 0; round < 12 && dayMacros(ws).p > pMax; round++) {
      let best: { w: Work; i: number; save: number } | null = null;
      for (const w of ws) {
        // La toma de después de entrenar conserva su proteína (recuperación), también en keto.
        if (w.slot.role === 'lunch' || w.slot.role === 'dinner' || w.post || w.recipes.length < 2) continue;
        const cur = pOf(w.grams[0]);
        w.grams.forEach((g, i) => {
          const save = cur - pOf(g);
          if (i > 0 && save > 2 && (!best || save > best.save)) best = { w, i, save };
        });
      }
      if (!best) {
        // Entre las 5 no hay una más liviana: se busca en todas las recetas aptas de esa comida.
        let alt: { w: Work; r: R; g: Record<string, number>; save: number } | null = null;
        for (const w of ctx.diet ? [] : ws) {
          if (w.slot.role === 'lunch' || w.slot.role === 'dinner' || w.post || !w.pool?.length) continue;
          const cur = pOf(w.grams[0]);
          for (const r of w.pool) {
            if (w.recipes.includes(r)) continue;
            const g = solve(r, w.T, { ...ctx, role: w.slot.role });
            const save = cur - pOf(g);
            if (save > 2 && (!alt || save > alt.save)) alt = { w, r, g, save };
          }
        }
        if (alt) {
          alt.w.recipes = [alt.r, ...alt.w.recipes];
          alt.w.grams = [alt.g, ...alt.w.grams];
          alt.w.added = new Set();
          closeDay(ws, target, ctx, extraLeft, mkExtra);
          continue;
        }
        // Sin una opción más liviana: el desayuno y las colaciones bajan su proteína a la porción mínima real.
        let cut = 0;
        for (const w of ws) if (w.slot.role !== 'lunch' && w.slot.role !== 'dinner' && !w.post) for (const id of adjustable(w, 'p')) cut += Math.abs(nudge(w, id, -400, ctx, {}));
        if (!cut) break;
        closeDay(ws, target, ctx, extraLeft, mkExtra);
        continue;
      }
      const { w, i } = best as { w: Work; i: number };
      const order = [i, ...w.recipes.map((_, k) => k).filter((k) => k !== i)];
      w.recipes = order.map((k) => w.recipes[k]);
      w.grams = order.map((k, j) => (j === 0 ? { ...w.grams[k] } : w.grams[k]));
      w.added = new Set();
      closeDay(ws, target, ctx, extraLeft, mkExtra);
    }
  }

  };
  // Los dos techos se alternan hasta estabilizarse (bajar carbos no debe subir la proteína y viceversa).
  for (let r = 0; r < 4; r++) {
    carbCeil();
    protCeil();
  }

  const dessert = ws.find((w) => w.slot.kind === 'dessert');
  const dItems = dessert ? toItems(dessert.grams[0]) : [];
  const dTitle = dessert ? titleFor(dessert.recipes[0].title, dessert.grams[0]) : '';
  const dSteps = dessert ? comboSteps({ ...dessert.recipes[0], roles: ['dinner'] }, dItems) : [];
  return ws
    .filter((w) => w.slot.kind !== 'dessert')
    .map((w) => {
      const main = toItems(w.grams[0]);
      // Las alternativas se igualan a lo que se COME en la opción 1 (la isotónica es para durante el entreno).
      const kcal = w.kcalCap !== undefined ? eatenKcal(w.grams[0]) : totals(main).kcal;
      const suffix = [...w.added].map((id) => moduleTitle(id, w.slot.kind)).join('');
      const withDessert = w.slot.kind === 'dinner' && dessert;
      const night = ((w.slot as Placed).at ?? 0) >= NIGHT_FROM || w.slot.role === 'dinner';
      const ctxR = { ...ctx, role: w.slot.role };
      const mainT = totals(toItems(Object.fromEntries(Object.entries(w.grams[0]).filter(([id]) => id !== 'isotonica'))));
      const tgt = { kcal, p: mainT.p };
      const lateDinner = w.slot.kind === 'dinner' && !!momentOf(w.slot).late;
      const preNear = !!w.pre && !ctx.diet && tr.start - ((w.slot as Placed).at ?? 0) <= 75;
      const dessertVol = withDessert ? mealVolumeCap(sex, 'dinner') - solidGrams(dItems) : undefined;
      // Alternativas: de todas las recetas aptas de la comida, las que quedan parejas con la opción 1 (hasta 4).
      const chosen: { rec: R; g: Record<string, number>; mods?: string[] }[] = [{ rec: w.recipes[0], g: w.grams[0] }];
      const spare: { rec: R; g: Record<string, number>; e: number; mods?: string[] }[] = [];
      const titles = new Set([w.recipes[0].title]);
      for (const rec of [...w.recipes.slice(1), ...(w.pool ?? []).filter((r) => !w.recipes.includes(r))]) {
        if (chosen.length >= 5) break;
        if (titles.has(rec.title)) continue;
        titles.add(rec.title);
        const g = solve(rec, { p: mainT.p, c: mainT.c, f: mainT.f, kcal }, ctxR);
        const mods = fitAltPK(rec, g, tgt, w.slot, ctxR, dessertVol);
        const t = totals(toItems(g));
        if (!(t.kcal > 0)) continue;
        // Cena tardía: ninguna alternativa con más proteína que la opción 1 (que ya está topeada para antes de dormir).
        // A 75 min o menos de entrenar, todas las opciones livianas: grasa ≤ 6 g y sin frutos secos ni semillas.
        if (preNear && (t.f > PRE_FAT_MAX + 0.05 || Object.keys(g).some((id) => (g[id] ?? 0) > 0 && PRE_NO.has(id)))) continue;
        if (parityOk(tgt, t, !!w.pre) && !(lateDinner && t.p > tgt.p + 3)) chosen.push({ rec, g, mods });
        else {
          const e = parityErr(tgt, t);
          spare.push({ rec, g, mods, e: e.k + e.p / Math.max(1, tgt.p) });
        }
      }
      // Paridad estricta: una alternativa que no queda pareja con la opción 1 no se ofrece (mejor menos opciones que
      // una opción 2 de 60 kcal frente a una opción 1 de 1.150). En el banco, menos del 1 % de las comidas queda con
      // menos de 3 opciones (atletas muy grandes, donde ninguna otra receta llega dentro de sus topes).
      // Menos de 3 opciones parejas: se prueba anclar la opción 1 en otra receta del grupo (con la misma energía, ±4 %)
      // que deje más opciones parejas entre sí. Pasa cuando la opción 1 quedó corta de proteína por el tope del día y
      // las otras recetas, por sus mínimos (huevo, carne), no bajan hasta ahí.
      let anchor = chosen;
      if (chosen.length < 3 && !w.pre && !lateDinner) {
        const all = [...chosen, ...spare];
        const tot = (g: Record<string, number>) => totals(toItems(Object.fromEntries(Object.entries(g).filter(([id]) => id !== 'isotonica'))));
        for (const a of all) {
          const ta = tot(a.g);
          if (Math.abs(ta.kcal / Math.max(1, kcal) - 1) > 0.04) continue;
          // Después de entrenar la proteína de la opción 1 es un piso: el ancla no puede bajarla.
          if (w.post && ta.p < tgt.p) continue;
          // Ni subir la proteína del día (el tope de g/kg ya está cerrado con la opción 1).
          if (ta.p > tgt.p + Math.max(4, tgt.p * 0.1)) continue;
          const group = [a, ...all.filter((b) => b !== a && parityOk(ta, tot(b.g)))].slice(0, 5);
          if (group.length > anchor.length) anchor = group;
        }
      }
      if (anchor !== chosen) {
        chosen.length = 0;
        chosen.push(...anchor.map(({ rec, g, mods }) => ({ rec, g, mods: mods ?? [...w.added] })));
      }
      void spare;
      const opts = chosen.map(({ rec, g, mods }, i) => {
        recoat(rec, g);
        const items = toItems(g);
        const combo: Combo = { ...rec, roles: [w.slot.role] };
        const base = titleFor(rec.title, g);
        const title = base + (i === 0 && rec === w.recipes[0] ? suffix : (mods ?? []).map((id) => moduleTitle(id, w.slot.kind)).join(''));
        const yieldInfo = recipeYield(rec, base);
        const nt = (t: string) => (night ? decaf(t) : t);
        if (!withDessert) return { title: nt(title), items, steps: withBreadingNote(comboSteps(combo, items), title, items)!.map(nt), yieldInfo };
        return { title: nt(`${title} + postre: ${dTitle.charAt(0).toLowerCase()}${dTitle.slice(1)}`), items: [...items, ...dItems.map((it) => ({ ...it, id: uid() }))], steps: [...withBreadingNote(comboSteps(combo, items), title, items)!, ...dSteps].map(nt), yieldInfo };
      });
      const [first, ...alts] = opts;
      return {
        id: uid(),
        name: w.slot.name,
        time: w.slot.time,
        day,
        role: w.slot.role,
        items: first.items,
        title: first.title,
        steps: first.steps,
        yieldInfo: first.yieldInfo,
        alts: alts.map((a) => ({ title: a.title, items: a.items, steps: a.steps, yieldInfo: a.yieldInfo })),
      } satisfies Meal;
    })
    .sort((a, b) => a.time.localeCompare(b.time));
}

export interface BankPlan {
  sel: BankSelection;
  weightKg: number;
  tier: 'A' | 'B';
  gkg: { on: Macros; off: Macros };
  target: { on: Tot; off: Tot };
  meals: Meal[];
}

/**
 * Arma el plan completo (día de entreno + día de descanso) para un peso. Los horarios siguen la agenda argentina y
 * el horario de entreno del alumno (por defecto 18:00, 1 h); `fixed`: desayuno / almuerzo / cena fijados por el coach.
 */
export function buildBankPlan(sel: BankSelection, weightKg: number, tr: BankTraining = DEFAULT_TRAINING, fixed: BankMainTimes = {}, allergies: Allergen[] = [], prefs: BankPrefs = {}): BankPlan {
  // Celíaco: siempre la variante Sin TACC (las vegetarianas sustituyen pan y fideos por los certificados).
  if (allergies.includes('gluten') && sel.variant === 'std') sel = { ...sel, variant: 'stacc' };
  // Vegetariano: siempre la variante ovo-láctea (las proteínas son huevo, lácteos, legumbres, tofu y soja).
  if (allergies.includes('veg')) sel = { ...sel, variant: 'veg' };
  // Protocolo Keto / Low Carb: manda sobre las otras variantes (la vegetariana sustituye las carnes dentro del protocolo).
  const proto = protocolOf(allergies);
  if (proto) sel = { ...sel, variant: proto };
  const sex = sexOf(sel.plan);
  const goal = goalOf(sel.plan);
  const t = dayTargets(goal, sex, weightKg, sel.variant);
  const tierB = t.on.kcal > TIER_B[sex];
  const meals = [...buildDay(sel, 'on', tierB, t.on, tr, fixed, allergies, weightKg, prefs), ...buildDay(sel, 'off', tierB, t.off, tr, fixed, allergies, weightKg, prefs)];
  return { sel, weightKg, tier: tierB ? 'B' : 'A', gkg: t.gkg, target: { on: t.on, off: t.off }, meals };
}

/** Alimentos con gluten (prohibidos en la variante Sin TACC) y carnes (prohibidas en la vegetariana). */
export const GLUTEN_FOODS = new Set(['fideos-integrales', 'tapa-tarta', 'tapa-tarta-comun', 'rapiditas', 'rapiditas-integrales', 'harina-avena', 'pan', 'pan-lactal', 'pan-arabe', 'pan-rallado', 'fideos', 'noquis', 'avena', 'avena-instantanea', 'granola', 'galletitas-agua', 'alfajor-proteico', 'barra-proteica', 'barrita-cereal', 'copos-maiz']);
export const MEAT_FOODS = new Set(['pollo', 'cuadril', 'lomo', 'nalga', 'picada', 'merluza', 'atun', 'cerdo', 'jamon']);

export const planLabel = (sel: BankSelection) => `${goalOf(sel.plan).label} · ${SEX_LABEL[sexOf(sel.plan)]} · ${BANK_VARIANTS.find((v) => v.id === sel.variant)!.label}`;

/**
 * "Aplicar a este alumno": el plan del banco con las porciones calculadas para su peso actual (siempre dentro de
 * la Tabla Única de Topes), la matriz de macros del objetivo y los horarios según su entreno.
 * Perfil, suplementos, anamnesis y nota del coach se conservan (Sin TACC suma su aviso fijo).
 */
export function applyBankPlan<T extends { profile: { weightKg: number; phase: Phase; trainingTime?: string; sessionMinutes?: number }; periodization: { on: Macros; off: Macros }; meals: Meal[]; coachNote: string; anamnesis?: AthletePlan['anamnesis'] }>(
  base: T,
  sel: BankSelection,
  fixed: BankMainTimes = {},
): T {
  const goal = goalOf(sel.plan);
  const allergies = allergiesOf(base);
  const bp = buildBankPlan(sel, base.profile.weightKg, trainingOf(base.profile), fixed, allergies, bankPrefsOf(base as never));
  const celiac = sel.variant === 'stacc' || allergies.includes('gluten');
  const note = [base.coachNote.trim() || goal.rationale, celiac && !base.coachNote.includes('SIN TACC') ? STACC_WARNING : ''].filter(Boolean).join('\n\n');
  return {
    ...base,
    profile: { ...base.profile, phase: goal.phase },
    periodization: { ...base.periodization, on: bp.gkg.on, off: bp.gkg.off },
    meals: bp.meals,
    coachNote: note,
  };
}

/** Resumen para la tarjeta del banco (sin armar las comidas): macros, calorías y cantidad de comidas por día. */
export function planSummary(sel: BankSelection, weightKg: number, tr: BankTraining = DEFAULT_TRAINING) {
  const sex = sexOf(sel.plan);
  const t = dayTargets(goalOf(sel.plan), sex, weightKg, sel.variant);
  const tierB = t.on.kcal > TIER_B[sex];
  const opts = (kinds: SlotKind[]) => kinds.reduce((a, k) => a + RECIPES[sel.variant][k].length, 0) / kinds.length;
  const on = daySlots(mealCount(sex, tierB, 'on', tr), 'on', tr).map((x) => x.kind);
  const off = daySlots(mealCount(sex, tierB, 'off', tr), 'off', tr).map((x) => x.kind);
  return { gkg: t.gkg, kcal: { on: Math.round(t.on.kcal), off: Math.round(t.off.kcal) }, tier: tierB ? 'B' : 'A', meals: { on: on.length, off: off.length }, optionsPerMeal: Math.round(Math.min(opts(on), opts(off))) };
}

// ---------------------------------------------------------------------------------------------------------
// Recetario Coach JP en el Builder: un plato del catálogo adaptado a una comida concreta del alumno.
// ---------------------------------------------------------------------------------------------------------

/** Variante estricta del alumno: celíaco → Sin TACC; vegetariano → Vegetariana; si no, Estándar. */
export function variantFor(plan: Pick<AthletePlan, 'anamnesis'>): BankVariant {
  const a = allergiesOf(plan);
  return protocolOf(a) ?? (a.includes('veg') ? 'veg' : a.includes('gluten') ? 'stacc' : 'std');
}

/** Comidas del día donde va cada categoría del recetario. */
export const ROLES_OF_CATEGORY: Record<CatCategory, MealRole[]> = { desayuno: ['breakfast'], plato_principal: ['lunch', 'dinner'], merienda: ['snack'], colacion: ['snack', 'peri', 'post'], postre: ['snack', 'dinner'] };

/** Una comida «Postre» (después de la cena) sólo recibe postres; un postre sólo reemplaza una colación o un postre. */
export const isDessertMeal = (m: Pick<Meal, 'name'>) => /postre/i.test(m.name);
export function categoryFits(cat: CatCategory, meal: Pick<Meal, 'role' | 'name'>) {
  if (!ROLES_OF_CATEGORY[cat].includes(meal.role)) return false;
  if (isDessertMeal(meal)) return cat === 'postre';
  return cat !== 'postre' || meal.role === 'snack';
}

/**
 * El plato del recetario para esa comida: variante del alumno, alérgenos sustituidos, versión sin leche fluida en la
 * mujer y gramos escalados a lo que aporta hoy la comida (mismas calorías y macros, dentro de los topes por toma).
 * null si el plato no admite la variante del alumno o no tiene sustituto seguro.
 */
/** Rendimiento de una receta del banco (el del recetario o el que se deduce del nombre), atado a su título. */
function recipeYield(rec: R, base: string): YieldInfo | undefined {
  const y = rec.yieldInfo ?? inferYield(rec.title.replace(/\[([^|\]]*)\|[^\]]*\]/g, '$1').replace(/[[\]]/g, ''));
  return y ? { ...y, for: base } : undefined;
}

export function catalogDishForMeal(dishId: string, meal: Meal, plan: Pick<AthletePlan, 'anamnesis' | 'profile'>): { title: string; items: FoodItem[]; steps: string[]; yieldInfo?: YieldInfo } | null {
  const d = CATALOG.find((x) => x.id === dishId);
  if (!d) return null;
  const base = catalogRecipe(d, variantFor(plan));
  if (!base) return null;
  return fitRecipeToMeal({ ...base, yieldInfo: { yieldType: d.yieldType ?? 'individual', servings: d.servings ?? 1, unit: d.yieldUnit, storage: d.storage ?? '' } }, meal, plan);
}

/** Receta del banco (P/C/F/X con pasos {id}) que se puede adaptar a cualquier comida. */
export type BankRecipe = R;

/**
 * Cualquier receta del banco adaptada a una comida del alumno: alérgenos sustituidos, versión sin leche fluida en la
 * mujer y gramos escalados a lo que aporta la comida (topes, pisos de carne, huevos enteros; densidad si falta).
 */
export function fitRecipeToMeal(base: R, meal: Meal, plan: Pick<AthletePlan, 'anamnesis' | 'profile'>): { title: string; items: FoodItem[]; steps: string[]; yieldInfo?: YieldInfo } | null {
  const variant = variantFor(plan);
  const sex = plan.profile.sex;
  const allergies = allergiesOf(plan);
  const veg = variant === 'veg';
  const own: R = sex === 'F' ? (base.female ?? femaleNoMilk(base)) : base;
  const [rec] = safeRecipes([own], allergies, { veg, role: meal.role, sex });
  if (!rec || rec.parts.some((p) => (FOOD_ALLERGENS[p.id] ?? []).some((a) => allergies.includes(a)))) return null;
  const ctx: Ctx = { sex, veg, role: meal.role, ok: allergies.length ? (id) => !(FOOD_ALLERGENS[id] ?? []).some((a) => allergies.includes(a)) : undefined };
  // Objetivo: lo que aporta hoy la comida (si está vacía, una toma promedio de su tipo).
  const t = totals(meal.items);
  const T: Tot = t.kcal > 50 ? t : meal.role === 'lunch' || meal.role === 'dinner' ? { p: 40, c: 55, f: 15, kcal: 515 } : meal.role === 'breakfast' ? { p: 25, c: 45, f: 12, kcal: 388 } : { p: 12, c: 30, f: 6, kcal: 222 };
  const g = solve(rec, T, ctx);
  const slot: SlotDef = { kind: meal.role === 'lunch' ? 'lunch' : meal.role === 'dinner' ? 'dinner' : meal.role === 'breakfast' ? 'breakfast' : 'merienda', name: meal.name, role: meal.role, time: meal.time, w: [1, 1, 1] };
  fitAlt(rec, g, T.kcal, slot, ctx);
  // Si con sus topes el plato queda corto, se suma densidad limpia como en el cierre del banco (fruta, miel,
  // frutos secos, aceite o palta), nunca agrandando un lácteo o una verdura.
  const w: Work = { slot, T, recipes: [rec], grams: [g], added: new Set() };
  const mods = [...modsOf(slot.kind, ctx).c, ...modsOf(slot.kind, ctx).f].map((id) => (ctx.ok && !ctx.ok(id) ? (MODULE_SAFE[id] ?? '') : id)).filter((id) => id && !rec.parts.some((p) => p.id === id));
  for (const id of mods) {
    const gap = T.kcal - totals(toItems(g)).kcal;
    if (gap <= T.kcal * 0.05) break;
    const before = { ...g };
    const wasNew = !w.added.has(id);
    nudge(w, id, gap, ctx, { allowNew: true, max: MODULE_MAX[id] });
    // Una porción mínima (ej. 1 cda de aceite) que pasa más de largo de lo que faltaba no se suma: queda más cerca sin ella.
    if (Math.abs(T.kcal - totals(toItems(g)).kcal) > gap) {
      for (const k of Object.keys(g)) if (!(k in before)) delete g[k];
      Object.assign(g, before);
      if (wasNew) w.added.delete(id);
    }
  }
  // Pasado de largo (los ingredientes que nombra el título no bajan de su porción mínima): se achican carbo y proteína.
  for (const k of ['c', 'p'] as const)
    for (const id of adjustable(w, k))
      for (let i = 0; i < 6 && totals(toItems(g)).kcal > T.kcal * 1.06; i++) {
        const before = { ...g };
        const was = totals(toItems(g)).kcal;
        if (!nudge(w, id, T.kcal - was, ctx, {})) break;
        // Porciones enteras (1 huevo, 1 rebanada): si el paso deja el plato más lejos de la comida, no se da.
        if (Math.abs(totals(toItems(g)).kcal - T.kcal) > Math.abs(was - T.kcal)) {
          for (const k2 of Object.keys(g)) if (!(k2 in before)) delete g[k2];
          Object.assign(g, before);
          break;
        }
      }
  recoat(rec, g);
  const items = toItems(g);
  const recItems = items.filter((i) => !w.added.has(i.foodId ?? ''));
  const extra = items.filter((i) => w.added.has(i.foodId ?? '')).map((i) => `Sumá ${i.grams} g de ${FOOD_BY_ID[i.foodId!].name.split(' (')[0].toLowerCase()} para completar la comida.`);
  const baseTitle = titleFor(rec.title, g);
  return { title: baseTitle + [...w.added].map((id) => moduleTitle(id, slot.kind)).join(''), items, steps: withBreadingNote([...comboSteps({ ...rec, roles: [meal.role] }, recItems), ...extra], rec.title, items)!, yieldInfo: recipeYield({ ...rec, yieldInfo: rec.yieldInfo ?? base.yieldInfo }, baseTitle) };
}
