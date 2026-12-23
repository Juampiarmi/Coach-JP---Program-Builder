/* ============================================================
   CASOS · v62: fondo azul noche, registro de cargas y hoja más livianos, drop-set y cierre de la sesión en vidrio
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v62.fon.01', area: 'App del alumno · fondo', fn: 'v42', input: { caso: 'respirable' },
    expect: { fondoAzulNoche: true }, modo: 'subset',
    nota: 'El fondo pasa del casi negro (#030818) a un azul noche / pizarra con la misma grilla técnica' },
  { id: 'v62.reg.01', area: 'App del alumno · registro de cargas', fn: 'v42', input: { caso: 'respirable' },
    expect: { fichaHechaEnVidrio: true, rondasLivianas: true }, modo: 'subset',
    nota: 'La serie hecha es vidrio con tinte naranja y texto blanco (no degradado macizo); fichas y rondas más bajas, sin resplandor; los estados siguen distintos (en curso cian, pendiente punteada)' },
  { id: 'v62.hoj.01', area: 'App del alumno · hoja de carga', fn: 'v42', input: { caso: 'respirable' },
    expect: { hojaSinRuido: true, botonesEnVidrio: true }, modo: 'subset',
    nota: 'Sin el «sugerido» repetido en KG y REPS ni la leyenda fija de ejemplo «80 sugerido · 82,5 ajustado por vos» (v110); Registrar en vidrio cian y «y descansar» en vidrio naranja, ambos de 56 px o más' },
  { id: 'v62.cie.01', area: 'App del alumno · drop-set y cierre', fn: 'v42', input: { caso: 'respirable' },
    expect: { dropSetSuave: true, finalizarEnVidrio: true }, modo: 'subset',
    nota: 'El recuadro DROP-SET es vidrio con filete naranja fino; FINALIZAR DÍA Y ENVIAR REPORTE es vidrio con tinte naranja y barra inferior, sin el bloque naranja macizo' }
]);
