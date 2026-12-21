/**
 * AVISO · Corte de tránsito por obras de la SAT (Reel/Story 1080×1920)
 * `tts` = texto exacto de guion/aviso-corte-sat.txt · `show` = lectura en pantalla.
 */
export const SUBTITULOS_SAT = [
  { tts: 'Hola, queremos avisarte que', show: 'Hola, queremos avisarte que' },
  { tts: 'por obras de la SAT en la zona,', show: 'por obras de la SAT en la zona,' },
  { tts: 'el acceso habitual al hotel', show: 'el acceso habitual al hotel' },
  { tts: 'va a estar interrumpido temporalmente.', show: 'va a estar interrumpido temporalmente.' },
  { tts: 'Pero quedate tranquilo:', show: 'Pero quedate tranquilo:' },
  { tts: 'Hotel Gea sigue abierto', show: 'Hotel GEA sigue abierto' },
  { tts: 'y funcionando con total normalidad,', show: 'y funcionando con total normalidad,' },
  { tts: 'las veinticuatro horas.', show: 'las 24 horas.' },
  { tts: 'Mirá el mapa para llegar fácil', show: 'Mirá el mapa para llegar fácil' },
  { tts: 'por el camino alternativo...', show: 'por el camino alternativo…' },
  { tts: 'Te esperamos como siempre,', show: 'Te esperamos como siempre,' },
  { tts: 'con privacidad total.', show: 'con privacidad total.' },
];

/** Anclas de la coreografía (palabra del guion donde arranca cada bloque). */
export const BLOQUES_SAT = {
  corte: 'por obras',
  abierto: 'Pero quedate',
  ruta: 'Mirá el mapa',
  cierre: 'Te esperamos',
} as const;
