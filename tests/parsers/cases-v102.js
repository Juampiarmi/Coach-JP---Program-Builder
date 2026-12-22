/* ============================================================
   CASOS · v102 (BORRADOR): Banco de Bodybuilding después de la auditoría
   Core: anti-extensión con rueda de rodillas en las mujeres, Pallof junto al transporte de maleta en las 12 plantillas y progresión real (carga, tempo y densidad).
   Sesiones: ningún biset junta pierna con tren superior ni dos básicos cargados de pierna, el intermedio no pasa de 60 min y la extendida de 90.
   ============================================================ */
(function(){
  var A = 'Banco de Bodybuilding (v102)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v102', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v102.core.01', 'core', { antiExtFem: [], ruedaCompletaFem: [], conMaleta: 12, maletaConPallof: 12, estacionMaleta: 'mancuernas' }, 'Las 6 plantillas de mujer hacen anti-extensión con la rueda de rodillas y el dead bug (la rueda completa sigue fuera) y las 12 llevan el Pallof en la polea junto al transporte de maleta, que se hace con una mancuerna al lado de la torre'),
    c('v102.prog.01', 'progresion', { bloques: 2, dosisFija: true, s2Rir: true, s3Tempo: true, s3Densidad: true, metros: true, descarga: true }, 'Al asignar Mujer 4 días intermedio, el core mantiene la dosis: S2 baja 1 el RIR (más carga o palanca), S3 suma 1 s de bajada y 15 s menos de descanso por ronda, los metros no cambian y S4 es la descarga'),
    c('v102.ses.01', 'sesiones', { calentamientoA: true, zancadaGluteo: true, zancadaBiblioteca: true, gluteoB: 'Zancada con paso largo para glúteo', mezcla: [], dosBasicos: [], intermedio60: [], extendida90: [] }, 'Pierna A calienta con rodilla dominante y Pierna B con bisagra; la zancada de Glúteo B se lee como glúteo; ningún biset junta pierna o glúteo con tren superior ni dos básicos de pierna (prensa + rumano); el intermedio no pasa de 60 min en la estándar y nada pasa de 90 en la extendida')
  ]);
})();
