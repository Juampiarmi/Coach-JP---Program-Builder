/* ============================================================
   CASOS · v97 (BORRADOR): plantillas de Bodybuilding (Hombre y Mujer, 3-5 días, intermedio y avanzado)
   RIR 1 en los básicos de avanzado, nombres neutros en Mujer, core obligatorio en 2 días, glúteo, variedad, duración y encabezado corto.
   ============================================================ */
(function(){
  var A = 'Plantillas de Bodybuilding (v97)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v97', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v97.rir.01', 'rir', { plantillas: 6, basicosBajoUno: [], aislamientoEnCero: [] }, 'Avanzado asignado: en S3 los básicos pesados quedan en RIR 1 (nunca 0) y los aislamientos en RIR 0-1, con el 0 solo en la última serie'),
    c('v97.gen.01', 'genero', { casos: [] }, 'Mujer: ningún ejercicio, título, foco ni pauta en masculino («sentado», «acostado», «colgado», «cansado», «listo»)'),
    c('v97.core.01', 'core', { dosDias: [], obligatorio: true, ingles: [], isoConTempo: [], soloIsometricos: [], crunchRir1: true, tituloSinCore: [] }, 'Core obligatorio en 2 días por semana, en la estándar, con dosis medible: isométricos por tiempo sin tempo ni RIR, cada bloque con al menos una estación con repeticiones y RIR (v98: sin maleta ni plancha como relleno), crunch en polea a RIR 1 y el inglés entre paréntesis; el título del día no promete core si no lo lleva'),
    c('v97.glu.01', 'gluteo', { sinAbduccionConCarga: [], segundoHipThrust: '3x10-12', gluteoSube: true }, 'Mujer: abducción con carga al menos una vez por semana en las 6 plantillas, el segundo hip thrust a 10-12 con pausa y el avanzado con más glúteo que el intermedio'),
    c('v97.var.01', 'variedad', { repetidosD4: [], lateralesVarias: true, finisherMax2: true, alternativa: true, desafio: 12, densidadTodos: true }, 'Hombre 5 avanzado D4 sin repetir ejercicios de la semana, laterales con 3 implementos en Hombre 4 avanzado, finisher como máximo 2 veces con alternativa simple, desafío semanal en el día 1 y nota de densidad en cada día'),
    c('v97.dur.01', 'duracion', { largos: [] }, 'Ninguna sesión de las 12 plantillas pasa de 90 minutos en la extendida (avanzado de 3 días: un solo finisher, en el día sin core)'),
    c('v97.bal.01', 'balance', { saltoMinimo: true, parejos: true }, '4 días intermedio con los días parejos y el salto de intermedio a avanzado en Mujer de al menos 20 % en series'),
    c('v97.nc.01', 'cortos', { femoral: 'Femoral con asiento', soleo: 'Sóleo en máquina', completo: 'Femoral con asiento', clave: 'curl femoral sentado' }, 'Encabezado de la tarjeta sin «sentado» en el curl femoral y la elevación de talones; la clave de identidad de las cargas (jpCl.corto) no cambia')
  ]);
})();
