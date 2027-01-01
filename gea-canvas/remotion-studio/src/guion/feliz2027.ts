/**
 * REEL "FELIZ 2027" (borrador, mudo: la música se agrega en Instagram) · 1080×1920, 30 fps, 17.2 s (v2: ~0.9 s más de aire por tramo; los clips van a 0.87–0.93× para cubrirlo).
 * Sale entero del clip reservado `gea-suite-bano-jacuzzi-sillon-paneo.mp4` (sillón tántrico, Jacuzzi blanco con
 * plantas y toalla GEA, bacha con espejo), con el grading hot de los clips en movimiento (ESC).
 */
const L = (from: number, ...t: (string | [string, number])[]) =>
  t.map((x, i) => (typeof x === 'string' ? { t: x, at: from + 6 + i * 9 } : { t: x[0], size: x[1], at: from + 6 + i * 9 + (i > 1 ? 6 : 0) }));

export const FELIZ_2027 = {
  duration: 516,
  cierre: 378,
  tomas: [
    // sillón abajo en el cuadro: el texto de este tramo va arriba, sobre la pared lisa
    { from: 0, to: 117, clip: 'hot-v-f27-sillon-lento.mp4', rate: 0.97, trim: 0, z: [1.1, 1.2], origin: '25% 100%' },
    { from: 117, to: 240, clip: 'hot-v-f27-jacuzzi.mp4', rate: 0.93, trim: 0, z: [1.04, 1.16], origin: '55% 35%' },
    { from: 240, to: 378, clip: 'hot-v-f27-bacha.mp4', rate: 0.87, trim: 0, z: [1.06, 1.18], origin: '45% 40%' },
  ],
  frases: [
    { from: 0, to: 116, size: 120, place: 'arriba', sub: 'Gracias por elegirnos todo el 2026.', lines: L(0, 'Feliz año', '**nuevo.**') },
    { from: 117, to: 239, size: 68, lines: L(117, 'Para este 2027,', 'les deseamos', '**salud, prosperidad**', '**y amor…**') },
    { from: 240, to: 377, size: 76, lines: L(240, 'Pero sobre todo,', 'mucho mucho', ['**S×XO.**', 210]) },
  ],
} as const;
