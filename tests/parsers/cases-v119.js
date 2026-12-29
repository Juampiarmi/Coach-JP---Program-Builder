/* ============================================================
   CASOS · v119 (borrador micro-etiquetas): Tabla limpia fuera de Bodybuilding
   AMRAP doble, For Time 21-15-9 y un bloque por series, FICTICIOS. En Sports solo cambian los bloques sin series;
   en CrossFit, todos. Solo lee: no guarda nada ni toca planes, cargas, tipsDic ni memoria.
   ============================================================ */
(function(){
  window.JP_V119_TEXTOS = {
    amrapDoble: '=== DÍA 1: Prueba ===\n[SKILL / STRENGTH] Upper strength\nAMRAP 10 min:\n5 Barbell strict press + 10 Australian pull ups @ 70%\nRest 3:00\nAMRAP 10 min:\n4 Barbell push press + 8 Banded pull ups @ 70%',
    forTime: '=== DÍA 1: Prueba ===\n[WOD / METCON] Híbrido\nFor Time 21-15-9:\nThrusters @ 43/29 kg\nPull-ups\nRest 2:00',
    series: '=== DÍA 1: Pierna ===\n[FUERZA] Sentadilla\n4x8 Sentadilla trasera @ 70%\n3x10 Prensa a 45 grados',
    every: '=== DÍA 1: Prueba ===\n[SKILL / STRENGTH] Snatch\nEvery 90s x 5 sets:\n2 Snatch Balance + 1 Overhead Squat @ 60%'
  };
  function c(id, expect, nota){ return { id: id, area: 'Alumno · Tabla limpia fuera de Bodybuilding (v119)', fn: 'v109', input: { caso: 'tablaLimpia119' }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v119.tl.01', {
      amrapMx: true, amrapSinFranja: true, amrapSep: '3:00', amrapEntrePartes: true, amrapSinGuion: true, amrapEtiquetas: 'CARGA / %,CARGA / %', sinCajaTactica: true
    }, 'v119 · AMRAP doble: sin la franja de columnas, cada valor con su micro-etiqueta, sin «–»; el descanso de 3:00 es un separador entre los dos AMRAP, fuera de las filas y sin la caja táctica'),
    c('v119.tl.02', {
      forTimeEsq: '21-15-9', forTimeRotulo: true, forTimeCierre: '2:00', forTimeSinNota: true, cargaEntera: '8 DB Snatch <span class="jp-fx-nw">@ 22,5 kg</span> | Thrusters <span class="jp-fx-nw">43/29 kg</span> | 5 Barbell press', textoNombre: 'Thrusters', cargaCelda: '43/29 kg', hojaConConsigna: true
    }, 'v119 · For Time: la consigna 21-15-9 va en una pastilla junto al título (en papel sigue en el rótulo); el descanso cierra el bloque; la carga con unidad no se corta y el texto del nombre no cambia'),
    c('v119.tl.03', {
      seriesIgual: true, crossfitTodo: true, vuelveSports: true, noGuarda: true
    }, 'v119 · alcance: en Sports un bloque por series (Bodybuilding) queda con su encabezado de columnas; en CrossFit todos los bloques usan la Tabla limpia; no se guarda nada'),
    c('v119.tl.04', {
      every: 'SETS,REPS,CARGA / %', cargaNombre: 'DB Snatch|22,5 kg ; Thrusters|43/29 kg ; 5 Barbell strict press + 10 Australian pull ups| ; Clean|80% max hoy', filaActiva: 'none|marca / solid|sin'
    }, 'v119 · Every / intervalos en Sports (formato con reloj, aunque vaya por series) con micro-etiquetas y sin «–»; la carga al final del nombre pasa a CARGA / % igual que en Sports; la fila activa lleva solo la marca oro, sin marco; Bodybuilding conserva su contorno')
  ]);
})();
