// Vista rápida del día: momento de cada comida (pre / post entreno, colación, postre), avisos clínicos, «Ajustar
// gramos» de UNA comida para cerrar el día y «Regenerar» con otro plato del Recetario. Uso: npm run test:unit
import { fixedFromAnamnesis } from './agenda';
import { dayTotals, computeTelemetry } from './bioenergetics';
import { applyIntake, emptyIntake } from './intake';
import { applyMidMorningPrefs } from './midMorning';
import { applyBankPlan, catalogDishForMeal } from './planBank';
import { fitMealToDay, mealFlags, mealMoment, regenerateSource } from './quickEdit';
import { itemFromFood, seedPlan } from './seed';
import type { AthletePlan } from './types';

const fails: string[] = [];
const base = applyIntake(seedPlan(), {
  ...emptyIntake(),
  nombre: 'Juan Pablo', sexo: 'Masculino', edad: '34', peso: '84', altura: '177', whatsapp: '3815550000', objetivo: 'Rendimiento deportivo',
  deportes: ['CrossFit', 'HYROX'], dias: '5', duracion: '90', horario: '16:00', neat: 'Escritorio', enfoque: 'Estándar / Balanceado',
  despertar: '08:00', dormir: '23:40', colacion: 'Sí', desayuno: '09:00', almuerzo: '13:00', merienda: '18:00', cena: '22:00', notas: 'Tengo muchos antojos',
}).plan;
const plan: AthletePlan = applyMidMorningPrefs(applyBankPlan(base, { plan: 'M-ren', variant: 'std' }, fixedFromAnamnesis(base.anamnesis)));
const on = plan.meals.filter((m) => m.day === 'on').sort((a, b) => a.time.localeCompare(b.time));
const moments = on.map((m) => `${m.time} ${mealMoment(m, plan, 'on')}`);
const want = ['09:00 desayuno', '11:00 colacion', '13:00 almuerzo', '15:15 pre', '18:00 post', '22:00 cena'];
if (moments.join() !== want.join()) fails.push(`Momentos del día de entreno: ${moments.join(' · ')} (se esperaba ${want.join(' · ')})`);
// El mismo horario un día de descanso no es pre / post.
const off = plan.meals.filter((m) => m.day === 'off');
if (off.some((m) => ['pre', 'post'].includes(mealMoment(m, plan, 'off')))) fails.push('Día de descanso: no hay pre ni post entreno');
// Sin avisos en el plan generado.
for (const m of on) for (const f of mealFlags(m, plan, 'on')) if (f.level === 'warn') fails.push(`Plan generado con aviso: ${m.time} ${m.name} · ${f.text}`);

// Aviso: una colación gigante (arroz con pollo en la colación de media mañana).
const mid = on.find((m) => mealMoment(m, plan, 'on') === 'colacion')!;
const bad: AthletePlan = { ...plan, meals: plan.meals.map((m) => (m.id === mid.id ? { ...m, items: [itemFromFood('pollo', 200), itemFromFood('arroz', 300)] } : m)) };
const fl = mealFlags(bad.meals.find((m) => m.id === mid.id)!, bad, 'on').map((f) => f.text).join(' | ');
if (!/plato principal/.test(fl) || !/Grande para una colación/.test(fl)) fails.push(`Avisos de una colación gigante: ${fl}`);

// Ajustar gramos: le faltan 300 kcal al día → la cena las toma, el resto de las comidas queda igual.
const dinner = on.find((m) => m.role === 'dinner')!;
const short: AthletePlan = { ...plan, meals: plan.meals.map((m) => (m.id === dinner.id ? { ...m, items: m.items.map((i) => (i.foodId === 'arroz' ? itemFromFood('arroz', Math.max(0, i.grams - 230)) : i)) } : m)) };
const t = computeTelemetry(short);
const gap0 = t.kcalOn - dayTotals(short.meals, 'on').kcal;
const r = fitMealToDay(short, dinner.id);
const gap1 = t.kcalOn - dayTotals(r.plan.meals, 'on').kcal;
if (!(gap0 > 200) || !(Math.abs(gap1) < Math.abs(gap0) * 0.35)) fails.push(`Ajustar gramos: brecha ${Math.round(gap0)} → ${Math.round(gap1)} kcal`);
if (r.plan.meals.some((m) => m.id !== dinner.id && m !== short.meals.find((x) => x.id === m.id))) fails.push('Ajustar gramos tocó otras comidas');
// Una colación no crece más allá de su tope aunque falte mucho.
const r2 = fitMealToDay({ ...short, meals: short.meals.map((m) => (m.id === dinner.id ? { ...m, items: m.items.slice(0, 1) } : m)) }, mid.id);
const midK = r2.plan.meals.find((m) => m.id === mid.id)!.items.reduce((a, i) => a + i.p * 4 + i.c * 4 + i.f * 9, 0);
if (midK > 560) fails.push(`Ajustar gramos agrandó la colación a ${Math.round(midK)} kcal`);

// Regenerar: otro plato apto, distinto del actual.
const src = regenerateSource(dinner, plan, 'on');
if (!src || src.kind !== 'catalog') fails.push('Regenerar: sin plato');
else {
  const o = catalogDishForMeal(src.id, dinner, plan);
  if (!o || o.title.split(' + ')[0].toLowerCase() === (dinner.title ?? '').split(' + ')[0].toLowerCase()) fails.push(`Regenerar devolvió el mismo plato (${o?.title})`);
}

if (fails.length) {
  console.error(fails.join('\n'));
  console.error(`\n✗ ${fails.length} problemas en la vista rápida`);
  process.exit(1);
}
console.log('✓ Vista rápida: momentos del día (pre / post entreno, colación, postre), avisos clínicos, ajustar gramos de una sola comida dentro de su tope y regenerar con otro plato');
