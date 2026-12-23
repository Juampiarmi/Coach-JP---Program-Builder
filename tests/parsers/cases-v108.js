/* ============================================================
   CASOS · v108 (BORRADOR): «Cargar video» desde la vista del Banco
   El recuadro sin video dice «CARGAR VIDEO» y abre la ficha de la Biblioteca (la de siempre, mismos campos) encima de la vista,
   con el foco en el link; al guardar, la miniatura aparece sin cerrar la vista y en el mismo lugar del scroll.
   Si el ejercicio no está en la Biblioteca, abre «Añadir ejercicio» con el nombre escrito. Escape cierra solo la ficha.
   ============================================================ */
(function(){
  var A = 'Banco · cargar video desde la vista (v108)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v108', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v108.vid.01', 'cargar', { recuadros: true, fichaEncima: true, focoEnLink: true, vistaSigue: true, miniatura: true, unoMenosSinVideo: true, mismoScroll: true, soloElVideo: true, bancoIntacto: true }, 'Hombre 4 avanzado: «CARGAR VIDEO» abre la ficha encima con el foco en el link; al guardar, la vista sigue abierta en el mismo lugar, aparece la miniatura y el resumen baja uno; en la biblioteca cambia solo el video de ese ejercicio.'),
    c('v108.vid.02', 'escape', { fichaCerrada: true, vistaSigue: true, sinCambios: true }, 'Con la ficha abierta desde la vista, Escape cierra solo la ficha; la vista no se repinta porque no cambió nada.'),
    c('v108.vid.03', 'agregar', { tituloAnadir: true, nombreEscrito: true, cancelarNoAgrega: true, vistaSigue: true }, 'Un ejercicio que no está en la Biblioteca abre «Añadir ejercicio» con su nombre escrito; cancelar no agrega nada.')
  ]);
})();
