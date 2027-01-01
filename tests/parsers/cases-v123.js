/* ============================================================
   CASOS · v123: catálogo de tips establecidos del Builder (src/coach/tips-catalogo.js, JPTC).
   Al importar o elegir un ejercicio de un bloque CrossFit / híbrido se adjunta su tip (EJECUCIÓN · CUIDADO) del catálogo, sin IA ni regenerar:
   «A2 · …» para el 2.º ejercicio de un bloque de varios, sin prefijo en un bloque de uno. Lo que escribió el coach manda. Musculación sin cambios.
   Los textos son de ejemplo, sin datos de nadie.
   ============================================================ */
(function(){
  var A = 'Builder · tips establecidos por ejercicio (v123)';
  window.JP_V123_CF = "=== DÍA 1: Prueba ===\n[WARM-UP] Warm up\n2 rondas:\n2 min Bike\n10 Air squats\n\n[SKILL / STRENGTH] Cleans\n3 sets:\n1 Power clean + 1 Hang squat clean @ 70%\nRest 1:30\n[COACHING TIPS]\nMantené la misma técnica con menos carga.\n\n[WOD / METCON] Metcon\n3 rounds:\n15 Box jumps\n20 Wall balls @ 9/6 kg\n20 Movimiento inventado\n[COACHING TIPS]\nA1 · EJECUCIÓN: Texto propio del coach.";
  window.JP_V123_BB = "=== DÍA 1: Pierna ===\n[FUERZA] Sentadilla\nSentadilla con barra\n4x6 | RPE 8\nRest 150s\n\n[HIPERTROFIA] Glúteo\nHip thrust con barra\n3x10 | RPE 8\nRest 90s";
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'tc123', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v123.tc.01', 'catalogo', { box: 'cf.box_jump', wall: 'cf.wall_ball', clean: 'kb.olim_clean', pm: 'kb.pmuerto', bici: 'cf.bike', nada: null, cortos: true, sinEmojis: true, partes: 'Power clean|Hang squat clean' },
      'El catálogo resuelve cada movimiento por su nombre (plural, español o inglés, con cantidad y carga) a un tip con EJECUCIÓN y CUIDADO cortos, sin emojis; un movimiento desconocido no recibe nada inventado; «1 Power clean + 1 Hang squat clean» se lee como sus dos movimientos'),
    c('v123.tc.02', 'importa', { ok: true, warm: 'A1 · EJECUCIÓN|A1 · CUIDADO|A2 · EJECUCIÓN|A2 · CUIDADO', clean: 'Mantené la misma técnica con menos carga.|EJECUCIÓN|CUIDADO', coachManda: true, sinInventar: true, alumno: true, nadaMas: true },
      'Importar un día CrossFit adjunta a cada ejercicio su tip establecido: «A<k> · …» en bloques de varios, sin prefijo en el de uno; la pauta del texto queda primera, una línea del coach para su ejercicio manda y un movimiento sin catálogo queda sin tip; la app del alumno lo muestra en el foquito de ese renglón'),
    c('v123.tc.03', 'cambia', { cambia: true, reemplaza: true, manual: true, igualSinCambio: true, llamaAlEditar: true },
      'Al cambiar un ejercicio en el Builder se reemplazan solo las líneas automáticas del que estaba; las que editó el coach quedan; sin cambios en los renglones no se toca nada; el textarea de renglones avisa al catálogo'),
    c('v123.tc.04', 'musculacion', { hiperIgual: true, fuerzaIgual: true, sinEstructuraIgual: true },
      'Musculación (Hipertrofia, Fuerza, Recomposición) y los bloques sin notación CrossFit quedan exactamente iguales: el catálogo no agrega tips')
  ]);
})();
