/* ============================================================
   CASOS · v42: sesión más ágil (hoja de registro con atajos y KG / LBS, Cargas de RM y % integrada, reloj de descanso con −/+ tiempo, pausa / seguir,
   saltar y «Sigue»), piel HUD común en todo lo que se abre y pirámides («4x12-10-8-8») con el bloque centrado de siempre. Adaptador v42 (runner.html).
   La hoja nunca registra: se comprueba que loads / completed quedan idénticos y la unidad vuelve a la que estaba.
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v42.hoja.01', area: 'Registro · hoja rápida', fn: 'v42', input: { caso: 'hoja' },
    expect: { unidadEnLaHoja: true, atajos: true, fijarCarga: true, masCinco: true, cambiaALbs: true, calculadoraArriba: true, porcentajeALaHoja: true, nadaRegistrado: true }, modo: 'subset',
    nota: 'La hoja trae KG / LBS (la misma preferencia de Ajustes, con pasos de 5 / 10 lbs), −5 / +5 de un toque y «% RM», que abre la calculadora por encima con el peso y las reps de la serie: el porcentaje tocado vuelve a la hoja como carga ajustada. Nada se registra hasta «✓ Registrar»' },
  { id: 'v42.rm.01', area: 'Cargas de RM y %', fn: 'v42', input: { caso: 'rm' },
    expect: { titulo: true, unoRmGrande: true, repsDeUnToque: true, tablaCuatroColumnas: true, sueltaSinDestino: true, cambiaReps: true }, modo: 'subset',
    nota: 'La calculadora de 1RM (Epley, la de siempre) como «Cargas de RM y %»: peso y reps lado a lado, reps de un toque (1 · 3 · 5 · 8 · 10 · 12), el 1RM estimado grande en cian y la tabla de % en 4 columnas. Abierta desde el menú no lleva destino' },
  { id: 'v42.desc.01', area: 'Reloj de descanso', fn: 'v42', input: { caso: 'descanso' },
    expect: { abre: true, menosVisible: true, restaTiempo: true, pausaConTexto: true, seguirConTexto: true, saltarNaranja: true, sigue: true, saltarCierra: true }, modo: 'subset',
    nota: 'El descanso se ajusta rápido: −10 / +10 s (−15 / +15 fuera de Sports), «Pausa» / «Seguir» con texto, «Saltar ›» en naranja y una línea «Sigue» con la serie (y su carga sugerida) o el ejercicio que viene' },
  { id: 'v42.piel.01', area: 'Estética HUD · todo lo que se abre', fn: 'v42', input: { caso: 'piel' },
    expect: { mismaPiel: true, tituloChakra: true, cerrarIgual: true, historialSinEmojis: true, activoNaranja: true, menuConRm: true, menuSinEmojis: true }, modo: 'subset',
    nota: 'Calculadora, Guía, Historial / PRs y descanso comparten la misma piel (vidrio oscuro + grilla técnica), títulos en Chakra Petch y el mismo botón de cerrar; el Historial sin emojis y con lo activo en naranja (D1 ya no es dorado); el menú del encabezado con íconos de línea y «Cargas de RM y %»' },
  { id: 'v42.pir.01', area: 'Tarjeta · pirámide de repeticiones', fn: 'v42', input: { caso: 'piramide' },
    expect: { bloqueCentrado: true, sinRenglonesApilados: true, chakra: true, fichasPorSerie: true, descansoIgual: true, topSetSigueConTramos: true }, modo: 'subset',
    nota: '«4x12-10-8-8» se muestra con el bloque centrado de series × reps de cualquier ejercicio («4 SERIES × 12-10-8-8 REPS», Chakra Petch) en vez de un renglón por tramo apilado a la izquierda; las fichas siguen una por serie (12 · 10 · 8 · 8) y el descanso no cambia. Un top set + back-off sigue con sus tramos' }
]);
