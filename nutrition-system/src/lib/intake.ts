import { CRAVINGS_RE } from './planBank';
import { normalizePhone } from './coachContact';
import { sanitizeAnamnesis } from './anamnesisPro';
import { sessionKcalFor, SPORTS } from './precalc';
import type { AthletePlan, Budget, CookingLevel, DayMode, Phase, Sport } from './types';

/**
 * FICHA DE INGRESO (formulario público /ingreso → WhatsApp → Builder).
 * El alumno completa un wizard de 5 pasos en el celular; la ficha viaja como texto plano con bloques delimitados
 * («--- FICHA DE INGRESO NUTRIRCE & COACH JP --- … --- FIN FICHA ---») y el Builder la lee y la vuelca al perfil,
 * la anamnesis y los horarios del alumno en un clic. Este módulo es la única fuente del formato (ida y vuelta).
 */
export interface IntakeData {
  // Paso 1 · datos personales y antropometría
  nombre: string;
  sexo: '' | 'Femenino' | 'Masculino';
  edad: string;
  peso: string;
  altura: string;
  /** % de grasa corporal (opcional, si lo conoce por bioimpedancia, pliegues, DEXA…). */
  grasa: string;
  whatsapp: string;
  ciudad: string;
  email: string;
  // Paso 2 · objetivo y deporte
  objetivo: string;
  deportes: string[];
  deporteOtro: string;
  dias: string;
  duracion: string;
  horario: string;
  neat: string;
  lesiones: string;
  // Paso 3 · protocolo, alergias y salud digestiva
  enfoque: string;
  alergias: string[];
  medicacion: string;
  suplementos: string;
  digestivo: string;
  // Paso 4 · cronobiología y horarios
  despertar: string;
  dormir: string;
  colacion: '' | 'Sí' | 'No';
  comidas: string;
  desayuno: string;
  almuerzo: string;
  merienda: string;
  cena: string;
  agua: string;
  infusiones: string[];
  /** Momentos de más hambre / antojos (opcional, varios). */
  antojos: string[];
  /** Calidad de sueño / estrés (opcional). */
  sueno: '' | 'Bueno' | 'Regular' | 'Malo';
  // Paso 5 · gustos, rechazos y estilo de vida
  favProteinas: string;
  favCarbos: string;
  favFrutas: string;
  favGrasas: string;
  noCome: string;
  cocina: string;
  presupuesto: string;
  salidas: string;
  notas: string;
}

export const OBJETIVOS = ['Pérdida de grasa', 'Recomposición corporal', 'Ganancia muscular / Volumen', 'Rendimiento deportivo', 'Salud y energía'] as const;
export const DISCIPLINAS = ['CrossFit', 'HYROX', 'Musculación / Gimnasio', 'Running', 'Ciclismo / MTB', 'Rugby', 'Pádel', 'Fútbol', 'Artes marciales', 'Natación', 'Sedentario / Caminatas'] as const;
export const NEAT = ['Escritorio', 'Moderado', 'Físico activo'] as const;
export const ENFOQUES = ['Estándar / Balanceado', 'Low Carb', 'Keto', 'Vegetariano', 'Ayuno intermitente'] as const;
export const ALERGIAS = ['TACC / Celíaco', 'Lactosa', 'APLV', 'Huevo', 'Frutos secos', 'Maní', 'Soja', 'Pescado / Mariscos'] as const;
export const INFUSIONES = ['Mate', 'Café', 'Té'] as const;
export const ANTOJOS = ['Mañana', 'Tarde', 'Noche', 'Dulce', 'Salado', 'No tengo'] as const;
export const SUENO = ['Bueno', 'Regular', 'Malo'] as const;
export const COCINA = ['Cocino a diario', 'Meal prep (cocino para varios días)', 'Casi no cocino'] as const;
export const PRESUPUESTO = ['Estándar', 'Económico'] as const;

export const emptyIntake = (): IntakeData => ({
  nombre: '', sexo: '', edad: '', peso: '', altura: '', grasa: '', whatsapp: '', ciudad: '', email: '',
  objetivo: '', deportes: [], deporteOtro: '', dias: '', duracion: '', horario: '', neat: '', lesiones: '',
  enfoque: '', alergias: [], medicacion: '', suplementos: '', digestivo: '',
  despertar: '', dormir: '', colacion: '', comidas: '', desayuno: '', almuerzo: '', merienda: '', cena: '', agua: '', infusiones: [], antojos: [], sueno: '',
  favProteinas: '', favCarbos: '', favFrutas: '', favGrasas: '', noCome: '', cocina: '', presupuesto: '', salidas: '', notas: '',
});

/** Campos obligatorios de cada paso (1 a 5): lo mínimo para armar el plan. */
export const STEP_REQUIRED: (keyof IntakeData)[][] = [
  ['nombre', 'sexo', 'edad', 'peso', 'altura', 'whatsapp'],
  ['objetivo', 'deportes', 'dias', 'duracion', 'horario', 'neat'],
  ['enfoque'],
  ['despertar', 'dormir', 'colacion', 'desayuno', 'almuerzo', 'cena'],
  [],
];

const num = (s: string) => {
  const n = parseFloat(String(s).replace(',', '.').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : NaN;
};
const hhmm = (s: string) => {
  const m = /(\d{1,2})[:.hH]?(\d{2})?/.exec(String(s || '').trim());
  if (!m) return '';
  const h = Math.min(23, +m[1]);
  const mi = Math.min(59, +(m[2] ?? 0));
  return `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
};

/** Errores de validación del paso `i` (0-4): campo → mensaje. */
export function stepErrors(d: IntakeData, i: number): Partial<Record<keyof IntakeData, string>> {
  const e: Partial<Record<keyof IntakeData, string>> = {};
  for (const k of STEP_REQUIRED[i]) {
    const v = d[k];
    if (Array.isArray(v) ? !v.length && !(k === 'deportes' && d.deporteOtro.trim()) : !String(v).trim()) e[k] = 'Completá este dato';
  }
  if (i === 0) {
    if (d.edad && !(num(d.edad) >= 12 && num(d.edad) <= 90)) e.edad = 'Edad entre 12 y 90 años';
    if (d.peso && !(num(d.peso) >= 30 && num(d.peso) <= 250)) e.peso = 'Peso en kg (30 a 250)';
    if (d.altura && !(num(d.altura) >= 120 && num(d.altura) <= 230)) e.altura = 'Altura en cm (120 a 230)';
    if (d.grasa.trim() && !(num(d.grasa) >= 3 && num(d.grasa) <= 60)) e.grasa = 'Entre 3 y 60 %';
    if (d.whatsapp && d.whatsapp.replace(/\D/g, '').length < 8) e.whatsapp = 'Número con código de área';
    if (d.email && !/^\S+@\S+\.\S+$/.test(d.email)) e.email = 'Email no válido';
  }
  if (i === 1 && d.dias && !(num(d.dias) >= 1 && num(d.dias) <= 7)) e.dias = 'Entre 1 y 7 días';
  return e;
}

const clean = (s: string) => String(s ?? '').replace(/[\r\n|]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
/** Texto libre: además de lo anterior, comas repetidas o sueltas al final («pollo,, carne ,») quedan prolijas. No toca decimales («2,5»). */
export const cleanText = (s: string) =>
  clean(s)
    .replace(/\s*,(?:\s*,)+/g, ',')
    .replace(/\s+,/g, ',')
    .replace(/,(?=[^\s\d])/g, ', ')
    .replace(/^[\s,;.]+|[\s,;]+$/g, '');
const orNone = (s: string) => cleanText(s) || 'Ninguna';

/** Deportes elegidos + «otro» escrito a mano («CrossFit + Musculación»). */
export const disciplinaText = (d: IntakeData) => [...d.deportes, ...(cleanText(d.deporteOtro) ? [cleanText(d.deporteOtro)] : [])].join(' + ');
export const favoritosText = (d: IntakeData) => [d.favProteinas, d.favCarbos, d.favFrutas, d.favGrasas].map(cleanText).filter(Boolean).join(', ');

export const FICHA_START = '--- FICHA DE INGRESO NUTRIRCE & COACH JP ---';
export const FICHA_END = '--- FIN FICHA ---';

/** Texto plano de la ficha para WhatsApp (bloques delimitados, una línea «Clave: valor» por dato). */
export function fichaText(d: IntakeData): string {
  const L: string[] = [FICHA_START, '[DATOS]'];
  const add = (k: string, v: string) => L.push(`${k}: ${clean(v)}`);
  add('Nombre', d.nombre);
  add('Sexo', d.sexo);
  add('Edad', d.edad);
  add('Peso', `${clean(d.peso).replace(/\s*kg$/i, '')} kg`);
  add('Altura', `${clean(d.altura).replace(/\s*cm$/i, '')} cm`);
  if (clean(d.grasa)) add('Grasa_%', `${clean(d.grasa).replace(/\s*%$/, '')} %`);
  add('WhatsApp', d.whatsapp);
  if (cleanText(d.ciudad)) add('Ciudad', cleanText(d.ciudad));
  if (clean(d.email)) add('Email', d.email);
  add('Objetivo', d.objetivo);
  L.push('[DEPORTE]');
  add('Disciplina', disciplinaText(d));
  add('Dias/semana', d.dias);
  add('Duracion', `${clean(d.duracion).replace(/\s*min$/i, '')} min`);
  add('Horario_entreno', hhmm(d.horario) || d.horario);
  add('NEAT', d.neat);
  add('Lesiones', orNone(d.lesiones));
  L.push('[PROTOCOLO]');
  add('Enfoque', d.enfoque);
  add('Alergias', d.alergias.length ? d.alergias.join(', ') : 'Ninguna');
  add('Medicacion', orNone(d.medicacion));
  add('Suplementos', orNone(d.suplementos));
  if (cleanText(d.digestivo)) add('Digestivo', cleanText(d.digestivo));
  L.push('[HORARIOS]');
  add('Despertar', hhmm(d.despertar));
  add('Dormir', hhmm(d.dormir));
  add('Colacion_media_manana', d.colacion);
  if (clean(d.comidas)) add('Comidas_dia', d.comidas);
  if (d.antojos.length) add('Antojos', d.antojos.join(', '));
  if (d.sueno) add('Sueno', d.sueno);
  L.push(`Desayuno: ${hhmm(d.desayuno)} | Almuerzo: ${hhmm(d.almuerzo)} | Merienda: ${hhmm(d.merienda)} | Cena: ${hhmm(d.cena)}`);
  add('Agua', `${clean(d.agua).replace(/\s*l(itros?)?$/i, '') || '-'} L`);
  if (d.infusiones.length) add('Infusiones', d.infusiones.join(', '));
  L.push('[PREFERENCIAS]');
  add('Favoritos', favoritosText(d) || '-');
  add('No_come', orNone(d.noCome));
  if (clean(d.cocina)) add('Cocina', d.cocina);
  if (clean(d.presupuesto)) add('Presupuesto', d.presupuesto);
  add('Salidas_semana', d.salidas || '0');
  add('Notas', cleanText(d.notas) || '-');
  L.push(FICHA_END);
  return L.join('\n');
}

/** Link de WhatsApp con la ficha (al número del coach si viene; si no, el alumno elige el contacto). */
export const fichaWaLink = (d: IntakeData, coachWa: string) => `https://wa.me/${normalizePhone(coachWa)}?text=${encodeURIComponent(fichaText(d))}`;

// ---------------------------------------------------------------------------------------------------------
// LECTURA (Builder): tolera lo que hace WhatsApp con el texto (negritas *…*, espacios, saltos de línea \r\n).
// ---------------------------------------------------------------------------------------------------------
const keyOf = (k: string) =>
  k
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z/]+/g, '_')
    .replace(/^_+|_+$/g, '');

export interface ParsedFicha {
  data: IntakeData;
  /** Claves reconocidas (para avisar si faltó algo). */
  found: string[];
}

/** Lee la ficha pegada (texto completo del mensaje). null si no hay bloque de ficha. */
export function parseFicha(raw: string): ParsedFicha | null {
  // Negritas / tachado de WhatsApp (*…*, ~…~) e itálicas (_…_ al borde de una palabra, no en «Horario_entreno»).
  const text = String(raw || '').replace(/\r/g, '').replace(/[*~]/g, '').replace(/(^|\s)_(?=\S)|(?<=\S)_(?=\s|$)/gm, '$1');
  const a = text.search(/-{2,}\s*FICHA DE INGRESO/i);
  if (a < 0) return null;
  const b = text.slice(a).search(/-{2,}\s*FIN FICHA/i);
  const body = text.slice(a, b < 0 ? undefined : a + b);
  const kv: Record<string, string> = {};
  for (const line of body.split('\n')) {
    for (const part of line.split('|')) {
      const m = /^\s*([^:[\]]+?)\s*:\s*(.*?)\s*$/.exec(part);
      if (m) kv[keyOf(m[1])] = m[2];
    }
  }
  const g = (...ks: string[]) => {
    for (const k of ks) if (kv[k] !== undefined) return kv[k];
    return '';
  };
  const list = (s: string) => (/^(ninguna?|no|-)$/i.test(s.trim()) ? [] : s.split(/\s*[,;]\s*/).filter(Boolean));
  const none = (s: string) => (/^(ninguna?|no|-)$/i.test(s.trim()) ? '' : s);
  const d = emptyIntake();
  d.nombre = g('nombre');
  const sx = g('sexo');
  d.sexo = /^f/i.test(sx) ? 'Femenino' : /^m/i.test(sx) ? 'Masculino' : '';
  d.edad = g('edad').replace(/\D+$/, '');
  d.peso = String(num(g('peso')) || '');
  d.altura = String(num(g('altura')) || '');
  d.grasa = String(num(g('grasa', 'grasa_corporal')) || '');
  d.whatsapp = g('whatsapp');
  d.ciudad = g('ciudad', 'ciudad/pais');
  d.email = g('email');
  d.objetivo = g('objetivo');
  d.deportes = g('disciplina').split(/\s*\+\s*/).filter(Boolean);
  d.dias = g('dias/semana', 'dias', 'dias_semana').replace(/\D+/g, '');
  d.duracion = String(num(g('duracion')) || '');
  d.horario = hhmm(g('horario_entreno', 'horario'));
  d.neat = g('neat');
  d.lesiones = none(g('lesiones'));
  d.enfoque = g('enfoque');
  d.alergias = list(g('alergias'));
  d.medicacion = none(g('medicacion'));
  d.suplementos = none(g('suplementos'));
  d.digestivo = g('digestivo');
  d.despertar = hhmm(g('despertar'));
  d.dormir = hhmm(g('dormir'));
  const col = g('colacion_media_manana', 'colacion');
  d.colacion = /^s/i.test(col) ? 'Sí' : /^n/i.test(col) ? 'No' : '';
  d.comidas = g('comidas_dia');
  d.desayuno = hhmm(g('desayuno'));
  d.almuerzo = hhmm(g('almuerzo'));
  d.merienda = hhmm(g('merienda'));
  d.cena = hhmm(g('cena'));
  d.agua = String(num(g('agua')) || '');
  d.infusiones = list(g('infusiones'));
  d.antojos = list(g('antojos', 'hambre', 'hambre/antojos'));
  const sn = g('sueno', 'sueno/estres');
  d.sueno = /^b/i.test(sn) ? 'Bueno' : /^r/i.test(sn) ? 'Regular' : /^m/i.test(sn) ? 'Malo' : '';
  d.favProteinas = none(g('favoritos')).replace(/^-$/, '');
  d.noCome = none(g('no_come'));
  d.cocina = g('cocina');
  d.presupuesto = g('presupuesto');
  d.salidas = g('salidas_semana', 'salidas').replace(/[^\d]/g, '');
  d.notas = g('notas').replace(/^-$/, '');
  return { data: d, found: Object.keys(kv) };
}

// ---------------------------------------------------------------------------------------------------------
// VOLCADO AL PLAN (Builder): perfil, anamnesis, protocolo, alergias y horarios.
// ---------------------------------------------------------------------------------------------------------
const SPORT_MAP: [RegExp, Sport, string][] = [
  [/crossfit/i, 'crossfit', 'crossfit'],
  [/hyrox/i, 'hyrox', 'Hyrox'],
  [/musculaci|gimnas|pesas|fuerza/i, 'gym', 'bodybuilding'],
  [/running|correr|trail/i, 'running', 'running'],
  [/ciclis|mtb|bici/i, 'mtb', 'mtb'],
  [/rugby/i, 'team', 'rugby'],
  [/f[uú]tbol/i, 'team', 'football'],
  [/p[aá]del/i, 'team', 'padel'],
  [/hockey/i, 'team', 'hockey'],
  [/b[aá]squet/i, 'team', 'basketball'],
  [/artes marciales|boxeo|mma|jiu|judo|karate|taekwondo/i, 'team', 'mma'],
  [/nataci/i, 'mtb', 'Natación'],
  [/sedentari|camina/i, 'gym', 'Caminatas'],
];
const ALLERGY_MAP: [RegExp, string][] = [
  [/tacc|cel[ií]ac|gluten/i, 'gluten'],
  [/aplv|prote[ií]na de la leche|alergia a l[aá]cteos/i, 'dairy'],
  [/lactosa/i, 'lactose'],
  [/huevo/i, 'egg'],
  [/frutos secos|nueces|almendras/i, 'nuts'],
  [/man[ií]/i, 'nuts'],
  [/soja/i, 'legumes'],
  [/pescado|mariscos/i, 'shellfish'],
];
const GOAL_MAP: [RegExp, Phase, string][] = [
  [/p[eé]rdida|grasa|definici/i, 'recomp', 'cut'],
  [/recomposici/i, 'recomp', 'recomp'],
  [/ganancia|volumen|muscular/i, 'surplus', 'hypertrophy'],
  [/rendimiento/i, 'maintenance', 'peri'],
  [/salud|energ/i, 'maintenance', 'recomp'],
];
const NEAT_FACTOR: [RegExp, number][] = [
  [/escritorio|sedentari/i, 1.3],
  [/moderad/i, 1.45],
  [/f[ií]sico|activo/i, 1.6],
];

export interface IntakeChange {
  label: string;
  value: string;
}

/**
 * Vuelca la ficha en el plan del alumno (sin tocar las comidas: el plan se arma después con «Armar plan
 * completo» o «Nuevo plan / Asignar rápido», que ya respetan alergias, protocolo, horarios y la colación).
 */
export function applyIntake(plan: AthletePlan, d: IntakeData): { plan: AthletePlan; changes: IntakeChange[] } {
  const pr = { ...plan.profile };
  const an = sanitizeAnamnesis(plan.anamnesis);
  const ch: IntakeChange[] = [];
  const set = (label: string, value: string | number | undefined) => value !== undefined && value !== '' && ch.push({ label, value: String(value) });
  if (d.nombre.trim()) set('Nombre', (pr.name = d.nombre.trim()));
  if (d.sexo) set('Sexo', (pr.sex = d.sexo === 'Femenino' ? 'F' : 'M') === 'F' ? 'Femenino' : 'Masculino');
  const edad = num(d.edad), peso = num(d.peso), alt = num(d.altura);
  if (edad >= 12 && edad <= 90) set('Edad', (pr.age = Math.round(edad)));
  if (peso >= 30 && peso <= 250) set('Peso', `${(pr.weightKg = Math.round(peso * 10) / 10)} kg`);
  if (alt >= 120 && alt <= 230) set('Altura', `${(pr.heightCm = Math.round(alt))} cm`);
  const gr = num(d.grasa);
  if (gr >= 3 && gr <= 60) set('% de grasa', `${(pr.bodyFatPct = Math.round(gr * 10) / 10)} %`);
  if (d.whatsapp.trim()) set('WhatsApp', (pr.phone = normalizePhone(d.whatsapp) || d.whatsapp.trim()));
  if (d.email.trim()) pr.email = d.email.trim();
  if (d.ciudad.trim()) pr.city = d.ciudad.trim();
  const goal = GOAL_MAP.find(([re]) => re.test(d.objetivo));
  if (goal) {
    pr.phase = goal[1];
    an.goal = goal[2];
    set('Objetivo', d.objetivo);
  }
  // Antojos: «No tengo» los descarta; cualquier momento de hambre marcado o una nota como «tengo muchos antojos» los activa.
  const cr = d.antojos.includes('No tengo') ? false : d.antojos.length > 0 || CRAVINGS_RE.test(d.notas);
  if (cr || d.antojos.length) an.cravings = cr;
  if (cr) set('Antojos', 'colaciones proteicas y postre saludable');
  // Deporte principal: el primero reconocido; todos quedan en la anamnesis.
  const disc = [...d.deportes, d.deporteOtro].filter((x) => x && x.trim());
  const sports = disc.map((x) => SPORT_MAP.find(([re]) => re.test(x))).filter((x): x is [RegExp, Sport, string] => !!x);
  if (sports.length) {
    pr.sport = sports[0][1];
    pr.discipline = SPORTS.find((s) => s.id === pr.sport)?.discipline ?? pr.discipline;
    an.sports = [...new Set(sports.map((s) => s[2]))];
  }
  if (disc.length) set('Deporte', disc.join(' + '));
  const dias = num(d.dias), dur = num(d.duracion);
  if (dias >= 1 && dias <= 7) set('Días de entreno', (pr.trainingDaysPerWeek = Math.round(dias)));
  if (dur >= 15 && dur <= 300) set('Duración', `${(pr.sessionMinutes = Math.round(dur))} min`);
  const h = hhmm(d.horario);
  if (h) set('Horario de entreno', (pr.trainingTime = h));
  const sport = SPORTS.find((s) => s.id === pr.sport);
  if (sport) pr.sessionKcal = sessionKcalFor(sport, pr.weightKg, pr.sessionMinutes);
  const neat = NEAT_FACTOR.find(([re]) => re.test(d.neat));
  if (neat) set('Actividad diaria (NEAT)', `${d.neat} (×${(pr.activityFactor = neat[1])})`);
  // Protocolo + alergias reales (Maní → frutos secos / maní; Soja → legumbres, que incluye la soja).
  const tags = new Set<string>();
  for (const a of d.alergias) for (const [re, t] of ALLERGY_MAP) if (re.test(a)) tags.add(t);
  if (/keto/i.test(d.enfoque)) tags.add('keto');
  else if (/low/i.test(d.enfoque)) tags.add('lowcarb');
  if (/vegetarian/i.test(d.enfoque)) tags.add('veg');
  an.allergies = [...tags];
  an.fasting = /ayuno/i.test(d.enfoque) ? '16-8' : 'none';
  set('Enfoque', d.enfoque);
  set('Alergias / protocolo', an.allergies.length ? d.alergias.concat(/keto|low|vegetarian/i.test(d.enfoque) ? [d.enfoque] : []).join(', ') : 'Ninguna');
  // Cronobiología y horarios reales.
  if (hhmm(d.despertar)) an.wakeTime = hhmm(d.despertar);
  if (hhmm(d.dormir)) an.bedTime = hhmm(d.dormir);
  const times = { breakfast: hhmm(d.desayuno), lunch: hhmm(d.almuerzo), peri: hhmm(d.merienda), dinner: hhmm(d.cena) };
  if (times.breakfast || times.lunch || times.dinner) {
    an.mealTimesAuto = false;
    an.mealTimes = { ...an.mealTimes, ...Object.fromEntries(Object.entries(times).filter(([, v]) => v)) };
    set('Horarios', `Desayuno ${times.breakfast || '—'} · Almuerzo ${times.lunch || '—'} · Merienda ${times.peri || '—'} · Cena ${times.dinner || '—'}`);
  }
  if (d.colacion) {
    an.noMidMorning = d.colacion === 'No' ? (['on', 'off'] as DayMode[]) : [];
    set('Colación de media mañana', d.colacion);
  }
  // Gustos, rechazos y estilo de vida.
  const fav = favoritosText(d);
  if (fav) an.favorites = fav;
  if (d.noCome.trim()) set('No come', (an.aversions = d.noCome.trim()));
  if (/econ/i.test(d.presupuesto)) an.budget = 'low' as Budget;
  else if (/est/i.test(d.presupuesto)) an.budget = 'mid' as Budget;
  if (/prep|varios/i.test(d.cocina)) an.cooking = 'batch' as CookingLevel;
  else if (/diario|no cocino/i.test(d.cocina)) an.cooking = 'quick' as CookingLevel;
  if (d.cocina) an.noCook = /casi no cocino|no cocino/i.test(d.cocina);
  // Lo clínico y de hábitos va a las notas internas del perfil (no se muestra en la app del alumno).
  const notes = [
    d.lesiones.trim() && `Lesiones / condiciones: ${cleanText(d.lesiones)}`,
    d.medicacion.trim() && `Medicación: ${cleanText(d.medicacion)}`,
    d.suplementos.trim() && `Suplementos: ${cleanText(d.suplementos)}`,
    d.digestivo.trim() && `Digestivo: ${cleanText(d.digestivo)}`,
    num(d.grasa) > 0 && `Grasa corporal informada: ${clean(d.grasa).replace(/\s*%$/, '')} %`,
    d.antojos.length && `Hambre / antojos: ${d.antojos.join(', ')}`,
    d.sueno && `Sueño / estrés: ${d.sueno}`,
    d.agua.trim() && `Agua: ${clean(d.agua)} L/día`,
    d.infusiones.length && `Infusiones: ${d.infusiones.join(', ')}`,
    d.comidas.trim() && `Comidas cómodas por día: ${clean(d.comidas)}`,
    d.salidas.trim() && `Salidas / comidas afuera por semana: ${clean(d.salidas)}`,
    d.notas.trim() && `Nota del alumno: ${cleanText(d.notas)}`,
  ].filter(Boolean) as string[];
  if (notes.length) {
    const block = `[Ficha de ingreso]\n${notes.join('\n')}`;
    pr.notes = pr.notes?.includes('[Ficha de ingreso]') ? pr.notes.replace(/\[Ficha de ingreso\][\s\S]*$/, block) : [pr.notes, block].filter(Boolean).join('\n\n');
    set('Notas internas', `${notes.length} datos clínicos y de hábitos`);
  }
  return { plan: { ...plan, profile: pr, anamnesis: an, updatedAt: Date.now() }, changes: ch };
}
