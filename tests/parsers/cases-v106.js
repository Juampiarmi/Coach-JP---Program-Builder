/* ============================================================
   CASOS · v106 (BORRADOR): un solo criterio de «tiene video» en el Banco y lectura conjunta de alias
   Tarjeta = vista: el aviso «N sin video» usa las mismas filas y el mismo lector que la vista completa y la app del alumno; los bloques sin casilla de video (entrada en calor) no cuentan.
   Caché: cargar un video a cualquier ejercicio de la biblioteca (no solo al último) actualiza el aviso.
   Alias: «aliases» y «alias» se leen juntos para buscar y mostrar; el lector de videos del alumno no cambia.
   ============================================================ */
(function(){
  var A = 'Banco · tarjeta y vista con el mismo lector (v106)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v106', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v106.tar.01', 'tarjetaVsVista', { diferencias: [], revisadas: 5, filasCompartidas: true }, 'En cinco plantillas de formatos distintos (jp26 Hombre 4 y Mujer 5, Box femenino, MTB y una propia con entrada en calor en biset) la tarjeta marca exactamente los ejercicios que la vista muestra «SIN VIDEO».'),
    c('v106.tar.02', 'cache', { antes: true, bajaUno: true, vuelve: true }, 'Cargar un video a un ejercicio del medio de la biblioteca baja en uno el aviso de la tarjeta; sacarlo lo vuelve a subir (antes quedaba viejo hasta recargar).'),
    c('v106.ali.01', 'alias', { juntos: ['monster walk', 'nombre anterior'], sinRepetir: true, buscador: true, guardadoIntacto: true }, 'jpAliasesDe junta aliases y alias sin repetir, el buscador encuentra un ejercicio por su nombre anterior y nada se escribe en el ejercicio.')
  ]);
})();
