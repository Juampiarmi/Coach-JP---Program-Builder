// Rebozado (milanesas) y grilla semanal. Falla si: una milanesa no cuenta los HC del pan rallado; con milanesa la
// guarnición de almidón no queda más chica que con la misma proteína a la plancha (con los mismos HC del plato);
// un cambio manual de gramos no arrastra el pan rallado ni compensa la guarnición; la versión frita no suma el aceite;
// o la grilla semanal no arma lunes a domingo con entreno / descanso, totales y comidas en orden.
// Uso: npm run test:unit
import { breadingInfo, coatGrams, fixBreading, FRY_OIL_RATIO, syncBreading } from './breading';
import { trainingWeekdays } from './bioenergetics';
import { FOOD_BY_ID } from './foods';
import { compensateSwap } from './menuOptions';
import { BANK_PLAN_IDS, buildBankPlan, fitRecipeToMeal, trainingOf, type BankRecipe } from './planBank';
import { itemFromFood, seedPlan } from './seed';
import type { AthletePlan, FoodItem, Meal } from './types';
import { buildWeekGrid } from './weekGrid';

const fails: string[] = [];
let checks = 0;
const ok = (cond: boolean, msg: string) => {
  checks++;
  if (!cond) fails.push(msg);
};
const sum = (its: FoodItem[]) => its.reduce((a, i) => ({ p: a.p + i.p, c: a.c + i.c, f: a.f + i.f }), { p: 0, c: 0, f: 0 });
const kcal = (its: FoodItem[]) => {
  const t = sum(its);
  return t.p * 4 + t.c * 4 + t.f * 9;
};
const g = (its: FoodItem[], id: string) => its.filter((i) => i.foodId === id).reduce((a, i) => a + i.grams, 0);

// 1 · Plato rebozado vs. el mismo plato a la plancha, adaptados a la misma comida (generación y Banco Global).
const plan = seedPlan();
plan.profile = { ...plan.profile, sex: 'M', weightKg: 80 };
plan.anamnesis = { ...(plan.anamnesis as NonNullable<AthletePlan['anamnesis']>), allergies: [] };
const lunchOf = (side: string, sideG: number): Meal => ({
  id: 'L',
  name: 'Almuerzo',
  time: '13:00',
  day: 'both',
  role: 'lunch',
  items: [itemFromFood('pollo', 170), itemFromFood(side, sideG), itemFromFood('oliva', 10), itemFromFood('vegetales', 150)],
});
for (const [meat, side, sideG] of [['pollo', 'arroz', 260], ['pollo', 'papa', 330], ['merluza', 'arroz', 260], ['cuadril', 'papa', 330], ['nalga', 'fideos', 230]] as const) {
  const parts = (coat: boolean): BankRecipe['parts'] => [
    { id: meat, r: 'p' },
    { id: side, r: 'c' },
    { id: 'oliva', r: 'f', max: 10 },
    ...(coat ? [{ id: 'pan-rallado', r: 'x' as const, g: 0, coat: true }] : []),
    { id: 'vegetales', r: 'x', g: 150 },
  ];
  const plain = fitRecipeToMeal({ title: `${FOOD_BY_ID[meat].name} a la plancha con ${side} y ensalada`, parts: parts(false), steps: [] }, lunchOf(side, sideG), plan)!;
  const mila = fitRecipeToMeal({ title: `Milanesa de ${meat} al horno con ${side} y ensalada`, parts: parts(true), steps: [] }, lunchOf(side, sideG), plan)!;
  const tag = `${meat} + ${side}`;
  ok(!!plain && !!mila, `${tag}: no se pudo adaptar`);
  if (!plain || !mila) continue;
  const bread = g(mila.items, 'pan-rallado');
  ok(bread > 0 && Math.abs(bread - coatGrams(g(mila.items, meat))) <= 5, `${tag}: pan rallado ${bread} g para ${g(mila.items, meat)} g de proteína (esperado ~12 %)`);
  // Los HC del rebozado están en los macros de la milanesa.
  const breadC = (FOOD_BY_ID['pan-rallado'].c * bread) / 100;
  ok(breadC >= 5, `${tag}: el rebozado aporta ${breadC.toFixed(1)} g de HC (no puede ser 0)`);
  ok(Math.abs(sum(mila.items).c - (sum(mila.items.filter((i) => i.foodId !== 'pan-rallado')).c + breadC)) < 0.5, `${tag}: los HC del pan rallado no se suman al plato`);
  // Guarnición más chica que en la versión a la plancha y mismos HC / kcal del plato.
  ok(g(mila.items, side) < g(plain.items, side), `${tag}: guarnición con milanesa ${g(mila.items, side)} g vs a la plancha ${g(plain.items, side)} g (tiene que ser menor)`);
  ok(Math.abs(sum(mila.items).c / sum(plain.items).c - 1) <= 0.08, `${tag}: HC del plato ${sum(mila.items).c.toFixed(0)} vs ${sum(plain.items).c.toFixed(0)} g (paridad ±8 %)`);
  ok(Math.abs(kcal(mila.items) / kcal(plain.items) - 1) <= 0.08, `${tag}: kcal ${kcal(mila.items).toFixed(0)} vs ${kcal(plain.items).toFixed(0)} (paridad ±8 %)`);
  // Nota en la receta.
  ok(mila.steps.some((s) => /^Rebozado al horno: .*pan rallado.*ya contados/.test(s)), `${tag}: falta la nota del rebozado en los pasos`);
}

// 2 · Banco: cada milanesa generada lleva su pan rallado proporcional y la nota.
let milas = 0;
for (const id of BANK_PLAN_IDS) {
  for (const variant of ['std', 'stacc', 'veg'] as const) {
    const bp = buildBankPlan({ plan: id, variant }, 78, trainingOf({ trainingTime: '18:00', sessionMinutes: 60 }), {}, variant === 'stacc' ? ['gluten'] : variant === 'veg' ? ['veg'] : []);
    for (const m of bp.meals) {
      for (const o of [{ title: m.title ?? '', items: m.items, steps: m.steps }, ...(m.alts ?? [])]) {
        const info = breadingInfo(o.title, o.items);
        if (!info) continue;
        milas++;
        const meat = o.items.filter((i) => ['pollo', 'merluza', 'nalga', 'soja-texturizada', 'cuadril'].includes(i.foodId ?? '')).sort((a, b) => b.grams - a.grams)[0];
        ok(!!meat && Math.abs(info.coat - Math.min(coatGrams(meat.grams), 30)) <= 5, `${id}/${variant} «${o.title}»: ${info.coat} g de rebozado para ${meat?.grams} g`);
        ok((o.steps ?? []).some((s) => /^Rebozado/.test(s)), `${id}/${variant} «${o.title}»: sin nota del rebozado`);
        if (variant === 'stacc') ok(info.coatId !== 'pan-rallado', `${id}/stacc «${o.title}»: pan rallado común en un plan sin TACC`);
      }
    }
  }
}
ok(milas > 0, 'El banco no generó ninguna milanesa');

// 3 · Cambio manual (Vista rápida / equivalencias): el pan rallado sigue a la carne y la guarnición compensa.
{
  const base = [itemFromFood('pollo', 150), itemFromFood('pan-rallado', 20), itemFromFood('arroz', 250), itemFromFood('vegetales', 150)];
  const bigger = base.map((i) => (i.foodId === 'pollo' ? itemFromFood('pollo', 220) : i));
  const out = syncBreading('Milanesa de pollo al horno con arroz', bigger);
  ok(g(out, 'pan-rallado') === coatGrams(220), `Manual: más pollo → pan rallado ${g(out, 'pan-rallado')} g (esperado ${coatGrams(220)})`);
  ok(g(out, 'arroz') < 250, `Manual: la guarnición compensa los HC del rebozado extra (${g(out, 'arroz')} g de arroz)`);
  ok(Math.abs(sum(out).c - sum(bigger.map((i) => (i.foodId === 'pan-rallado' ? itemFromFood('pan-rallado', 20) : i))).c) <= 3, 'Manual: los HC del plato se mantienen (±3 g)');
  // Sin pan rallado cargado: se agrega solo.
  const raw = syncBreading('Milanesa de merluza al horno con puré de papa', [itemFromFood('merluza', 180), itemFromFood('papa', 300)]);
  ok(g(raw, 'pan-rallado') === coatGrams(180) && g(raw, 'papa') < 300, `Manual: milanesa cargada sin pan rallado → se agrega (${g(raw, 'pan-rallado')} g) y la papa baja (${g(raw, 'papa')} g)`);
  // Frita: suma el aceite absorbido.
  const fried = syncBreading('Milanesa de pollo frita con puré', [itemFromFood('pollo', 150), itemFromFood('papa', 300)]);
  ok(Math.abs(g(fried, 'aceite-fritura') - Math.round(150 * FRY_OIL_RATIO)) <= 1, `Frita: ${g(fried, 'aceite-fritura')} g de aceite absorbido`);
  ok(breadingInfo('Milanesa de pollo frita con puré', fried)!.fried, 'Frita: se marca como frita');
  // fixBreading deja la nota en los pasos (sin repetirla).
  const fx = fixBreading(fixBreading({ title: 'Milanesa de pollo al horno con arroz', items: bigger, steps: ['Horneá la milanesa.'] }));
  ok((fx.steps ?? []).filter((s) => /^Rebozado/.test(s)).length === 1, 'Nota del rebozado: una sola vez en los pasos');
  // Un plato sin rebozar no se toca.
  const plainItems = [itemFromFood('pollo', 150), itemFromFood('arroz', 250)];
  ok(syncBreading('Pechuga grillada con arroz', plainItems) === plainItems, 'Plato sin rebozar: sin cambios');
  // Reemplazo de un ingrediente: la compensación de HC nunca usa el pan rallado como guarnición.
  const swapped = compensateSwap([itemFromFood('papa', 200), itemFromFood('pan-rallado', 20), itemFromFood('pollo', 150)], 'x', { ...itemFromFood('arroz', 250), id: 'x' });
  ok(g(swapped.items, 'pan-rallado') === 20, 'Reemplazo: el pan rallado no se usa para compensar HC');
}

// 4 · Grilla semanal: lunes a domingo, entreno / descanso, totales y comidas en orden cronológico.
{
  const p = seedPlan();
  p.profile = { ...p.profile, sex: 'M', weightKg: 84, trainingDaysPerWeek: 5, trainingWeekdays: [1, 2, 3, 4, 5] };
  const bp = buildBankPlan({ plan: 'M-ren', variant: 'std' }, 84, trainingOf({ trainingTime: '16:00', sessionMinutes: 90 }));
  const q: AthletePlan = { ...p, meals: bp.meals };
  const wg = buildWeekGrid(q);
  ok(wg.days.map((d) => d.short).join(' ') === 'Lun Mar Mié Jue Vie Sáb Dom', `Grilla: días ${wg.days.map((d) => d.short).join(' ')}`);
  const on = new Set(trainingWeekdays(q.profile));
  ok(wg.days.every((d) => d.mode === (on.has(d.wd) ? 'on' : 'off')), `Grilla: entreno / descanso ${wg.days.map((d) => d.mode).join(',')}`);
  ok(wg.days.every((d) => d.kcal > 1000 && d.p > 0 && d.c > 0 && d.f > 0), 'Grilla: totales del día (kcal y HC / P / G)');
  ok(wg.rows[0]?.key === 'desayuno' && wg.rows[wg.rows.length - 1]?.key === 'cena', `Grilla: filas ${wg.rows.map((r) => r.key).join(' · ')}`);
  for (const r of wg.rows) for (const c of r.cells) if (c) ok(c.kcal > 0 && c.dish.length > 0 && !c.dish.includes(' + '), `Grilla: celda «${c.dish}» (${c.kcal} kcal)`);
  // En cada día, las horas de las filas quedan en orden.
  for (let i = 0; i < 7; i++) {
    const ts = wg.rows.map((r) => r.cells[i]?.time).filter(Boolean) as string[];
    ok(ts.every((t, k) => !k || t >= ts[k - 1]), `Grilla: ${wg.days[i].short} fuera de orden (${ts.join(' ')})`);
  }
  ok(wg.rows.some((r) => r.key === 'pre') && wg.rows.some((r) => r.key === 'merienda'), 'Grilla: filas de pre-entreno y merienda / post');
}

console.log(`Rebozado y grilla semanal: ${checks} verificaciones · ${milas} milanesas del banco revisadas · ${fails.length} fallas`);
if (fails.length) {
  for (const f of fails.slice(0, 40)) console.log('  ✗ ' + f);
  process.exit(1);
}
