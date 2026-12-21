/* ============================================================
   CASOS · Etapa D (Fase 2): las semanas que salieron de «Ondular» siguen a S1 (campo `prog` del bloque)
   ============================================================ */
(function(){
  var A = 'Semanas que siguen a S1 (Etapa D)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'etapaD', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('etd.01', 'sinProg', { igual: true, sinCampo: true, banco: 0 }, 'Un plan que nunca se ondula con el botón no cambia en nada: ni un campo, ni una semana'),
    c('etd.02', 'ondular', { mismasSemanas: true, marca: true, semanas: '1,2,3', silencioso: false, cf: false }, '«Ondular» escribe las mismas semanas que antes y las marca; la generación automática y CrossFit no marcan nada'),
    c('etd.03', 'siguen', { s2: '4x8-10 | RIR 1', s3: '4x8-10 | RIR 1-0', s4: '3x8-10 | RIR 3-4', igualAlMotor: true }, 'Si cambia S1, S2 a S4 se recalculan con el motor'),
    c('etd.04', 'tuya', { tuyaIntacta: true, otrasSiguen: true, yaNoEsDelMotor: true, volverAS1: true, sinNada: true }, 'Una semana editada a mano queda como está y deja de seguir a S1; «Volver a S1» también la saca'),
    c('etd.05', 'motor', { sinCambiarS1: true, alCambiarS1: true }, 'Un cambio en las reglas del motor no reescribe nada hasta que cambie S1'),
    c('etd.06', 'exportar', { semanasExportadas: true, sinProgEnElAlumno: true, ejsIgual: true, s1Recalcula: true }, 'La exportación lleva las semanas escritas (sin `prog`), con las mismas posiciones de carga'),
    c('etd.07', 'franja', { s1: 'Base: S2, S3 y S4 se ondulan desde este texto', s2: 'Ondulada desde S1: sigue los cambios de S1. Si la editás, queda como texto propio', tuya: 'Texto propio: lo que cambies queda solo en esta semana' }, 'La franja de la semana dice cuáles siguen a S1'),
    c('etd.08', 'robusto', { roto: false, deshacer: true, pesoOk: true }, 'Un `prog` mal formado se descarta sin tocar las semanas, Deshacer vuelve al estado anterior y el campo pesa 80 bytes o menos')
  ]);
})();
(function(){
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    { id: 'etd.09', area: 'Semanas que siguen a S1 (Etapa D)', fn: 'v94', input: { caso: 'recalculo' }, modo: 'subset', nota: 'Al cambiar S1 después de «Ondular», la triserie y el peso muerto (las 42 combinaciones, con S1 en RIR 1 o un ejercicio cambiado) se recalculan sin bajar de RIR 1 en S2 ni S3',
      expect: { marcados: 90, recalculados: 90, bajoCero: [], conTope: true, cambio: 2 } }
  ]);
})();
