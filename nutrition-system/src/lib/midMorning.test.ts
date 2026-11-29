// Colación de media mañana ON / OFF por día y reparto de macros por porcentajes. Uso: npm run test:unit
import { computeTelemetry, dayTotals, mealsForDay } from './bioenergetics';
import { applyBankPlan } from './planBank';
import { precalc } from './precalc';
import { excludeMidMorning, excludeMidMorningBoth, includeMidMorning, isMidMorning, macrosFromPct, pctOf } from './midMorning';
import { seedPlan } from './seed';
import { weeklyShopping } from './shopping';
import type { AthletePlan, DayMode, Sex } from './types';

const fails: string[] = [];
const person = (sex: Sex, kg: number, allergies: string[]): AthletePlan => {
  const p = seedPlan();
  p.profile = { ...p.profile, sex, weightKg: kg };
  p.anamnesis = { ...(p.anamnesis as NonNullable<AthletePlan['anamnesis']>), allergies };
  return applyBankPlan(p, precalc(p).sel);
};
const close = (plan: AthletePlan, d: DayMode) => {
  const t = computeTelemetry(plan);
  const got = dayTotals(plan.meals, d);
  const goal = d === 'on' ? { ...t.gramsOn, kcal: t.kcalOn } : { ...t.gramsOff, kcal: t.kcalOff };
  return { k: got.kcal / goal.kcal - 1, p: got.p / goal.p - 1 };
};
let n = 0;
for (const [sex, kg, al] of [['F', 52, []], ['F', 63, ['lactose']], ['M', 78, []], ['M', 92, ['gluten']], ['F', 58, ['keto']], ['M', 85, ['veg']]] as const) {
  const base = person(sex, kg, [...al]);
  const tag = `${sex}${kg} ${al.join('+') || 'std'}`;
  for (const d of ['on', 'off'] as const) {
    if (!mealsForDay(base.meals, d).some(isMidMorning)) continue;
    n++;
    const otherD: DayMode = d === 'on' ? 'off' : 'on';
    const r = excludeMidMorning(base, d);
    if (!r.removed) fails.push(`${tag} ${d}: no quitó la colación`);
    if (mealsForDay(r.plan.meals, d).some(isMidMorning)) fails.push(`${tag} ${d}: la colación sigue en el día`);
    const c = close(r.plan, d);
    if (Math.abs(c.k) > 0.05) fails.push(`${tag} ${d}: el día cierra a ${(c.k * 100).toFixed(1)} % de kcal`);
    if (Math.abs(c.p) > 0.12) fails.push(`${tag} ${d}: proteína a ${(c.p * 100).toFixed(1)} %`);
    // El otro día no cambia de comidas (sigue con su colación).
    const before = mealsForDay(base.meals, otherD).map((m) => m.name).join('|');
    const after = mealsForDay(r.plan.meals, otherD).map((m) => m.name).join('|');
    if (before !== after) fails.push(`${tag} ${d}: cambió el día ${otherD} (${before} → ${after})`);
    if (Math.abs(close(r.plan, otherD).k) > 0.05) fails.push(`${tag} ${d}: descuadró el día ${otherD}`);
    // Lista de compras: lo de la colación ya no se cuenta ese día (la lista se arma con las comidas activas).
    if (!weeklyShopping([r.plan]).length) fails.push(`${tag} ${d}: lista de compras vacía`);
    // Volver a incluirla.
    const back = includeMidMorning(r.plan, d);
    if (!mealsForDay(back.meals, d).some(isMidMorning)) fails.push(`${tag} ${d}: no se pudo volver a incluir`);
    if (Math.abs(close(back, d).k) > 0.05) fails.push(`${tag} ${d}: al reincluirla el día cierra a ${(close(back, d).k * 100).toFixed(1)} %`);
  }
  const both = excludeMidMorningBoth(base);
  for (const d of ['on', 'off'] as const) {
    if (mealsForDay(both.plan.meals, d).some(isMidMorning)) fails.push(`${tag}: sin colación los dos días, sigue en ${d}`);
    if (Math.abs(close(both.plan, d).k) > 0.05) fails.push(`${tag}: sin colación los dos días, ${d} cierra a ${(close(both.plan, d).k * 100).toFixed(1)} %`);
  }
}
if (n < 4) fails.push(`Pocos casos con colación de media mañana (${n})`);

// Reparto por porcentajes: 40 % HC / 30 % P / 30 % G sobre 2000 kcal → 200 g / 150 g / 67 g.
const r = macrosFromPct(2000, { c: 40, p: 30, f: 30 }, 70);
if (!r.ok || r.grams.c !== 200 || r.grams.p !== 150 || r.grams.f !== 67) fails.push(`40/30/30 sobre 2000 kcal: ${JSON.stringify(r)}`);
if (macrosFromPct(2000, { c: 40, p: 30, f: 20 }, 70).ok) fails.push('Una suma de 90 % no puede aplicarse');
const keto = { anamnesis: { ...(seedPlan().anamnesis as NonNullable<AthletePlan['anamnesis']>), allergies: ['keto'] } };
const k = macrosFromPct(2000, { c: 40, p: 30, f: 30 }, 70, keto);
if (!k.ok || k.grams.c !== 50 || Math.abs(k.grams.p * 4 + k.grams.c * 4 + k.grams.f * 9 - 2000) > 12 || !k.msg) fails.push(`Keto respeta el techo de carbos sin cambiar kcal: ${JSON.stringify(k)}`);
const pc = pctOf({ p: 150, c: 200, f: 66.7 });
if (pc.p + pc.c + pc.f !== 100 || pc.c !== 40) fails.push(`Porcentajes actuales: ${JSON.stringify(pc)}`);

if (fails.length) {
  console.error(fails.join('\n'));
  console.error(`\n✗ ${fails.length} problemas en colación de media mañana / reparto por porcentajes`);
  process.exit(1);
}
console.log(`✓ Colación de media mañana ON/OFF: ${n} días (entreno / descanso) sin la colación, el otro día intacto, cierre a ±5 % y reinclusión · reparto 40/30/30 con techo Keto`);
