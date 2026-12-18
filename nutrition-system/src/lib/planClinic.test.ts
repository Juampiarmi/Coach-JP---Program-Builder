// Auditoría clínica del generador (nutrición deportiva basada en evidencia), sobre TODOS los planes del banco:
// 8 perfiles × 5 variantes × 6 pesos × 5 horarios de entreno × entreno / descanso, y el caso testigo de una ficha
// real (Juan Pablo: CrossFit + HYROX + musculación 5 días, 90 min a las 16:00, «casi no cocino», antojos).
// Falla si una colación se vuelve un plato principal o pasa su tope de energía, si la toma de antes de entrenar es
// pesada (grasa, legumbres), si la de después no trae proteína y carbos, si la comida principal previa al entreno
// lleva legumbres, si hay mate o café de noche, si el desayuno trae carne de plato principal o fideos / arroz, si
// la colación de media mañana queda pegada al desayuno, o si no se respetan las preferencias de la ficha.
// Uso: npm run test:unit
import { trainingOf } from './agenda';
import { applyIntake, emptyIntake, type IntakeData } from './intake';
import { applyMidMorningPrefs } from './midMorning';
import { fixedFromAnamnesis } from './agenda';
import { applyBankPlan, BANK_PLAN_IDS, bankPrefsOf, buildBankPlan, foodIdsFromText, goalFromPlan, PRE_FAT_MAX, REF_WEIGHTS, sexOf, SNACK_KCAL, type BankVariant } from './planBank';
import { MAIN_MEATS } from './portionCaps';
import { seedPlan } from './seed';
import type { FoodItem, Meal } from './types';

const fails: string[] = [];
let checks = 0;
const fail = (m: string) => fails.length < 400 && fails.push(m);
const toMin = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3, 5);
const sum = (its: FoodItem[]) => its.reduce((a, i) => ({ p: a.p + i.p, c: a.c + i.c, f: a.f + i.f }), { p: 0, c: 0, f: 0 });
const kcalOf = (its: FoodItem[]) => {
  const t = sum(its);
  return t.p * 4 + t.c * 4 + t.f * 9;
};
const eaten = (its: FoodItem[]) => its.filter((i) => i.foodId !== 'isotonica');
const MAIN_CARBS = new Set(['arroz', 'yamani', 'arroz-integral', 'fideos', 'fideos-integrales', 'fideos-sin-tacc', 'papa', 'batata', 'quinoa', 'polenta', 'noquis']);
const LEGUMES = new Set(['lentejas', 'garbanzos', 'porotos', 'hummus', 'soja-texturizada']);
const optionsOf = (m: Meal) => [{ title: m.title ?? '', items: m.items }, ...(m.alts ?? []).map((a) => ({ title: a.title ?? '', items: a.items }))];

// ---------------------------------------------------------------------------------------------------------
// 1 · Barrido de todos los planes.
// ---------------------------------------------------------------------------------------------------------
const TRAININGS = [
  { trainingTime: '06:30', sessionMinutes: 60 },
  { trainingTime: '12:30', sessionMinutes: 60 },
  { trainingTime: '16:00', sessionMinutes: 90 },
  { trainingTime: '18:00', sessionMinutes: 60 },
  { trainingTime: '20:00', sessionMinutes: 75 },
];
let maxSnackShare = 0;
for (const plan of BANK_PLAN_IDS)
  for (const variant of ['std', 'stacc', 'veg', 'lowcarb', 'keto'] as BankVariant[])
    for (const w of REF_WEIGHTS[sexOf(plan)])
      for (const trn of TRAININGS) {
        const sex = sexOf(plan);
        const tr = trainingOf(trn);
        const bp = buildBankPlan({ plan, variant }, w, tr);
        const diet = variant === 'keto' || variant === 'lowcarb';
        for (const day of ['on', 'off'] as const) {
          const meals = bp.meals.filter((m) => m.day === day);
          const dayKcal = bp.target[day].kcal;
          const B = meals.find((m) => m.role === 'breakfast');
          const L = meals.find((m) => m.role === 'lunch');
          for (const m of meals) {
            const t = toMin(m.time);
            const tag = `${plan}/${variant}/${w} kg/entrena ${trn.trainingTime}/${day} · ${m.time} ${m.name}`;
            const snack = m.role === 'snack' || m.role === 'peri';
            const pre = day === 'on' && snack && t < tr.start && tr.start - t <= 120;
            const preNear = pre && tr.start - t <= 75 && !diet;
            const post = day === 'on' && snack && t >= tr.end && t <= tr.end + 120;
            const preMain = day === 'on' && (m.role === 'lunch' || m.role === 'breakfast') && t < tr.start && tr.start - t >= 60 && tr.start - t <= 240;
            const opts = optionsOf(m);
            checks++;
            if (snack) {
              const cap = preNear ? Math.max(SNACK_KCAL[sex].pre, dayKcal * 0.09) : post ? Math.max(SNACK_KCAL[sex].post, dayKcal * 0.22) : Math.max(SNACK_KCAL[sex].snack, dayKcal * 0.15);
              const k0 = kcalOf(eaten(m.items));
              maxSnackShare = Math.max(maxSnackShare, k0 / dayKcal);
              if (k0 > cap * 1.05) fail(`${tag}: colación de ${Math.round(k0)} kcal (tope ${Math.round(cap)})`);
              opts.forEach((o, i) => {
                if (i && kcalOf(eaten(o.items)) > cap * 1.15) fail(`${tag} · alternativa «${o.title}»: ${Math.round(kcalOf(eaten(o.items)))} kcal (tope ${Math.round(cap)})`);
                const meat = o.items.some((it) => MAIN_MEATS.has(it.foodId ?? '') && it.grams >= 100);
                const carb = o.items.some((it) => MAIN_CARBS.has(it.foodId ?? '') && it.grams >= 150);
                if (meat && carb) fail(`${tag} · «${o.title}»: un plato principal en una colación`);
              });
            }
            if (preNear) {
              const f = sum(m.items).f;
              if (f > PRE_FAT_MAX + 0.5) fail(`${tag}: ${f.toFixed(1)} g de grasa antes de entrenar (máx. ${PRE_FAT_MAX})`);
              if (m.items.some((i) => LEGUMES.has(i.foodId ?? ''))) fail(`${tag}: legumbres antes de entrenar`);
            }
            if (post) {
              const s = sum(m.items);
              if (s.p < Math.min(0.25 * w, 20)) fail(`${tag}: ${Math.round(s.p)} g de proteína después de entrenar (≥ 0,25 g/kg o 20 g)`);
              if (!diet && s.c < 0.6 * w) fail(`${tag}: ${Math.round(s.c)} g de carbos después de entrenar (≥ 0,6 g/kg)`);
              if (m.items.some((i) => i.foodId === 'isotonica')) fail(`${tag}: isotónica después de entrenar`);
            }
            if (preMain && m.items.some((i) => LEGUMES.has(i.foodId ?? ''))) fail(`${tag}: legumbres en la comida previa al entreno`);
            if (t >= 19 * 60 + 30 || m.role === 'dinner') opts.forEach((o) => /\bmate\b|caf[eé]/i.test(o.title) && fail(`${tag} · «${o.title}»: mate / café de noche`));
            if (m.role === 'breakfast')
              opts.forEach((o) => {
                if (o.items.some((i) => MAIN_MEATS.has(i.foodId ?? '') && i.grams >= 80)) fail(`${tag} · «${o.title}»: carne de plato principal en el desayuno`);
                if (o.items.some((i) => ['fideos', 'fideos-integrales', 'arroz', 'lentejas'].includes(i.foodId ?? ''))) fail(`${tag} · «${o.title}»: fideos / arroz / legumbres en el desayuno`);
              });
            if (/media mañana/i.test(m.name) && B && L && !(day === 'on' && tr.start < 13 * 60)) {
              const mid = (toMin(B.time) + toMin(L.time)) / 2;
              if (Math.abs(t - mid) > 45) fail(`${tag}: la colación de media mañana queda lejos de la mitad entre desayuno (${B.time}) y almuerzo (${L.time})`);
            }
          }
          // Sin dos comidas con el mismo nombre en el día.
          const names = meals.map((m) => m.name);
          const dup = names.find((n, i) => names.indexOf(n) !== i);
          if (dup) fail(`${plan}/${variant}/${w} kg/entrena ${trn.trainingTime}/${day}: dos comidas «${dup}»`);
        }
      }

// ---------------------------------------------------------------------------------------------------------
// 2 · Caso testigo: ficha real de Juan Pablo (Rendimiento, 16:00-17:30, casi no cocina, antojos).
// ---------------------------------------------------------------------------------------------------------
const JP: IntakeData = {
  ...emptyIntake(),
  nombre: 'Juan Pablo', sexo: 'Masculino', edad: '34', peso: '84', altura: '177', whatsapp: '3815550000',
  objetivo: 'Rendimiento deportivo', deportes: ['CrossFit', 'HYROX', 'Musculación / Gimnasio'], dias: '5', duracion: '90', horario: '16:00', neat: 'Escritorio',
  enfoque: 'Estándar / Balanceado', despertar: '08:00', dormir: '23:40', colacion: 'Sí', desayuno: '09:00', almuerzo: '13:00', merienda: '18:00', cena: '22:00', agua: '2.5',
  favProteinas: 'pollo, carne, atún', favCarbos: 'arroz, papa, avena, fideo integral, pan negro/semillas/masa madre, quinoa', favFrutas: 'frutas', favGrasas: 'palta, maní, nueces, aceite de oliva',
  cocina: 'Casi no cocino', notas: 'Tengo muchos antojos',
};
const base = applyIntake(seedPlan(), JP).plan;
const goal = goalFromPlan(base.anamnesis?.goal, base.profile.phase);
checks++;
if (goal !== 'ren') fail(`Ficha «Rendimiento deportivo» → objetivo del banco ${goal} (se esperaba Rendimiento)`);
const prefs = bankPrefsOf(base);
if (!prefs.cravings) fail('La ficha con «Tengo muchos antojos» no marca antojos');
if (!prefs.quick) fail('«Casi no cocino» no marca cocina rápida');
for (const id of ['pollo', 'cuadril', 'atun', 'arroz', 'papa', 'avena', 'fideos-integrales', 'pan', 'quinoa', 'banana', 'palta', 'mani', 'nueces', 'oliva']) if (!prefs.favorites?.includes(id)) fail(`Favoritos: falta ${id}`);
const jp = applyMidMorningPrefs(applyBankPlan(base, { plan: `M-${goal}`, variant: 'std' }, fixedFromAnamnesis(base.anamnesis)));
const on = jp.meals.filter((m) => m.day === 'on').sort((a, b) => a.time.localeCompare(b.time));
const off = jp.meals.filter((m) => m.day === 'off');
const at = (t: string) => on.find((m) => m.time === t);
checks += 10;
if (!at('09:00') || !at('13:00') || !at('22:00')) fail(`Juan Pablo: desayuno 09:00, almuerzo 13:00 y cena 22:00 (${on.map((m) => m.time).join(' · ')})`);
const preJP = on.find((m) => toMin(m.time) < 16 * 60 && toMin(m.time) >= 14 * 60 + 30 && m.role !== 'lunch');
if (!preJP || kcalOf(eaten(preJP.items)) > 320 || sum(preJP.items).f > PRE_FAT_MAX) fail(`Juan Pablo: toma de antes de entrenar liviana (${preJP ? `${preJP.time} ${Math.round(kcalOf(eaten(preJP.items)))} kcal, ${sum(preJP.items).f.toFixed(1)} g grasa` : 'no hay'})`);
const postJP = on.find((m) => m.time === '18:00');
if (!postJP || !/después de entrenar/.test(postJP.name) || sum(postJP.items).p < 20 || sum(postJP.items).c < 60) fail(`Juan Pablo: merienda de las 18:00 de recuperación (${postJP ? `${postJP.name}: P ${Math.round(sum(postJP.items).p)} g · HC ${Math.round(sum(postJP.items).c)} g` : 'no hay'})`);
const midJP = on.find((m) => /media mañana/.test(m.name));
if (!midJP || midJP.time !== '11:00') fail(`Juan Pablo: colación de media mañana a las 11:00 (${midJP?.time})`);
const lunchJP = at('13:00');
if (lunchJP && (sum(lunchJP.items).f > 22 || lunchJP.items.some((i) => LEGUMES.has(i.foodId ?? '')))) fail('Juan Pablo: el almuerzo (3 h antes del WOD) con grasa controlada y sin legumbres');
for (const d of [on, off]) {
  const dinner = d.filter((m) => m.role === 'dinner').pop();
  if (!dinner || !/\+ postre:/.test(dinner.title ?? '')) fail(`Juan Pablo (antojos): la cena cierra con postre saludable (${dinner?.title})`);
}
if (on.some((m) => m.role === 'snack' && /después de entrenar/.test(m.name) === false && /^(Mate con|Café)/.test(m.title ?? '') && toMin(m.time) >= 19 * 60 + 30)) fail('Juan Pablo: mate o café de noche');
// Cocina rápida: la opción sugerida del almuerzo y la cena no es de horno / guiso / casera.
for (const m of [...on, ...off].filter((x) => x.role === 'lunch' || x.role === 'dinner')) if (/horno|guis|caser/i.test((m.title ?? '').split(' + postre')[0])) fail(`Juan Pablo (casi no cocina): «${m.title}» como opción sugerida`);
// Favoritos: el almuerzo sugerido usa alguno.
if (lunchJP && !lunchJP.items.some((i) => prefs.favorites?.includes(i.foodId ?? ''))) fail(`Juan Pablo: el almuerzo sugerido no usa sus favoritos (${lunchJP.title})`);
// Nada de colaciones gigantes.
for (const m of on.filter((x) => x.role === 'snack' || x.role === 'peri')) if (kcalOf(eaten(m.items)) > 600) fail(`Juan Pablo: ${m.time} ${m.name} de ${Math.round(kcalOf(eaten(m.items)))} kcal`);

// ---------------------------------------------------------------------------------------------------------
// 3 · Preferencias: lo que no come sale de las opciones.
// ---------------------------------------------------------------------------------------------------------
checks++;
const avoid = buildBankPlan({ plan: 'M-rec', variant: 'std' }, 80, trainingOf({ trainingTime: '18:00', sessionMinutes: 60 }), {}, [], { aversions: foodIdsFromText('pollo, banana') });
for (const m of avoid.meals) for (const o of optionsOf(m)) if (o.items.some((i) => i.foodId === 'pollo')) fail(`Aversión «pollo»: ${m.day} ${m.name} · «${o.title}»`);
if (!foodIdsFromText('Pan negro / semillas / masa madre').includes('pan')) fail('foodIdsFromText: «pan negro»');
if (foodIdsFromText('panqueques').includes('pan')) fail('foodIdsFromText: «panqueques» no es pan');
if (goalFromPlan('cut', 'maintenance') !== 'def' || goalFromPlan('hypertrophy', 'maintenance') !== 'hip' || goalFromPlan(undefined, 'surplus') !== 'hip') fail('goalFromPlan');

if (fails.length) {
  console.error(fails.slice(0, Number(process.env.SHOW ?? 40)).join('\n'));
  console.error(`\n✗ ${fails.length} problemas clínicos en el generador`);
  process.exit(1);
}
console.log(`✓ Auditoría clínica del generador: ${checks} comidas revisadas (colaciones con tope, antes de entrenar liviano, recuperación después, sin cafeína de noche, desayunos lógicos) · colación más grande ${(maxSnackShare * 100).toFixed(0)} % del día · caso testigo Juan Pablo y preferencias OK`);
