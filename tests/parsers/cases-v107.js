/* ============================================================
   CASOS · v107 (BORRADOR): una sola vista previa en el Banco y la duración en la tarjeta
   Tocar la tarjeta abre la vista completa (no la rápida), con el resumen de videos, «Duplicar» y «Clonar / asignar» en el pie.
   Las plantillas que cambian por semana (CrossFit mes 1) muestran SEMANA 1-4 en la vista completa, sin tocar lo guardado.
   La tarjeta muestra «Estándar · Extendida» con el rango de los días (la misma cuenta que cada día de la vista); en CrossFit, solo los minutos totales.
   ============================================================ */
(function(){
  var A = 'Banco · una sola vista previa y duración en la tarjeta (v107)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v107', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v107.vis.01', 'tarjetaAbre', { vistaCompleta: true, rapida: false, duplicar: true, clonar: true, resumenVideos: true, bancoIntacto: true }, 'Tocar el cuerpo de la tarjeta de Hombre 4 avanzado abre la vista completa con el resumen de videos, «Duplicar» (enlazado al de la tarjeta) y «Clonar / asignar»; la vista rápida no aparece y el Banco guardado no cambia.'),
    c('v107.vis.02', 'semanas', { semanas: 4, cambiaConLaSemana: true, minutosDeLaSemana: true, bancoIntacto: true }, 'CrossFit mes 1: la vista completa trae SEMANA 1-4; elegir otra semana cambia los bloques del día y sus minutos, y no se guarda nada.'),
    c('v107.dur.01', 'duracion', { formatoBB: true, coincideConLaVista: true, crossfitSoloTotal: true, sinMinutosSinChip: true }, 'El chip de la tarjeta usa el rango de minutos de los días (igual al de los encabezados de la vista); CrossFit muestra solo el total y una plantilla sin minutos no muestra chip.')
  ]);
})();
