/**
 * REEL "FELIZ 2027" (borrador, mudo: la música se agrega en Instagram) · 1080×1920, 30 fps, 13.5 s.
 * Sale entero del clip reservado `gea-suite-bano-jacuzzi-sillon-paneo.mp4` (sillón tántrico, Jacuzzi blanco con
 * plantas y toalla GEA, bacha con espejo), con el grading hot de los clips en movimiento (ESC).
 */
const L = (from: number, ...t: (string | [string, number])[]) =>
  t.map((x, i) => (typeof x === 'string' ? { t: x, at: from + 6 + i * 9 } : { t: x[0], size: x[1], at: from + 6 + i * 9 + (i > 1 ? 6 : 0) }));

export const FELIZ_2027 = {
  duration: 405,
  cierre: 294,
  tomas: [
    // sillón abajo en el cuadro: el texto de este tramo va arriba, sobre la pared lisa
    { from: 0, to: 90, clip: 'hot-v-f27-sillon.mp4', rate: 1, trim: 0, z: [1.12, 1.24], origin: '40% 100%' },
    { from: 90, to: 186, clip: 'hot-v-f27-jacuzzi.mp4', rate: 1, trim: 0, z: [1.04, 1.14], origin: '55% 35%' },
    { from: 186, to: 294, clip: 'hot-v-f27-bacha.mp4', rate: 1, trim: 0, z: [1.06, 1.16], origin: '45% 40%' },
  ],
  frases: [
    { from: 0, to: 89, size: 120, place: 'arriba', sub: 'Gracias por elegirnos todo el 2026.', lines: L(0, 'Feliz año', '**nuevo.**') },
    { from: 90, to: 185, size: 68, lines: L(90, 'Para este 2027,', 'les deseamos', '**salud, prosperidad**', '**y amor…**') },
    { from: 186, to: 293, size: 76, lines: L(186, 'Pero sobre todo,', 'mucho mucho', ['**S×XO.**', 210]) },
  ],
} as const;
