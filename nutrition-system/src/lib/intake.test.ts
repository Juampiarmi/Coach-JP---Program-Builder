// Ficha de ingreso: texto para WhatsApp ⇄ lectura en el Builder ⇄ volcado al plan. Uso: npm run test:unit
import { allergiesOf } from './allergens';
import { applyIntake, cleanText, emptyIntake, fichaText, fichaWaLink, parseFicha, stepErrors, type IntakeData } from './intake';
import { seedPlan } from './seed';

const fails: string[] = [];
const eq = (a: unknown, b: unknown, msg: string) => JSON.stringify(a) !== JSON.stringify(b) && fails.push(`${msg}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`);

// 1 · El ejemplo de la nutri, tal cual llega por WhatsApp (con negritas y \r\n que agrega el teléfono).
const SAMPLE = `Hola Juampi! te mando mi ficha
--- FICHA DE INGRESO NUTRIRCE & COACH JP ---
[DATOS]
Nombre: Juan Pérez
Sexo: Masculino
Edad: 32
Peso: 82 kg
Altura: 178 cm
WhatsApp: +5493815551234
Objetivo: Recomposición corporal
[DEPORTE]
Disciplina: CrossFit + Musculación
Dias/semana: 5
Duracion: 60 min
Horario_entreno: 19:00
NEAT: Moderado
Lesiones: Ninguna
[PROTOCOLO]
Enfoque: Estándar
Alergias: Lactosa
Suplementos: Creatina 5g, Whey
[HORARIOS]
Despertar: 07:30
Dormir: 23:30
Colacion_media_manana: No
Desayuno: 08:00 | Almuerzo: 13:00 | Merienda: 18:00 | Cena: 21:30
Agua: 2.5 L
[PREFERENCIAS]
Favoritos: Pollo, carne, arroz, huevo, palta, yogur
No_come: Mondongo, hígado, brócoli
Salidas_semana: 2
Notas: Prefiero almuerzos rápidos para llevar al trabajo.
--- FIN FICHA ---`;
for (const [label, raw] of [['texto plano', SAMPLE], ['con formato de WhatsApp', SAMPLE.replace(/\n/g, '\r\n').replace('Nombre: Juan Pérez', '*Nombre:* Juan Pérez')]] as const) {
  const r = parseFicha(raw);
  if (!r) { fails.push(`${label}: no reconoce la ficha`); continue; }
  const d = r.data;
  eq([d.nombre, d.sexo, d.edad, d.peso, d.altura], ['Juan Pérez', 'Masculino', '32', '82', '178'], `${label} · datos`);
  eq([d.deportes, d.dias, d.duracion, d.horario, d.neat, d.lesiones], [['CrossFit', 'Musculación'], '5', '60', '19:00', 'Moderado', ''], `${label} · deporte`);
  eq([d.enfoque, d.alergias, d.suplementos], ['Estándar', ['Lactosa'], 'Creatina 5g, Whey'], `${label} · protocolo`);
  eq([d.despertar, d.dormir, d.colacion, d.desayuno, d.almuerzo, d.merienda, d.cena, d.agua], ['07:30', '23:30', 'No', '08:00', '13:00', '18:00', '21:30', '2.5'], `${label} · horarios`);
  eq([d.noCome, d.salidas, d.notas], ['Mondongo, hígado, brócoli', '2', 'Prefiero almuerzos rápidos para llevar al trabajo.'], `${label} · preferencias`);
}
// Una ficha vieja (sin los campos nuevos) se sigue leyendo: vienen vacíos.
{ const v = parseFicha(SAMPLE)!.data; eq([v.grasa, v.antojos, v.sueno], ['', [], ''], 'ficha sin campos nuevos'); }
if (parseFicha('Hola, ¿cómo estás?')) fails.push('Un mensaje sin ficha no debería leerse como ficha');

// 2 · Ida y vuelta: lo que arma el formulario se lee igual en el Builder.
const full: IntakeData = {
  ...emptyIntake(),
  nombre: 'Ana Gómez', sexo: 'Femenino', edad: '29', peso: '58,5', altura: '163', whatsapp: '381 555-1234', ciudad: 'San Miguel de Tucumán', email: 'ana@mail.com',
  objetivo: 'Pérdida de grasa', deportes: ['HYROX', 'Running'], dias: '4', duracion: '75', horario: '7:00', neat: 'Escritorio', lesiones: 'Tendinitis rotuliana leve',
  enfoque: 'Low Carb', alergias: ['TACC / Celíaco', 'Maní'], medicacion: 'Levotiroxina 50', suplementos: 'Creatina', digestivo: 'Me hincha el brócoli',
  despertar: '06:15', dormir: '23:00', colacion: 'Sí', comidas: '4', desayuno: '08:30', almuerzo: '13:00', merienda: '17:30', cena: '21:00', agua: '2', infusiones: ['Mate', 'Café'],
  favProteinas: 'Pollo, huevo', favCarbos: 'Batata', favFrutas: 'Frutillas', favGrasas: 'Palta', noCome: 'Hígado', cocina: 'Meal prep (cocino para varios días)', presupuesto: 'Económico', salidas: '1', notas: 'Viajo seguido | los martes',
};
const txt = fichaText(full);
if (!txt.startsWith('--- FICHA DE INGRESO NUTRIRCE & COACH JP ---\n[DATOS]\nNombre: Ana Gómez') || !txt.endsWith('--- FIN FICHA ---')) fails.push('Encabezado / cierre del texto de la ficha');
if (/[\u{1F300}-\u{1FAFF}]/u.test(txt)) fails.push('La ficha no debe llevar emojis');
if (!/^Desayuno: 08:30 \| Almuerzo: 13:00 \| Merienda: 17:30 \| Cena: 21:00$/m.test(txt)) fails.push('Línea de horarios de comidas');
if (!/^Horario_entreno: 07:00$/m.test(txt) || !/^Disciplina: HYROX \+ Running$/m.test(txt)) fails.push('Horario de entreno / disciplina normalizados');
const back = parseFicha(txt)!.data;
eq([back.nombre, back.sexo, back.edad, back.peso, back.altura, back.ciudad, back.email], ['Ana Gómez', 'Femenino', '29', '58.5', '163', 'San Miguel de Tucumán', 'ana@mail.com'], 'ida y vuelta · datos');
eq([back.alergias, back.enfoque, back.medicacion, back.digestivo, back.infusiones, back.cocina, back.presupuesto], [['TACC / Celíaco', 'Maní'], 'Low Carb', 'Levotiroxina 50', 'Me hincha el brócoli', ['Mate', 'Café'], 'Meal prep (cocino para varios días)', 'Económico'], 'ida y vuelta · protocolo y estilo de vida');
if (back.notas !== 'Viajo seguido los martes') fails.push(`Una «|» en las notas no debe romper la ficha: ${back.notas}`);
if (!fichaWaLink(full, '381 444-5566').startsWith('https://wa.me/5493814445566?text=---%20FICHA')) fails.push(`Link de WhatsApp al número del coach: ${fichaWaLink(full, '381 444-5566').slice(0, 60)}`);
if (!fichaWaLink(full, '').startsWith('https://wa.me/?text=')) fails.push('Sin número configurado, WhatsApp abre para elegir contacto');

// 2b · Campos clínicos nuevos (opcionales) y limpieza del texto libre.
const extra: IntakeData = { ...full, grasa: '18,5', antojos: ['Noche', 'Dulce'], sueno: 'Regular', favProteinas: ' Pollo,,  huevo , ', favCarbos: 'arroz,', noCome: 'hígado ,, mondongo,', notas: 'Viajo  mucho,' };
const tx2 = fichaText(extra);
if (!/^Grasa_%: 18,5 %$/m.test(tx2)) fails.push('Línea Grasa_%');
if (!/^Antojos: Noche, Dulce$/m.test(tx2) || !/^Sueno: Regular$/m.test(tx2)) fails.push('Líneas Antojos / Sueno');
if (!/^Favoritos: Pollo, huevo, arroz, Frutillas, Palta$/m.test(tx2)) fails.push(`Favoritos sin comas sobrantes: ${/^Favoritos: .*$/m.exec(tx2)?.[0]}`);
if (!/^No_come: hígado, mondongo$/m.test(tx2) || !/^Notas: Viajo mucho$/m.test(tx2)) fails.push('No come / notas prolijos');
if (/  |,\s*$|,,/m.test(tx2.split('\n').filter((l) => !l.startsWith('---')).join('\n'))) fails.push('Quedan espacios dobles o comas sobrantes en la ficha');
eq([cleanText('2,5 L'), cleanText('a ,b,, c,'), cleanText('  ,hola  ')], ['2,5 L', 'a, b, c', 'hola'], 'cleanText no toca decimales');
if (/^(Grasa_%|Antojos|Sueno):/m.test(txt)) fails.push('Sin completar, los campos nuevos no aparecen en la ficha');
const b2 = parseFicha(tx2)!.data;
eq([b2.grasa, b2.antojos, b2.sueno], ['18.5', ['Noche', 'Dulce'], 'Regular'], 'ida y vuelta · campos nuevos');
const p2 = applyIntake(seedPlan(), b2).plan.profile;
if (p2.bodyFatPct !== 18.5) fails.push(`% de grasa al perfil: ${p2.bodyFatPct}`);
if (!/Grasa corporal informada: 18\.5 %/.test(p2.notes) || !/Hambre \/ antojos: Noche, Dulce/.test(p2.notes) || !/Sueño \/ estrés: Regular/.test(p2.notes)) fails.push(`Campos nuevos a las notas: ${p2.notes}`);
if (!stepErrors({ ...full, grasa: '80' }, 0).grasa || stepErrors({ ...full, grasa: '' }, 0).grasa) fails.push('Validación del % de grasa (opcional, 3 a 60)');

// 3 · Validación por paso.
if (!stepErrors(emptyIntake(), 0).nombre || !stepErrors({ ...full, peso: '12' }, 0).peso || Object.keys(stepErrors(full, 0)).length) fails.push('Validación del paso 1');
if (Object.keys(stepErrors(full, 1)).length || !stepErrors({ ...full, dias: '9' }, 1).dias) fails.push('Validación del paso 2');

// 4 · Volcado al plan del alumno.
const { plan, changes } = applyIntake(seedPlan(), full);
const pr = plan.profile, an = plan.anamnesis!;
eq([pr.name, pr.sex, pr.age, pr.weightKg, pr.heightCm, pr.phone, pr.city], ['Ana Gómez', 'F', 29, 58.5, 163, '5493815551234', 'San Miguel de Tucumán'], 'plan · perfil');
eq([pr.sport, pr.trainingDaysPerWeek, pr.sessionMinutes, pr.trainingTime, pr.activityFactor, pr.phase], ['hyrox', 4, 75, '07:00', 1.3, 'recomp'], 'plan · entreno');
eq([...allergiesOf(plan)].sort(), ['gluten', 'lowcarb', 'nuts'], 'plan · alergias + protocolo');
eq([an.wakeTime, an.bedTime, an.mealTimesAuto, an.mealTimes.breakfast, an.mealTimes.lunch, an.mealTimes.peri, an.mealTimes.dinner, an.noMidMorning], ['06:15', '23:00', false, '08:30', '13:00', '17:30', '21:00', []], 'plan · horarios');
eq([an.aversions, an.budget, an.cooking, an.goal], ['Hígado', 'low', 'batch', 'cut'], 'plan · gustos y estilo de vida');
if (!/Levotiroxina/.test(pr.notes) || !/Tendinitis/.test(pr.notes)) fails.push('Lo clínico va a las notas internas del perfil');
if (changes.length < 10) fails.push(`Resumen de cambios corto (${changes.length})`);
const sample = applyIntake(seedPlan(), parseFicha(SAMPLE)!.data).plan;
eq([sample.profile.sport, sample.anamnesis!.noMidMorning, allergiesOf(sample), sample.profile.activityFactor], ['crossfit', ['on', 'off'], ['lactose'], 1.45], 'ejemplo · deporte, sin colación, lactosa y NEAT');
// Reimportar una ficha nueva reemplaza el bloque anterior de notas (no lo duplica).
const twice = applyIntake(applyIntake(seedPlan(), full).plan, full).plan;
if ((twice.profile.notes.match(/\[Ficha de ingreso\]/g) ?? []).length !== 1) fails.push('Reimportar duplica las notas de la ficha');

if (fails.length) {
  console.error(fails.join('\n'));
  console.error(`\n✗ ${fails.length} problemas en la ficha de ingreso`);
  process.exit(1);
}
console.log('✓ Ficha de ingreso: texto plano sin emojis con bloques delimitados, lectura del ejemplo y del formato de WhatsApp, ida y vuelta, validación por paso y volcado al perfil / anamnesis / horarios / protocolo');
