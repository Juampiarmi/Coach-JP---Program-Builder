// Coherencia de los platos (título = ingredientes = pasos) y paridad entre opciones, sobre los planes del banco, el
// caso testigo de Juan Pablo (colación de media mañana: No · duerme 23:40 · antojos) y la reparación de un plan al
// cambiar de protocolo o sumar alergias (antes metía ensalada en el desayuno, bebida de soja sin motivo, 300 g de
// frutillas y dejaba el título y los pasos de la receta original).
// Falla si: aparecen vegetales mixtos fuera de almuerzo / cena; una alternativa se aleja más de ±10 % en kcal o
// ±15 % en proteína de la opción 1; un título promete un ingrediente que no está; se genera la colación de media
// mañana cuando la ficha dice que no; la merienda es sólo fruta; la cena tardía pasa sus topes; un plato principal
// trae dos fuentes de carbo; una medida casera dice «1 tazas»; el tiempo de la tarjeta es menor que el de los pasos.
// Uso: npm run test:unit
import { trainingOf, fixedFromAnamnesis } from './agenda';
import { allergiesOf, fixPlanAllergens } from './allergens';
import { balancePlan } from './balance';
import { optionIssues } from './coherence';
import { FOOD_BY_ID, FOODS, householdHint } from './foods';
import { houseMeasure, handMeasure } from './household';
import { applyIntake, emptyIntake, type IntakeData } from './intake';
import { autoSteps, badgeMinutes, optionSteps, stepsMinutes } from './menuOptions';
import { applyMidMorningPrefs } from './midMorning';
import { applyBankPlan, BANK_PLAN_IDS, BANK_VARIANTS, bankPrefsOf, buildBankPlan, goalFromPlan, OPTION_PARITY, PRE_FAT_MAX, REF_WEIGHTS, sexOf } from './planBank';
import { itemFromFood, seedPlan } from './seed';
import type { AthletePlan, FoodItem, Meal } from './types';

const fails: string[] = [];
let checks = 0;
const fail = (m: string) => fails.length < 300 && fails.push(m);
const toMin = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3, 5);
const eaten = (its: FoodItem[]) => its.filter((i) => i.foodId !== 'isotonica');
const tot = (its: FoodItem[]) => eaten(its).reduce((a, i) => ({ kcal: a.kcal + i.p * 4 + i.c * 4 + i.f * 9, p: a.p + i.p }), { kcal: 0, p: 0 });
const optionsOf = (m: Meal) => [{ title: m.title ?? m.name, items: m.items, steps: m.steps }, ...(m.alts ?? []).map((a) => ({ title: a.title ?? '', items: a.items, steps: a.steps }))];
/** Toma de antes de entrenar (≤ 2 h antes, día de entreno): la proteína puede variar 8 g entre opciones (como en el motor). */
const isPre = (m: Meal, start?: number) => start !== undefined && m.day === 'on' && (m.role === 'snack' || m.role === 'peri') && toMin(m.time) < start && start - toMin(m.time) <= 120;

/** Coherencia de cada opción + paridad de las alternativas con la opción 1. */
function auditMeals(meals: Meal[], tag: string, allergies: string[], parity = true, start?: number) {
  for (const m of meals) {
    const opts = optionsOf(m);
    opts.forEach((o, i) => {
      checks++;
      const is = optionIssues(o, { role: m.role, allergies, name: m.name });
      if (is.length) fail(`${tag} · ${m.day} ${m.time} ${m.name} op${i + 1} «${o.title}»: ${is.join(' · ')}`);
      // Desayuno: nada de trufas, bombones, mousse o flan (son colación o postre).
      if (m.role === 'breakfast' && /trufa|bocadit|bomb[oó]n|mousse|\bflan\b/i.test(o.title)) fail(`${tag} · ${m.time} ${m.name} op${i + 1} «${o.title}»: bocadito dulce en el desayuno`);
      // A 75 min o menos de entrenar: TODAS las opciones livianas (grasa ≤ 6 g, sin frutos secos ni semillas).
      const diet = allergies.includes('keto') || allergies.includes('lowcarb');
      if (!diet && isPre(m, start) && start! - toMin(m.time) <= 75) {
        const f = o.items.reduce((a, x) => a + x.f, 0);
        if (f > PRE_FAT_MAX + 0.5) fail(`${tag} · ${m.time} ${m.name} op${i + 1} «${o.title}»: ${f.toFixed(1)} g de grasa antes de entrenar`);
        if (o.items.some((x) => ['nueces', 'almendras', 'mani', 'mani-tostado', 'semillas'].includes(x.foodId ?? '') && x.grams > 0)) fail(`${tag} · ${m.time} ${m.name} op${i + 1} «${o.title}»: frutos secos antes de entrenar`);
      }
      // Vegetales mixtos / ensalada: sólo almuerzo y cena.
      if (m.role !== 'lunch' && m.role !== 'dinner' && o.items.some((x) => x.foodId === 'vegetales' && x.grams > 0)) fail(`${tag} · ${m.time} ${m.name} op${i + 1}: vegetales mixtos fuera de almuerzo / cena`);
    });
    if (!parity) continue;
    const a = tot(m.items);
    opts.slice(1).forEach((o, i) => {
      checks++;
      const b = tot(o.items);
      const dk = Math.abs(b.kcal / a.kcal - 1);
      const dp = Math.abs(b.p - a.p);
      const pTol = Math.max(a.p * OPTION_PARITY.p, isPre(m, start) ? OPTION_PARITY.pAbsPre : OPTION_PARITY.pAbs);
      if (dk > OPTION_PARITY.kcal + 0.005) fail(`${tag} · ${m.day} ${m.time} ${m.name} op${i + 2}: ${Math.round(b.kcal)} kcal vs ${Math.round(a.kcal)} (${(dk * 100).toFixed(1)} %)`);
      if (dp > pTol + 0.5) fail(`${tag} · ${m.day} ${m.time} ${m.name} op${i + 2}: P ${Math.round(b.p)} g vs ${Math.round(a.p)} g`);
    });
  }
}

// 1) Banco completo: todos los planes y variantes, dos pesos, dos horarios, con y sin media mañana / hora de dormir.
const TR = [trainingOf({ trainingTime: '07:00', sessionMinutes: 60 }), trainingOf({ trainingTime: '18:00', sessionMinutes: 90 })];
for (const plan of BANK_PLAN_IDS) {
  for (const { id: variant } of BANK_VARIANTS) {
    const ws = REF_WEIGHTS[sexOf(plan)];
    for (const [k, w] of [ws[0], ws[ws.length - 1]].entries()) {
      for (const tr of TR) {
        const prefs = k ? { noMidMorning: ['on', 'off'] as ('on' | 'off')[], bedTime: '23:30', cravings: true } : {};
        const allergies = variant === 'keto' || variant === 'lowcarb' ? [variant] : variant === 'veg' ? ['veg'] : [];
        const bp = buildBankPlan({ plan, variant }, w, tr, {}, allergies as never, prefs);
        const tag = `${plan}/${variant} ${w} kg ${tr.start / 60}h${k ? ' sin media mañana' : ''}`;
        auditMeals(bp.meals, tag, allergies, true, tr.start);
        if (k) {
          for (const m of bp.meals) if (/media mañana/i.test(m.name) || (m.role !== 'breakfast' && toMin(m.time) < toMin(bp.meals.find((x) => x.day === m.day && x.role === 'lunch')?.time ?? '13:00') && m.role === 'snack')) fail(`${tag}: ${m.day} ${m.time} ${m.name} con la colación de media mañana en No`);
        }
      }
    }
  }
}

// 2) Caso testigo: Juan Pablo Armiñana.
const JP: IntakeData = {
  ...emptyIntake(), nombre: 'Juan Pablo Armiñana', sexo: 'Masculino', edad: '34', peso: '84', altura: '177', whatsapp: '3815550000',
  objetivo: 'Rendimiento deportivo', deportes: ['CrossFit', 'HYROX', 'Musculación / Gimnasio'], dias: '5', duracion: '90', horario: '16:00', neat: 'Escritorio',
  enfoque: 'Estándar / Balanceado', despertar: '08:00', dormir: '23:40', colacion: 'No', desayuno: '09:00', almuerzo: '13:00', merienda: '18:00', cena: '22:00', agua: '2.5',
  favProteinas: 'pollo, carne, atún', favCarbos: 'arroz, papa, avena, fideo integral, pan negro/semillas/masa madre, quinoa', favFrutas: 'frutas', favGrasas: 'palta, maní, nueces, aceite de oliva', cocina: 'Casi no cocino', notas: 'Tengo muchos antojos',
};
const jpBase = applyIntake(seedPlan(), JP).plan;
const jp: AthletePlan = applyMidMorningPrefs(applyBankPlan(jpBase, { plan: `M-${goalFromPlan(jpBase.anamnesis?.goal, jpBase.profile.phase)}`, variant: 'std' }, fixedFromAnamnesis(jpBase.anamnesis)));
const jpW = jp.profile.weightKg;
checks++;
if (!bankPrefsOf(jp).noMidMorning?.length) fail('JP: la ficha dice colación No y bankPrefsOf no lo levanta');
auditMeals(jp.meals, 'JP', allergiesOf(jp), true, toMin('16:00'));
for (const day of ['on', 'off'] as const) {
  const ms = jp.meals.filter((m) => m.day === day);
  const at = (re: RegExp) => ms.find((m) => re.test(m.name))?.time;
  checks += 5;
  if (at(/^Desayuno/) !== '09:00') fail(`JP ${day}: desayuno a las ${at(/^Desayuno/)} (ficha 09:00)`);
  if (at(/^Almuerzo/) !== '13:00') fail(`JP ${day}: almuerzo a las ${at(/^Almuerzo/)} (ficha 13:00)`);
  if (at(/^Merienda/) !== '18:00') fail(`JP ${day}: merienda a las ${at(/^Merienda/)} (ficha 18:00)`);
  if (at(/^Cena/) !== '22:00') fail(`JP ${day}: cena a las ${at(/^Cena/)} (ficha 22:00)`);
  const before = ms.filter((m) => toMin(m.time) > toMin('09:00') && toMin(m.time) < toMin('13:00'));
  if (before.length) fail(`JP ${day}: colación de media mañana generada con la ficha en No (${before.map((m) => `${m.time} ${m.name}`).join(', ')})`);
  for (const m of ms) {
    checks++;
    if (optionsOf(m).length < 3) fail(`JP ${day} ${m.time} ${m.name}: ${optionsOf(m).length} opciones`);
    // Merienda argentina: segundo desayuno (lácteo, pan / cereal, huevo), nunca sólo fruta.
    if (/^Merienda/.test(m.name)) {
      for (const [i, o] of optionsOf(m).entries()) {
        checks++;
        const base = o.items.some((x) => ['cereal', 'dairy-protein', 'eggs', 'protein-snack', 'whey'].includes(FOOD_BY_ID[x.foodId ?? '']?.group ?? '') && x.grams >= 15);
        if (!base) fail(`JP ${day} merienda op${i + 1} «${o.title}»: no es un segundo desayuno (sólo fruta / sin base)`);
      }
    }
    // Cena tardía (duerme 23:40): tope de proteína y energía (cena + postre).
    if (/^Cena/.test(m.name)) {
      for (const [i, o] of optionsOf(m).entries()) {
        checks++;
        const t = tot(o.items);
        if (t.p > 0.75 * jpW) fail(`JP ${day} cena op${i + 1}: ${Math.round(t.p)} g de proteína a 1 h 40 de dormir`);
        if (t.kcal > 780) fail(`JP ${day} cena op${i + 1}: ${Math.round(t.kcal)} kcal a 1 h 40 de dormir`);
      }
    }
    // Almuerzo: techo de proteína por plato (la carne en su porción, no 200 g para cerrar calorías).
    if (/^Almuerzo/.test(m.name)) {
      checks++;
      const p = tot(m.items).p;
      if (p > 60) fail(`JP ${day} almuerzo: ${Math.round(p)} g de proteína en un plato`);
    }
  }
  // Proteína del día: 1,9-2,15 g/kg el día de entreno (no 2,3 por agrandar la carne).
  if (day === 'on') {
    checks++;
    const gkg = ms.reduce((a, m) => a + tot(m.items).p, 0) / jpW;
    if (gkg < 1.9 || gkg > 2.15) fail(`JP entreno: proteína ${gkg.toFixed(2)} g/kg (esperado 1,9-2,15)`);
  }
}

// 3) Reparación: pasar el plan a cada protocolo / alergia y volver a estándar (con el cierre del día).
const RESTR = ['keto', 'lowcarb', 'lactose', 'dairy', 'gluten', 'egg', 'nuts'];
for (const a of RESTR) {
  const withA = { ...jp, anamnesis: { ...jp.anamnesis!, allergies: [a] } } as AthletePlan;
  const fixed = fixPlanAllergens(withA).plan;
  auditMeals(fixed.meals, `JP → ${a}`, [a], false);
  for (const m of fixed.meals) {
    for (const o of optionsOf(m)) {
      checks++;
      const raw = [m, ...(m.alts ?? [])].find((x) => (x.title ?? (x as Meal).name) === o.title);
      // Opción rehecha (título automático): no puede quedar la técnica ni el rendimiento de la receta original.
      if (raw && !raw.steps?.length && (raw.technique || raw.yieldInfo)) fail(`JP → ${a}: «${o.title}» quedó con técnica / rendimiento de la receta original`);
    }
  }
  // Se saca la restricción: la reparación devuelve lo que ya no hace falta (bebida de soja → leche) y se cierra el día.
  const back = balancePlan(fixPlanAllergens({ ...fixed, anamnesis: { ...fixed.anamnesis!, allergies: [] } }).plan).plan;
  auditMeals(back.meals, `JP → ${a} → estándar`, [], false);
}

// 4) Cierre del día (injectSource): nunca un segundo almidón ni palta de 10 g.
{
  const thin = { ...jp, meals: jp.meals.map((m) => (m.role === 'lunch' || m.role === 'dinner' ? { ...m, items: m.items.map((i) => ({ ...i, grams: Math.round(i.grams * 0.6), p: i.p * 0.6, c: i.c * 0.6, f: i.f * 0.6 })) } : m)) };
  const b = balancePlan(thin).plan;
  auditMeals(b.meals, 'cierre del día', [], false);
}

// 5) Textos: medidas caseras en singular / plural, tiempo de la tarjeta, pasos de las verduras.
for (const f of FOODS) {
  for (let g = 5; g <= 600; g += 5) {
    for (const h of [householdHint(f.id, g), houseMeasure(f.id, g), handMeasure(f.id, g)]) {
      checks++;
      const s = typeof h === 'string' ? h : JSON.stringify(h ?? '');
      if (/(^|[^\d,])1 (tazas|claras|rebanadas|porciones|botellas|fetas|ramas|scoops|unidades|cdas|puñados)\b/.test(s)) fail(`plural: ${f.id} ${g} g → «${s}»`);
    }
  }
}
for (const m of jp.meals) {
  for (const o of optionsOf(m)) {
    checks++;
    const steps = optionSteps(o);
    if (badgeMinutes(o.items, steps) < stepsMinutes(steps)) fail(`tiempo: «${o.title}» tarjeta ${badgeMinutes(o.items, steps)} min < pasos ${stepsMinutes(steps)} min`);
  }
}
{
  const it = itemFromFood;
  const z = autoSteps([it('pollo', 150), it('zapallito', 200), it('arroz', 200)]).join(' ').toLowerCase();
  checks++;
  if (!/zapallito/.test(z) || !/sart[eé]n|vapor/.test(z)) fail(`pasos: el zapallito no dice cómo se cocina («${z}»)`);
  const s = stepsMinutes(['Hervilo 8-10 min.', 'Horno 25 min.']);
  checks++;
  if (s !== 25) fail(`stepsMinutes: ${s} (esperado 25)`);
}

console.log(`Coherencia: ${checks} verificaciones · ${fails.length} fallas`);
if (fails.length) {
  for (const f of fails.slice(0, 60)) console.log('  ✗ ' + f);
  process.exit(1);
}
