/* ============================================================
   CASOS · v39: RPE objetivo del día, íconos HUD en lugar de emojis, pautas del bloque una vez, timer en pantalla grande y textos de duración.
   Adaptador v30 (runner.html), casos nuevos: rpeObjetivo, iconosHud, pautasDelBloque, timerGrande, duracionCompacta.
   (El biset táctico y el indicador unilateral se verifican en vista.biset.01 y v34.lim.01, actualizados.)
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v39.rpe.01', area: 'Cabecera · RPE objetivo', fn: 'v30', input: { caso: 'rpeObjetivo' },
    expect: { s1DelDia: true, s1Rango: true, progresaSinOndular: true, onduladoUsaElDia: true, eliteSinSaltos: true, explicito910: true, sinRirVacio: true }, modo: 'subset',
    nota: 'RPE OBJETIVO = lo que pauta el día (RPE = 10 − RIR de sus ejercicios en la semana activa), no el texto general de la semana: con un mesociclo que dice «RPE 9-10» en S1 y el día en RIR 1-2, la S1 muestra 8-9. Sin texto propio por semana se suma la progresión del mesociclo (S2 +1, S3 +2, descarga −1); con texto por semana (ondulado) manda el del día. 9-10 solo cuando el día lo pauta (RIR 0-1)' },
  { id: 'v39.ico.01', area: 'HUD · íconos', fn: 'v30', input: { caso: 'iconosHud' },
    expect: { reloj: true, fuego: true, pausa: true, voz: true, sinEmojis: true, videoIntacto: true, chipVozReal: true }, modo: 'subset',
    nota: 'Los emojis sueltos (⏱ de los tiempos estimados, 🔥 de ACTIVACIÓN, ⏸ de pausa, 🗣 de la voz, también en el chip VOZ: ON del HUD TIMER) pasan a íconos de línea SVG; el texto no cambia y la flecha ▶ de las miniaturas de video no se toca' },
  { id: 'v39.pau.01', area: 'Pautas · lo del bloque una vez', fn: 'v30', input: { caso: 'pautasDelBloque' },
    expect: { objetivoArriba: true, rpeUnaVez: true, sinCoachingRepetido: true, rotuloEnUnaLinea: true, idempotente: true }, modo: 'subset',
    nota: 'En un triset con el mismo RPE en A1, A2 y A3, «RPE 10 · al máximo» aparece una sola vez arriba («en las 3 estaciones»), junto al «Objetivo del bloque» (que ya no cuelga del A1 ni se repite); sin el rótulo «Coaching» repetido en cada estación y con el rótulo del bloque en una línea' },
  { id: 'v39.tim.01', area: 'Timer · pantalla grande', fn: 'v30', input: { caso: 'timerGrande' },
    expect: { barraDentroDelEscudo: true, rayoSutil: true, botonNaranja: true, aire: true }, modo: 'subset',
    nota: 'Timer en pantalla grande: la barra de progreso queda dentro del ancho del escudo y centrada, el rayo interior apenas se insinúa detrás del reloj (el contorno sigue dorado), más aire antes de los botones y el principal (EMPEZAR / PAUSAR) en el naranja de la app' },
  { id: 'v39.dur.01', area: 'Versión · tiempos estimados', fn: 'v30', input: { caso: 'duracionCompacta' },
    expect: { estimadaCorta: true, igualCorta: true, sinEmojiEnElHtml: true }, modo: 'subset',
    nota: 'Las líneas debajo de ESTÁNDAR / EXTENDIDA se acortan (menos scroll antes del primer bloque) sin perder lo que explican: tiempos estimados según energía, recuperación, nivel y ritmo; y «las dos versiones son iguales» cuando no hay complementarios' }
]);
