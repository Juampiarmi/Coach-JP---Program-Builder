/**
 * REEL "ESCAPADA" (borrador, mudo: la música se agrega en Instagram) · 1080×1920, 30 fps, 19.6 s (v2: más respiro por plano, ~3.2–3.4 s cada uno).
 * Clips reales de diciembre con el grading hot cuadro por cuadro (`hot-v-puerta7`, `hot-v-bordado`,
 * `hot-v-jacuzzi-cemento`, `hot-v-leds` en `scripts/grading-hot.py`). Lo que sobra de los clips está catalogado en
 * ../borradores-video-escapada/CLIPS-RESERVADOS.md para el próximo video.
 */
const L = (from: number, ...t: string[]) => t.map((x, i) => ({ t: x, at: from + 6 + i * 9 }));

export const ESCAPADA = {
  duration: 588,
  cierre: 492,
  // La puerta 7 dura 4.97 s y cubre dos tramos (6.4 s): va un poco más lenta (`rate`) y el segundo arranca en `trim`.
  tomas: [
    { from: 0, to: 96, clip: 'hot-v-puerta7.mp4', rate: 0.75, trim: 0, z: [1.02, 1.12], origin: '55% 45%' },
    { from: 96, to: 192, clip: 'hot-v-puerta7.mp4', rate: 0.8, trim: 72, z: [1.04, 1.14], origin: '60% 50%' },
    { from: 192, to: 288, clip: 'hot-v-bordado.mp4', rate: 1, trim: 0, z: [1.06, 1.18], origin: '35% 55%' },
    { from: 288, to: 390, clip: 'hot-v-jacuzzi-cemento.mp4', rate: 1, trim: 0, z: [1.1, 1.2], origin: '55% 0%' },
    { from: 390, to: 492, clip: 'hot-v-leds.mp4', rate: 1, trim: 0, z: [1.03, 1.14], origin: '45% 50%' },
  ],
  frases: [
    { from: 0, to: 95, size: 76, lines: L(0, 'La mejor escapada', '**está a minutos**', '**del centro.**') },
    { from: 96, to: 191, size: 76, lines: L(96, 'Ingreso privado', 'y discreto.', '**Nadie se entera.**') },
    { from: 192, to: 287, size: 76, lines: L(192, 'Las sábanas', '**no van a durar**', '**así de lisas.**') },
    { from: 288, to: 389, size: 70, lines: L(288, 'Jacuzzi y aire', 'acondicionado.', '**Elegí cuál prender.**') },
    { from: 390, to: 491, size: 72, lines: L(390, 'Room service 24 hs,', 'todos los días.', '**Sin vestirte.**') },
  ],
} as const;
