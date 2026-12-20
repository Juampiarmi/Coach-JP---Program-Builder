/* ============================================================
   CASOS · v93: textos cortos de la entrada en calor (8 textos base del generador)
   ============================================================ */
(function(){
  var A = 'Banco · entrada en calor corta (v93)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v93', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v93.cal.01', 'textos', { tipos: 8, problemas: [], minutos: '7,7,7,7,7,7,10,10', ejercicios: '4,4,4,4,4,4,6,7' }, 'Los 8 textos: objetivo de hasta 110 letras, una EJECUCIÓN y un CUIDADO, sin minutos en el rótulo; minutos y ejercicios como antes'),
    c('v93.cal.02', 'banco', { bloques: 125, problemas: [] }, 'En las plantillas del Banco: título con su duración, dos pautas y las series de aproximación explicadas en un bloque de trabajo del mismo día'),
    c('v93.cal.03', 'dosis', { hyrox: true, olimpico: true }, 'Hyrox: 2 rondas de los ejercicios y la carrera una sola vez. Olímpico: 2 rondas de la técnica con la barra sola'),
    c('v93.cal.04', 'alumno', { perdidas: [], dibujados: 8 }, 'En la app del alumno se leen enteras todas las pautas (antes se perdían las tres con «(primeros 2 minutos)» en el rótulo)')
  ]);
})();
