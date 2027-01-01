import type { HotHistoria } from './modoHot';

/**
 * FIN DE AÑO (borradores) · 4 historias, lunes 28 a jueves 31 de diciembre, solo con el lote nuevo de fotos reales
 * (grading hot: `public/fondos/hot-cama-listones`, `hot-jacuzzi-cemento`, `hot-mesa-leds`, `hot-jacuzzi-espejo`).
 * Datos reales: abierto 24 h sin reserva, turnos desde 2 h, motos sin cargo. Horario especial del 31: abierto hasta
 * las 19:00 · madrugada del 1 de 03:30 a 10:00 · el 1 de enero vuelve a las 17:00 con 24 h.
 */
export const FIN_HISTORIAS: Record<string, HotHistoria> = {
  // Lunes 28 · arranque de la última semana (informativa + gancho). Aire para sticker sobre la cama.
  'FinDeAno-1': {
    foto: { src: 'hot-cama-listones.jpg', position: '50% 50%', zoom: 1.25, origin: '50% 0%' },
    kicker: 'Última semana del año',
    title: 'La última semana\n**también es 24 hs.**',
    body: 'Sin reserva. Turnos desde 2 horas y motos sin cargo.',
    open: 'arriba',
  },
  // Martes 29 · hot, para mandar por DM.
  'FinDeAno-2': {
    foto: { src: 'hot-jacuzzi-cemento.jpg', position: '50% 60%', zoom: 1.08, origin: '50% 70%' },
    kicker: 'Para mandar por DM',
    title: 'Te debo\n**un Jacuzzi.**',
    body: 'Cobrátelo antes de que termine el año.',
  },
  // Miércoles 30 · room service / previa: última noche de 24 h antes del horario especial.
  'FinDeAno-3': {
    foto: { src: 'hot-mesa-leds.jpg', position: '50% 60%', zoom: 1.05, origin: '55% 60%' },
    place: 'abajo',
    kicker: 'Previa de fin de año',
    title: 'Hoy todavía\n**las 24 horas.**',
    body: 'Mañana cerramos a las 19. Esta noche, algo frío a la suite.',
  },
  // Jueves 31 · cerrar el año + horario especial.
  'FinDeAno-4': {
    foto: { src: 'hot-jacuzzi-espejo.jpg', position: '62% 60%', zoom: 1.2, origin: '64% 0%' },
    kicker: 'Último día del año',
    title: 'Cerrá el año\n**como se debe.**',
    horarios: [
      { label: 'Hoy', value: 'Hasta las **19:00**' },
      { label: 'Madrugada del 1', value: '**03:30** a **10:00**' },
      { label: '1 de enero', value: 'Desde las **17:00**, 24 hs' },
    ],
    firma: 'GEA Suites · Feliz 2027',
  },
};
export const FIN_HISTORIA_IDS = Object.keys(FIN_HISTORIAS);
