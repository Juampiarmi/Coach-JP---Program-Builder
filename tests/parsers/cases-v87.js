/* ============================================================
   CASOS · v87: estilo premium de la app del alumno (solo presentación)
   ============================================================ */
(function(){
  var t = { caso: 'alumnoV87' }, A = 'App del alumno · estilo premium (v87)';
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    { id: 'v87.est.01', area: A, fn: 'v42', input: t, expect: { unaSuperficie: true, rotuloSinCorchetes: true, encabezadoEnFila: true }, modo: 'subset',
      nota: 'El bloque es una sola superficie con luz y sombra (el ejercicio y el biset ya no son cajas adentro); rótulo «FUERZA // 17 MIN» sin corchetes; miniatura, nombre y «Cambiar» en una fila' },
    { id: 'v87.est.02', area: A, fn: 'v42', input: t, expect: { pautasPlanas: true, textoCompleto: true }, modo: 'subset',
      nota: 'Pautas técnicas: un solo desplegable; adentro, lista plana con rótulos dorados, sin acordeones ni corchetes, sin desplazar la página y con todo el texto' },
    { id: 'v87.est.03', area: A, fn: 'v42', input: t, expect: { contraste: true, tactil: true, sinEmojis: true, metricasIntactas: true, claroConCaracter: true }, modo: 'subset',
      nota: 'Etiqueta 01 / A1 y Completar con 4,5:1 en los dos modos, 44 px, sin emojis, la capa no toca KG TONELAJE · BLOQUES · RPE OBJETIVO y el Modo Claro sin grises lavados' }
  ]);
})();
