/* ============================================================
   CASOS · v84: sugerencias al escribir en la planilla, un solo diseño en la app y Previsualización al día
   ============================================================ */
(function(){
  var A = 'Builder · sugerencias en la planilla (v84)', B = 'Builder · Previsualización (v84)', C = 'App del alumno · un solo diseño (v84)', b = { caso: 'builderV84' }, t = { caso: 'tableroV84' };
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    { id: 'v84.sug.01', area: A, fn: 'v42', input: b, expect: { aparece: true, sinTildes: true, tactil: true, dentroDePantalla: true, contraste: true }, modo: 'subset',
      nota: 'Al escribir dos letras o más en el nombre aparece la lista de la biblioteca debajo de la celda: opciones de 44 px o más, fondo opaco con 4,5:1, sin salirse del ancho ni agregar scroll horizontal' },
    { id: 'v84.sug.02', area: A, fn: 'v42', input: b, expect: { eligeConTeclado: true, eligeConClick: true, nombreLibre: true, escapeCierra: true, soloEsaSemana: true, enFormatoLibre: true }, modo: 'subset',
      nota: 'Flechas + Enter o un toque escriben el ejercicio; sin elegir, Enter deja el nombre escrito a mano; Esc cierra la lista. Cambia solo el nombre y solo esa semana, también en los formatos libres (EMOM, AMRAP)' },
    { id: 'v84.pre.01', area: B, fn: 'v42', input: b, expect: { sinEmojis: true, tactilModal: true, disenoNuevo: true, planIgual: true }, modo: 'subset',
      nota: 'La ventana de Previsualización muestra la app con el diseño nuevo (formatos y series × reps), con botones de 44 px y sin emojis; abrirla no cambia el plan' },
    { id: 'v84.alu.01', area: C, fn: 'v42', input: t, expect: { clasicoNuevo: true, bisetNuevo: true, tactil: true, claroLegible: true }, modo: 'subset',
      nota: 'Series × reps y bisets usan el mismo tablero que los formatos libres (nombre sin mayúsculas forzadas, dosis a la izquierda, sin corchetes); el drop-set se lee en Modo Claro' },
    { id: 'v84.alu.02', area: C, fn: 'v42', input: t, expect: { muestraLoAnterior: true, cargasIntactas: true, sinAnteriorNoAparece: true, reporteLasIncluye: true, soloEsaSemana: true }, modo: 'subset',
      nota: 'Las cargas anotadas con la vista anterior se leen en «Lo que ya anotaste», no se mueven ni se borran y siguen en el reporte' }
  ]);
})();
