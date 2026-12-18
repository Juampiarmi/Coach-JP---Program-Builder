/* ============================================================
   CASOS · v85: «por lado» no se hereda, miniatura en el acceso al video y Story Card (placa de la semana, exportación HD)
   ============================================================ */
(function(){
  var A = 'Builder · «por lado» al cambiar de ejercicio (v85)', B = 'App del alumno · miniatura del video (v85)', C = 'Story Card · semana y HD (v85)', b = { caso: 'builderV85' }, t = { caso: 'videoV85' }, s = { caso: 'storyV85' };
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    { id: 'v85.lado.01', area: A, fn: 'v42', input: b, expect: { saleDeReps: true, saleDelTexto: true, soloEseEjercicio: true, soloEsaSemana: true, conElBotonCambiar: true, enFormatoLibre: true }, modo: 'subset',
      nota: 'Al pasar de un ejercicio por lado a uno bilateral (Elevaciones laterales con mancuernas) «por lado» sale de la celda de Reps y del texto: solo en ese ejercicio y esa semana, en la planilla, con «Cambiar» y en los formatos libres' },
    { id: 'v85.lado.02', area: A, fn: 'v42', input: b, expect: { siEsUnilateralQueda: true, escritoDespuesQueda: true, corregirNoLoSaca: true, clasifica: true, formasDeEscribirlo: true }, modo: 'subset',
      nota: 'Si el ejercicio nuevo también es de a un lado, si solo se corrige el nombre o si el coach lo escribe después, «por lado» queda' },
    { id: 'v85.vid.01', area: B, fn: 'v42', input: t, expect: { muestraMiniatura: true, sinMiniaturaLimpio: true, tactil: true, playLegible: true, mismoAnchoQueCambiar: true }, modo: 'subset',
      nota: 'La miniatura aparece cuando cargó de verdad; la imagen gris de YouTube (120 px) y la falta de conexión dejan el fondo limpio con el play. 64 × 44 px; el play contrasta 4,5:1 o más en los dos modos' },
    { id: 'v85.story.01', area: C, fn: 'v42', input: s, expect: { placaEnSuLugar: true, chakra: true, naranjaDeMarca: true, noTapaLaCifra: true, exportaHD: true, sePintaAlExportar: true }, modo: 'subset',
      nota: 'La semana va en una placa con esquinas cortadas, en Chakra Petch y naranja #EE5A12, separada de la cifra; la imagen se vuelve a pintar a 2160×3840 justo antes de compartirla' }
  ]);
})();
