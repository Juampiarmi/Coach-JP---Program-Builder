// Genera la app del alumno para e2e/weekgrid.mjs: plan de Rendimiento (entrena lunes a viernes 16:00) con una
// milanesa en el almuerzo. Uso: tsx e2e/fixtures/weekFixtures.ts <carpeta>
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildAthleteHtml } from '../../src/lib/exportHtml';
import { applyBankPlan } from '../../src/lib/planBank';
import { seedPlan } from '../../src/lib/seed';

const dir = process.argv[2];
const p = seedPlan();
p.profile = { ...p.profile, sex: 'M', weightKg: 84, trainingDaysPerWeek: 5, trainingWeekdays: [1, 2, 3, 4, 5], trainingTime: '16:00', sessionMinutes: 90 };
p.anamnesis = { ...(p.anamnesis as NonNullable<typeof p.anamnesis>), allergies: [] };
const plan = applyBankPlan(p, { plan: 'M-ren', variant: 'std' });
mkdirSync(join(dir, 'file'), { recursive: true });
writeFileSync(join(dir, 'file', 'index.html'), buildAthleteHtml(plan));
console.log(plan.meals.filter((m) => m.day === 'on').length + ' ' + plan.meals.filter((m) => m.day === 'off').length);
