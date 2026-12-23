/* ============================================================
   CASOS · v105 (BORRADOR): biblioteca base v12 y tarjetas del Banco sin emojis
   Biblioteca: todo nombre que usa el Banco existe en la biblioteca base; los 10 ejercicios que no tenían video lo tienen; la base está sellada con su LIB_VERSION
   (si cambia un ejercicio o un video de la base, subí LIB_VERSION y actualizá la firma de este caso: así las bibliotecas ya guardadas reciben el cambio).
   Migración: de 11 a 12 completa solo videos vacíos de la base, no pisa ninguno, no completa riesgos en lo creado por el coach (sí el video vacío de un stub) y una segunda pasada no cambia nada.
   Tarjetas: sin emojis visibles, íconos de línea con nombre accesible, botones de 44 px y S.banco intacto (r.ic incluido).
   ============================================================ */
(function(){
  var A = 'Biblioteca base y tarjetas del Banco (v105)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v105', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v105.lib.01', 'biblioteca', { libVersion: 12, ejercicios: 409, firma: 'ce61e56f', faltanEnBase: [], diezSinVideo: [] }, 'Todos los nombres del Banco están en la biblioteca base, los 10 ejercicios nuevos tienen video y la base coincide con la firma de LIB_VERSION 12.'),
    c('v105.lib.02', 'migracion', { libVDespues: 12, videosCompletados: 9, videoDelCoachIntacto: true, videosPisados: 0, propioRiesgosIntactos: true, stubCompletado: true, sumaDominadas: true, segundaPasadaIgual: true }, 'Biblioteca de ejemplo en v11: se completan los videos vacíos de la base (también el de un stub custom creado solo), el video que cargó el coach queda, su ejercicio propio no recibe riesgos de la base y repetir la sincronización no cambia nada.'),
    c('v105.ban.01', 'tarjetas', { sinEmojis: true, iconos: true, botones44: true, siglas: true, bancoIntacto: true }, 'Las tarjetas del Banco muestran sigla de categoría e íconos de línea con aria-label, todos los botones miden 44 px o más y el Banco guardado no cambia.')
  ]);
})();
