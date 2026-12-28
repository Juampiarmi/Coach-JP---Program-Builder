/**
 * REEL "ESCAPADA" (borrador, mudo: la música se agrega en Instagram) · 1080×1920, 30 fps, 12.4 s.
 * Clips reales de diciembre con el grading hot cuadro por cuadro (`hot-v-puerta7`, `hot-v-bordado`,
 * `hot-v-jacuzzi-cemento`, `hot-v-leds` en `scripts/grading-hot.py`). Lo que sobra de los clips está catalogado en
 * ../borradores-video-escapada/CLIPS-RESERVADOS.md para el próximo video.
 */
const L = (from: number, ...t: string[]) => t.map((x, i) => ({ t: x, at: from + 4 + i * 6 }));

export const ESCAPADA = {
  duration: 373,
  cierre: 303,
  tomas: [
    { from: 0, to: 102, clip: 'hot-v-puerta7.mp4', z: [1.02, 1.1], origin: '55% 45%' },
    { from: 102, to: 162, clip: 'hot-v-bordado.mp4', z: [1.08, 1.14], origin: '35% 55%' },
    { from: 162, to: 234, clip: 'hot-v-jacuzzi-cemento.mp4', z: [1.12, 1.18], origin: '55% 0%' },
    { from: 234, to: 303, clip: 'hot-v-leds.mp4', z: [1.04, 1.1], origin: '45% 50%' },
  ],
  frases: [
    { from: 0, to: 47, size: 76, lines: L(0, 'La mejor escapada', '**está a minutos**', '**del centro.**') },
    { from: 48, to: 101, size: 76, lines: L(48, 'Ingreso privado', 'y discreto.', '**Nadie se entera.**') },
    { from: 102, to: 161, size: 76, lines: L(102, 'Las sábanas', '**no van a durar**', '**así de lisas.**') },
    { from: 162, to: 233, size: 70, lines: L(162, 'Jacuzzi y aire', 'acondicionado.', '**Elegí cuál prender.**') },
    { from: 234, to: 302, size: 72, lines: L(234, 'Room service 24 hs,', 'todos los días.', '**Sin vestirte.**') },
  ],
} as const;
