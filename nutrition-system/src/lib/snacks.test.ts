// Segunda tanda de alimentos (barritas, maní, granola, leche proteica) y arroz con leche proteico fit. Uso: npm run test:unit
import { allergiesOf, foodIsSafe } from './allergens';
import { CATALOG } from './catalog';
import { FIBER, FOOD_BY_ID, householdHint } from './foods';
import { applyBankPlan, catalogDishForMeal } from './planBank';
import { portionCap } from './portionCaps';
import { precalc } from './precalc';
import { seedPlan } from './seed';
import type { AthletePlan, Sex } from './types';

const fails: string[] = [];
const per = (id: string, g: number) => {
  const f = FOOD_BY_ID[id];
  const k = g / 100;
  return { kcal: Math.round((f.p * 4 + f.c * 4 + f.f * 9) * k), p: f.p * k, c: f.c * k, f: f.f * k, fiber: (FIBER[id] ?? 0) * k };
};
// Valores de etiqueta por unidad.
const LABEL: [string, number, number, number, number, number][] = [
  ['barrita-quelopaleo-negro', 50, 260, 12, 17, 16],
  ['barrita-quelopaleo-blanco', 50, 260, 12, 17, 16],
  ['barrita-cereal-mix', 25, 95, 1.5, 18, 2],
  ['barra-quinoa-pop', 28, 120, 2.5, 16, 5],
];
for (const [id, g, kcal, p, c, f] of LABEL) {
  const ref = FOOD_BY_ID[id];
  if (!ref) { fails.push(`falta ${id}`); continue; }
  if (ref.unit?.grams !== g) fails.push(`${id}: unidad ${ref.unit?.grams} g (etiqueta ${g} g)`);
  const v = per(id, g);
  if (Math.abs(v.kcal - kcal) > kcal * 0.06) fails.push(`${id}: ${v.kcal} kcal por unidad vs etiqueta ${kcal}`);
  for (const [k, want] of [['p', p], ['c', c], ['f', f]] as const) if (Math.abs(v[k] - want) > Math.max(0.6, want * 0.06)) fails.push(`${id}: ${k} ${v[k].toFixed(1)} g vs etiqueta ${want} g`);
  if (!householdHint(id, g)) fails.push(`${id}: sin medida casera`);
}
if (Math.abs(per('barrita-quelopaleo-negro', 50).c - per('barrita-quelopaleo-negro', 50).fiber - 14) > 0.6) fails.push('Quelopaleo: 14 g netos por unidad');
// Alérgenos y protocolos.
const must: [string, string[], string[]][] = [
  ['barrita-quelopaleo-negro', ['nuts', 'legumes', 'lactose', 'dairy', 'keto'], ['gluten', 'lowcarb']],
  ['barrita-cereal-mix', ['gluten', 'lactose', 'dairy', 'legumes'], []],
  ['barra-quinoa-pop', ['keto'], ['gluten']],
  ['mani-tostado', ['nuts'], ['keto', 'gluten']],
  ['mani', ['nuts'], ['keto']],
  ['granola-sin-azucar', ['gluten', 'nuts', 'keto'], []],
  ['leche-proteica', ['lactose', 'dairy'], ['gluten']],
];
for (const [id, bad, ok] of must) {
  for (const a of bad) if (foodIsSafe(id, [a as never])) fails.push(`${id}: debería quedar fuera con «${a}»`);
  for (const a of ok) if (!foodIsSafe(id, [a as never])) fails.push(`${id}: debería ser apto con «${a}»`);
}
for (const [id, kcal, fiber] of [['mani-tostado', 567, 8.5], ['granola-sin-azucar', 430, 8]] as const) {
  const v = per(id, 100);
  // Las tablas de referencia (USDA / etiqueta) calculan la energía con carbos netos (la fibra casi no aporta).
  const net = Math.round(v.kcal - v.fiber * 4);
  if (Math.abs(net - kcal) > kcal * 0.03 && Math.abs(v.kcal - kcal) > kcal * 0.03) fails.push(`${id}: ${net} kcal / 100 g vs ${kcal}`);
  if (v.fiber !== fiber) fails.push(`${id}: fibra ${v.fiber} vs ${fiber}`);
}
const capG = portionCap('granola-sin-azucar', { sex: 'F', role: 'breakfast' });
if (capG.max < 30 || capG.max > 40) fails.push(`granola sin azúcar: tope ${capG.max} g (porción 30-40 g)`);
const capM = portionCap('mani-tostado', { sex: 'M', role: 'snack' });
if (capM.max < 20 || capM.max > 30) fails.push(`maní tostado: tope ${capM.max} g (porción 20-30 g)`);

// Arroz con leche proteico fit (merienda, stevia) y versión energética con miel (desayuno), con sin lactosa.
const person = (sex: Sex, kg: number, allergies: string[]): AthletePlan => {
  const p = seedPlan();
  p.profile = { ...p.profile, sex, weightKg: kg };
  p.anamnesis = { ...(p.anamnesis as NonNullable<AthletePlan['anamnesis']>), allergies };
  return applyBankPlan(p, precalc(p).sel);
};
for (const [id, cat, role] of [['mer-arroz-con-leche-fit', 'merienda', 'snack'], ['des-arroz-con-leche-miel', 'desayuno', 'breakfast']] as const) {
  const d = CATALOG.find((x) => x.id === id);
  if (!d || d.category !== cat) { fails.push(`Recetario: falta ${id} (${cat})`); continue; }
  if (!d.std.steps.some((st) => /35-40 g en crudo/.test(st))) fails.push(`${id}: los pasos no aclaran el arroz en crudo`);
  if (id.includes('miel') !== d.std.parts.some((p) => p.id === 'miel' && p.g === 10)) fails.push(`${id}: la miel (10 g) va sólo en la versión energética`);
  for (const [sex, kg, al] of [['F', 58, []], ['M', 84, []], ['F', 60, ['lactose']], ['M', 80, ['dairy']]] as [Sex, number, string[]][]) {
    const plan = person(sex, kg, [...al]);
    const meal = plan.meals.find((m) => m.role === role) ?? plan.meals.find((m) => m.role === 'snack');
    if (!meal) continue;
    const o = catalogDishForMeal(id, meal, plan);
    if (!o) { fails.push(`${id} ${sex} ${al.join('+') || 'std'}: no se pudo asignar`); continue; }
    if (o.items.some((i) => i.foodId && !foodIsSafe(i.foodId, allergiesOf(plan)))) fails.push(`${id} ${al.join('+')}: trae algo prohibido`);
    if (!al.length && !o.items.some((i) => i.foodId === 'leche-proteica')) fails.push(`${id} ${sex}: sin leche proteica`);
    if (al.includes('lactose') && !o.items.some((i) => i.foodId === 'leche-deslactosada')) fails.push(`${id}: la versión sin lactosa no usa leche deslactosada`);
    const milk = o.items.find((i) => /leche|bebida/.test(i.foodId ?? ''));
    if (milk && (milk.grams < 150 || milk.grams > 300)) fails.push(`${id} ${sex}: ${milk.grams} ml de leche`);
  }
}
if (fails.length) {
  console.error(fails.join('\n'));
  console.error(`\n✗ ${fails.length} problemas en barritas / maní / granola / arroz con leche`);
  process.exit(1);
}
console.log('✓ Barritas Quelopaleo / Cereal Mix / Quinoa pop con valores de etiqueta, maní, granola sin azúcar y leche proteica con alérgenos y protocolos · arroz con leche proteico fit (stevia y miel) con versión sin lactosa');
