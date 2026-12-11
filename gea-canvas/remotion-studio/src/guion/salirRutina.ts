/**
 * SALIR DE LA RUTINA SIN ORGANIZAR NADA · Reel comercial 1080×1920
 * `tts` = texto exacto de guion/salir-rutina.txt (fonético para Ceci) · `show` = lectura en pantalla.
 */
export const SUBTITULOS_RUTINA = [
  { tts: '¿Ganas de salir de la rutina', show: '¿Ganas de salir de la rutina' },
  { tts: 'sin organizar nada?', show: 'sin organizar nada?' },
  { tts: 'Venís directo,', show: 'Venís directo,' },
  { tts: 'entrás con total discreción', show: 'entrás con total discreción' },
  { tts: 'y te olvidás del ruido de afuera.', show: 'y te olvidás del ruido de afuera.' },
  { tts: 'Suites amplias, luces bajas,', show: 'Suites amplias, luces bajas,' },
  { tts: 'sillón y yacusi', show: 'sillón y jacuzzi' },
  { tts: 'listos para disfrutar sin apuro.', show: 'listos para disfrutar sin apuro.' },
  { tts: 'Confort impecable', show: 'Confort impecable' },
  { tts: 'y cada detalle cuidado en todo momento.', show: 'y cada detalle cuidado en todo momento.' },
  { tts: 'Y room service las veinticuatro horas,', show: 'Y room service las 24 horas,' },
  { tts: 'con algo bien frío para brindar', show: 'con algo bien frío para brindar' },
  { tts: 'cuando ustedes quieran.', show: 'cuando ustedes quieran.' },
  { tts: 'Abierto las veinticuatro horas,', show: 'Abierto las 24 horas,' },
  { tts: 'todo el año.', show: 'todo el año.' },
  { tts: 'Te esperamos en Hotel Gea.', show: 'Te esperamos en Hotel GEA.' },
];

/** Anclas de escena: palabra del guion donde corta cada bloque. */
export const ESCENAS_RUTINA = {
  ingreso: 'Venís',
  suite: 'Suites',
  confort: 'Confort',
  roomService: 'Y room',
  cierre: 'Abierto',
  logo: 'Te esperamos',
} as const;

/** Sticker de cada escena (líneas cortas: Syncopate es ancha y el mínimo es 32 px). */
export const STICKERS_RUTINA: { lines: string[]; from: keyof typeof ESCENAS_RUTINA | null; to: keyof typeof ESCENAS_RUTINA }[] = [
  { lines: ['¿PLAN PARA', 'ESTA NOCHE?'], from: null, to: 'ingreso' },
  { lines: ['SIN RESERVAS', 'INGRESO DISCRETO'], from: 'ingreso', to: 'suite' },
  { lines: ['JACUZZI · SILLÓN', 'CLIMA PERFECTO'], from: 'suite', to: 'confort' },
  { lines: ['CONFORT EN', 'CADA DETALLE'], from: 'confort', to: 'roomService' },
  { lines: ['ROOM SERVICE', '24 HS'], from: 'roomService', to: 'cierre' },
];

export const PILDORA_RUTINA = [
  { text: 'Abierto 24 hs', anchor: 'Abierto' },
  { text: '365 días', anchor: 'todo el año' },
  { text: 'Privacidad total', anchor: 'Te esperamos' },
] as const;
