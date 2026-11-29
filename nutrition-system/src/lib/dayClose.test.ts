// Postre saludable + cierre del día (déficit de carbos vs superávit) y la categoría en el Banco. Uso: npm run test:unit
import { allergiesOf, foodIsSafe } from './allergens';
import { bankCandidates } from './bankAssign';
import { CATALOG } from './catalog';
import { closeDay } from './dayClose';
import { applyBankPlan, categoryFits } from './planBank';
import { precalc } from './precalc';
import { seedPlan } from './seed';
import type { AthletePlan, Sex } from './types';

const fails: string[] = [];
const person = (sex: Sex, kg: number, allergies: string[]): AthletePlan => {
  const p = seedPlan();
  p.profile = { ...p.profile, sex, weightKg: kg };
  p.anamnesis = { ...(p.anamnesis as NonNullable<AthletePlan['anamnesis']>), allergies };
  return applyBankPlan(p, precalc(p).sel);
};
const T = (p: number, c: number, f: number) => ({ p, c, f, kcal: p * 4 + c * 4 + f * 9 });

// Categoría «Postre saludable»: arroz con leche (dos versiones) + 4 postres proteicos.
const postres = CATALOG.filter((d) => d.category === 'postre').map((d) => d.id);
for (const id of ['mer-arroz-con-leche-fit', 'des-arroz-con-leche-miel', 'pos-mousse-cacao', 'pos-flan-proteico', 'pos-manzana-asada', 'pos-trufas-proteicas']) if (!postres.includes(id)) fails.push(`Postre saludable: falta ${id}`);
if (!categoryFits('postre', { role: 'snack', name: 'Merienda' })) fails.push('El postre tiene que seguir disponible en merienda / colación');
if (categoryFits('postre', { role: 'dinner', name: 'Cena' })) fails.push('Un postre no reemplaza una cena');
if (!categoryFits('postre', { role: 'dinner', name: 'Postre saludable' }) || categoryFits('plato_principal', { role: 'dinner', name: 'Postre saludable' })) fails.push('La comida «Postre» sólo recibe postres');

let n = 0;
for (const [sex, kg, al] of [['F', 52, []], ['F', 60, ['lactose']], ['F', 58, ['gluten']], ['M', 80, ['veg']], ['M', 85, ['egg']], ['F', 55, ['nuts', 'dairy']]] as [Sex, number, string[]][]) {
  const plan = person(sex, kg, al);
  const tag = `${sex}${kg} ${al.join('+') || 'std'}`;
  // Caso Cecilia: comió poco volumen y le faltan carbos al cerrar la cena.
  const target = T(110, 200, 55);
  const short = closeDay(plan, target, T(106, 165, 52));
  if (short.kind !== 'short') fails.push(`${tag}: con 35 g de HC menos no sugiere postre`);
  if (!short.desserts.length) fails.push(`${tag}: sin postres aptos`);
  for (const o of short.desserts) {
    n++;
    if (o.items.some((i) => i.foodId && !foodIsSafe(i.foodId, allergiesOf(plan)))) fails.push(`${tag}: «${o.title}» trae algo prohibido`);
    if (o.kcal > 380) fails.push(`${tag}: «${o.title}» ${Math.round(o.kcal)} kcal, demasiado para un postre`);
  }
  if (short.desserts[0] && short.desserts[0].c < 15) fails.push(`${tag}: el primer postre no completa carbos (${Math.round(short.desserts[0].c)} g)`);
  // Caso Juampi: se pasó con el postre.
  const over = closeDay(plan, target, T(120, 240, 75));
  if (over.kind !== 'over' || over.nextDayCut < 150 || over.nextDayCut > 250) fails.push(`${tag}: superávit sin ajuste de −150 a −250 kcal (${over.kind} ${over.nextDayCut})`);
  const txt = over.advice.join(' ');
  if (!/Te pasaste \d+ kcal/.test(txt) || !/carbohidratos/.test(txt) || !/grasas/.test(txt) || !/15-20 minutos/.test(txt) || !/Sin ayunos/.test(txt) || !/proteína/.test(txt)) fails.push(`${tag}: el aviso de superávit no detalla kcal / HC / grasas o la recomendación (${txt})`);
  // Día cerrado: no molesta.
  if (closeDay(plan, target, T(109, 196, 54)).kind !== 'ok') fails.push(`${tag}: con el día cerrado no debería avisar`);
  // Banco por opción: la cena no ofrece postres.
  const dinner = plan.meals.find((m) => m.role === 'dinner');
  if (dinner && bankCandidates(dinner, dinner.items, plan).some((c) => c.src.kind === 'catalog' && postres.includes(c.src.id))) fails.push(`${tag}: el Banco ofrece un postre para reemplazar la cena`);
}

if (fails.length) {
  console.error(fails.join('\n'));
  console.error(`\n✗ ${fails.length} problemas en postres saludables / cierre del día`);
  process.exit(1);
}
console.log(`✓ Postre saludable (6 platos) y cierre del día: ${n} postres sugeridos aptos cuando faltan carbos; superávit con kcal, HC y grasas exactas, −150 a −250 kcal y NEAT, sin ayunos`);
